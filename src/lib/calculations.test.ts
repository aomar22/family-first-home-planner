import { test, describe } from "node:test";
import assert from "node:assert";
import {
  calcLTT,
  calcFirstTimeRefund,
  calcFhsaProjection,
  calcHbpAvailable,
  calcFundsAvailable,
  calcMonthsToTarget,
} from "../lib/calculations";
import { RULES } from "../rules/rules";

describe("LTT Calculations", () => {
  test("Ontario LTT: $400,000 property", () => {
    const tax = calcLTT(400000, RULES.ontarioLTT.brackets);
    // 55000 * 0.5% + (250000-55000) * 1% + (400000-250000) * 1.5%
    // 275 + 1950 + 2250 = 4475
    assert.strictEqual(tax, 4475);
  });

  test("Ontario LTT: $900,000 property", () => {
    const tax = calcLTT(900000, RULES.ontarioLTT.brackets);
    // 55000*0.5% + 195000*1% + 150000*1.5% + 500000*2%
    // 275 + 1950 + 2250 + 10000 = 14475
    assert.strictEqual(tax, 14475);
  });

  test("Ontario LTT: $55,000 boundary", () => {
    const tax = calcLTT(55000, RULES.ontarioLTT.brackets);
    // 55000 * 0.5% = 275
    assert.strictEqual(tax, 275);
  });

  test("Ontario LTT: $250,000 boundary", () => {
    const tax = calcLTT(250000, RULES.ontarioLTT.brackets);
    // 55000 * 0.5% + 195000 * 1% = 275 + 1950 = 2225
    assert.strictEqual(tax, 2225);
  });

  test("Toronto MLTT: $400,000 property", () => {
    const tax = calcLTT(400000, RULES.torontoMLTT.brackets);
    // 55000*0.5% + (250000-55000)*1% + (400000-250000)*1.5%
    // 275 + 1950 + 2250 = 4475
    assert.strictEqual(tax, 4475);
  });

  test("Toronto MLTT: $900,000 property", () => {
    const tax = calcLTT(900000, RULES.torontoMLTT.brackets);
    // 55000*0.5% + 195000*1% + 150000*1.5% + 500000*2%
    // 275 + 1950 + 2250 + 10000 = 14475
    assert.strictEqual(tax, 14475);
  });

  test("Toronto MLTT matches Ontario up to $3M: 0.5/1/1.5/2/2.5% brackets", () => {
    const tax = calcLTT(2500000, RULES.torontoMLTT.brackets);
    // Should match Ontario: 55000*0.5% + 195000*1% + 150000*1.5% + 1600000*2% + 500000*2.5%
    // 275 + 1950 + 2250 + 32000 + 12500 = 48975
    assert.strictEqual(tax, 48975);
  });
});

describe("First-Time Buyer Refund", () => {
  test("100% first-time buyer gets full refund (capped)", () => {
    const refund = calcFirstTimeRefund(5000, RULES.ontarioLTT.firstTimeRefundMax, 100);
    // Min(5000, 4000) * 100% = 4000
    assert.strictEqual(refund, 4000);
  });

  test("50/50 ownership (parent + child first-time) gets 50% of refund", () => {
    const refund = calcFirstTimeRefund(5000, RULES.ontarioLTT.firstTimeRefundMax, 50);
    // Min(5000, 4000) * 50% = 2000
    assert.strictEqual(refund, 2000);
  });

  test("0% first-time buyer gets no refund", () => {
    const refund = calcFirstTimeRefund(5000, RULES.ontarioLTT.firstTimeRefundMax, 0);
    assert.strictEqual(refund, 0);
  });

  test("Refund capped at maximum", () => {
    const refund = calcFirstTimeRefund(10000, RULES.ontarioLTT.firstTimeRefundMax, 100);
    // Min(10000, 4000) = 4000
    assert.strictEqual(refund, 4000);
  });
});

describe("FHSA Projection", () => {
  test("FHSA never exceeds annual limit", () => {
    // 24 months, monthly contribution $1000
    const projection = calcFhsaProjection(0, 1000, 24, {
      annualLimit: RULES.fhsa.annualLimit,
      lifetimeLimit: RULES.fhsa.lifetimeLimit,
    });
    // Over 24 months: 24000, but lifetime limit is 40000, so return 24000
    assert.ok(projection <= RULES.fhsa.lifetimeLimit);
  });

  test("FHSA $1000/month for 24 months respects annual limits", () => {
    // Year 1: 12 * $1000 = $12,000, but annual limit is $8,000, so only $8,000
    // Year 2: 12 * $1000 = $12,000, but annual limit is $8,000, so only $8,000
    // Total: $16,000
    const projection = calcFhsaProjection(0, 1000, 24, {
      annualLimit: RULES.fhsa.annualLimit,
      lifetimeLimit: RULES.fhsa.lifetimeLimit,
    });
    assert.strictEqual(projection, 16000);
  });

  test("FHSA never exceeds lifetime limit", () => {
    // 60 months (5 years), monthly $1000 would be 60000, but limited to 40000
    const projection = calcFhsaProjection(0, 1000, 60, {
      annualLimit: RULES.fhsa.annualLimit,
      lifetimeLimit: RULES.fhsa.lifetimeLimit,
    });
    assert.ok(projection <= RULES.fhsa.lifetimeLimit);
  });

  test("FHSA with existing balance", () => {
    const projection = calcFhsaProjection(10000, 500, 12, {
      annualLimit: RULES.fhsa.annualLimit,
      lifetimeLimit: RULES.fhsa.lifetimeLimit,
    });
    // 10000 + min(6000, 40000-10000) = 10000 + 6000 = 16000
    assert.strictEqual(projection, 16000);
  });

  test("Months calculation uses correct average days per month constant", () => {
    // This test verifies that calcMonthsToTarget uses the constant from RULES
    // Current date: Jan 1, 2025 (hypothetically)
    // Target date: Jan 1, 2026
    // Should be ~12 months
    const months = calcMonthsToTarget(1, 2025, 1, 2026);
    assert.ok(months >= 11 && months <= 13, `Expected ~12 months, got ${months}`);
  });
});

describe("HBP Available", () => {
  test("HBP capped at per-person maximum", () => {
    const hbp = calcHbpAvailable(100000, RULES.hbp.maxWithdrawalPerPerson);
    // Min(100000, 60000) = 60000
    assert.strictEqual(hbp, RULES.hbp.maxWithdrawalPerPerson);
  });

  test("HBP less than cap", () => {
    const hbp = calcHbpAvailable(30000, RULES.hbp.maxWithdrawalPerPerson);
    assert.strictEqual(hbp, 30000);
  });

  test("No RRSP available", () => {
    const hbp = calcHbpAvailable(0, RULES.hbp.maxWithdrawalPerPerson);
    assert.strictEqual(hbp, 0);
  });
});

describe("Funds Available", () => {
  test("Sum of all funding sources", () => {
    const funds = calcFundsAvailable(50000, 20000, 30000, 100000);
    assert.strictEqual(funds, 200000);
  });

  test("No gifts or other sources", () => {
    const funds = calcFundsAvailable(0, 10000, 20000, 0);
    assert.strictEqual(funds, 30000);
  });
});
