import { test, describe } from "node:test";
import assert from "node:assert";
import { planRequest } from "../lib/pipeline";
import { PlanInput } from "../types";

describe("Plan Pipeline", () => {
  const validSampleInput: Partial<PlanInput> = {
    targetHomePrice: 400000,
    homeInToronto: true,
    buyers: [
      { id: "parent1", role: "parent" as const, firstTimeBuyer: false, ownershipShare: 20 },
      { id: "child1", role: "child" as const, firstTimeBuyer: true, ownershipShare: 80 },
    ],
    parentGift: 50000,
    childFhsaOpen: true,
    childFhsaBalance: 10000,
    childFhsaMonthlyContribution: 500,
    childRrspAvailable: 30000,
    otherSavings: 20000,
    targetPurchaseMonth: 6,
    targetPurchaseYear: 2025,
    parentsHaveWill: "yes" as const,
    financingPreference: "conventional" as const,
    language: "en" as const,
  };

  test("Valid input produces successful plan", async () => {
    const result = await planRequest(validSampleInput);
    assert.strictEqual(result.validationPassed, true);
    assert.strictEqual(result.validationErrors.length, 0);
    assert.ok(result.calculated.monthsToTarget > 0);
    assert.ok(result.taxTeamNote.length > 0);
    assert.ok(result.estateTeamNote.length > 0);
    assert.ok(result.advisorBrief.length > 0);
  });

  test("Shares not summing to 100 produces validation error", async () => {
    const badInput = { 
      ...validSampleInput, 
      buyers: [
        { id: "parent1", role: "parent" as const, firstTimeBuyer: false, ownershipShare: 40 },
        { id: "child1", role: "child" as const, firstTimeBuyer: true, ownershipShare: 40 },
      ] 
    };
    const result = await planRequest(badInput);
    assert.strictEqual(result.validationPassed, false);
    assert.ok(result.validationErrors.length > 0, `Validation errors: ${JSON.stringify(result.validationErrors)}`);
  });

  test("Negative home price produces validation error", async () => {
    const badInput = { ...validSampleInput, targetHomePrice: -100000 };
    const result = await planRequest(badInput);
    assert.strictEqual(result.validationPassed, false);
  });

  test("No buyers produces validation error", async () => {
    const badInput = { ...validSampleInput, buyers: [] };
    const result = await planRequest(badInput);
    assert.strictEqual(result.validationPassed, false);
  });

  test("Tax team note includes gift amount", async () => {
    const result = await planRequest(validSampleInput);
    assert.ok(result.taxTeamNote.includes("50") || result.taxTeamNote.includes("50,000"));
  });

  test("Estate team note flags missing will", async () => {
    const noWillInput = { ...validSampleInput, parentsHaveWill: "no" as const };
    const result = await planRequest(noWillInput);
    assert.ok(result.estateTeamNote.includes("⚠️") || result.estateTeamNote.includes("urgent"));
  });

  test("Advisor brief includes financing preference", async () => {
    const result = await planRequest(validSampleInput);
    assert.ok(result.advisorBrief.includes("conventional"));
  });

  test("100% first-time buyer gets full refund eligibility", async () => {
    const ftbInput = { ...validSampleInput, buyers: [{ id: "child1", role: "child" as const, firstTimeBuyer: true, ownershipShare: 100 }] };
    const result = await planRequest(ftbInput);
    assert.strictEqual(result.validationPassed, true);
    assert.strictEqual(result.calculated.firstTimeShare, 100);
  });

  test("Shares with rounding handled correctly", async () => {
    const roundingInput = { ...validSampleInput, buyers: [
      { id: "p1", role: "parent" as const, firstTimeBuyer: false, ownershipShare: 33.33 },
      { id: "p2", role: "parent" as const, firstTimeBuyer: false, ownershipShare: 33.33 },
      { id: "c1", role: "child" as const, firstTimeBuyer: true, ownershipShare: 33.34 },
    ]};
    const result = await planRequest(roundingInput);
    assert.strictEqual(result.validationPassed, true);
  });

  test("Financing preference stored as note, doesn't change calculations", async () => {
    const altFundingInput = { ...validSampleInput, financingPreference: "alternative_asset_based" as const };
    const result1 = await planRequest(validSampleInput);
    const result2 = await planRequest(altFundingInput);
    assert.strictEqual(result1.calculated.downPaymentFundsAvailable, result2.calculated.downPaymentFundsAvailable);
  });

  test("Validation errors use standard Zod 4 'issues' format", async () => {
    const badInput = {
      ...validSampleInput,
      buyers: [
        { id: "parent1", role: "parent" as const, firstTimeBuyer: false, ownershipShare: 40 },
        { id: "child1", role: "child" as const, firstTimeBuyer: true, ownershipShare: 40 },
      ]
    };
    const result = await planRequest(badInput);
    assert.strictEqual(result.validationPassed, false);
    assert.ok(result.validationErrors.length > 0);
    // Should contain path information and message, extracted from Zod 4 issues
    const errorMsg = result.validationErrors[0];
    assert.ok(typeof errorMsg === 'string', 'Error should be a string');
    assert.ok(errorMsg.includes(':'), 'Error should include path:message format');
  });

  test("Badge should not show 'Checks Passed' until validator exists", async () => {
    const result = await planRequest(validSampleInput);
    assert.strictEqual(result.validationPassed, true);
    // Badge should NOT be "passed" - should indicate needs review or be null
    assert.notStrictEqual(result.checksPassedBadge, "passed");
  });
});
