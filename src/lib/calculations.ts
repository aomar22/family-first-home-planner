import { RULES } from "../rules/rules";
import { PlanInput, CalculatedValues, LTTBracket } from "../types";

export function calcLTT(price: number, brackets: readonly LTTBracket[]): number {
  let tax = 0;
  let previousUpTo = 0;

  for (const bracket of brackets) {
    if (price <= previousUpTo) break;

    const taxableInBracket = Math.min(price, bracket.upTo) - previousUpTo;
    tax += taxableInBracket * bracket.rate;
    previousUpTo = bracket.upTo;
  }

  return tax;
}

export function calcFirstTimeRefund(
  totalTax: number,
  maxRefund: number,
  firstTimeShare: number
): number {
  // Refund is proportional to the ownership share of first-time buyers
  const refundableAmount = Math.min(totalTax, maxRefund);
  return refundableAmount * (firstTimeShare / 100);
}

export function calcFhsaProjection(
  currentBalance: number,
  monthlyContribution: number,
  monthsToTarget: number,
  limits: { annualLimit: number; lifetimeLimit: number }
): number {
  let balance = currentBalance;
  let totalContributed = 0;
  let currentYearContributed = 0;
  let currentYear = 1;

  for (let month = 1; month <= monthsToTarget; month++) {
    // Reset year counter when entering a new year
    const yearForThisMonth = Math.floor((month - 1) / RULES.dateCalculation.monthsPerYear) + 1;
    if (yearForThisMonth > currentYear) {
      currentYear = yearForThisMonth;
      currentYearContributed = 0;
    }

    // Calculate how much can be contributed this month
    const availableThisYear = limits.annualLimit - currentYearContributed;
    const availableLifetime = limits.lifetimeLimit - totalContributed;
    const contribution = Math.min(monthlyContribution, availableThisYear, availableLifetime);

    if (contribution <= 0 && availableLifetime <= 0) break; // No more lifetime room
    
    totalContributed += contribution;
    currentYearContributed += contribution;
  }

  balance += totalContributed;
  return balance;
}

export function calcHbpAvailable(rrspBalance: number, cap: number): number {
  return Math.min(rrspBalance, cap);
}

export function calcFundsAvailable(
  gift: number,
  fhsaProjection: number,
  hbpAvailable: number,
  otherSavings: number
): number {
  return gift + fhsaProjection + hbpAvailable + otherSavings;
}

export function calcMonthsToTarget(
  currentMonth: number,
  currentYear: number,
  targetMonth: number,
  targetYear: number
): number {
  const currentDate = new Date(currentYear, currentMonth - 1, 1);
  const targetDate = new Date(targetYear, targetMonth - 1, 1);
  const diffTime = targetDate.getTime() - currentDate.getTime();
  const diffMonths = Math.round(diffTime / (1000 * 60 * 60 * 24 * RULES.dateCalculation.averageDaysPerMonth));
  return Math.max(1, diffMonths);
}

export function calculatePlan(input: PlanInput): CalculatedValues {
  const currentDate = new Date();
  const monthsToTarget = calcMonthsToTarget(
    currentDate.getMonth() + 1,
    currentDate.getFullYear(),
    input.targetPurchaseMonth,
    input.targetPurchaseYear
  );

  // Calculate FHSA projection for each child first-time buyer
  const childrenFirstTimeCount = input.buyers.filter(
    (b) => b.role === "child" && b.firstTimeBuyer
  ).length;
  let totalFhsaProjection = 0;

  if (input.childFhsaOpen && childrenFirstTimeCount > 0 && monthsToTarget > 0) {
    totalFhsaProjection = calcFhsaProjection(
      input.childFhsaBalance,
      input.childFhsaMonthlyContribution,
      monthsToTarget,
      {
        annualLimit: RULES.fhsa.annualLimit,
        lifetimeLimit: RULES.fhsa.lifetimeLimit,
      }
    );
  }

  // Calculate HBP available for first-time buyer children
  let totalHbpAvailable = 0;
  if (childrenFirstTimeCount > 0 && input.childRrspAvailable > 0) {
    // For simplicity, assume equal split if multiple children, or full amount if one
    totalHbpAvailable = Math.min(
      input.childRrspAvailable,
      RULES.hbp.maxWithdrawalPerPerson * childrenFirstTimeCount
    );
  }

  // Calculate funds available
  const fundsAvailable = calcFundsAvailable(
    input.parentGift,
    totalFhsaProjection,
    totalHbpAvailable,
    input.otherSavings
  );

  // Calculate LTT
  const ontarioLTT = calcLTT(input.targetHomePrice, RULES.ontarioLTT.brackets);
  const torontoMLTT = input.homeInToronto
    ? calcLTT(input.targetHomePrice, RULES.torontoMLTT.brackets)
    : 0;
  const totalLTT = ontarioLTT + torontoMLTT;

  // Calculate first-time buyer share
  const firstTimeShare = input.buyers
    .filter((b) => b.firstTimeBuyer)
    .reduce((sum, b) => sum + b.ownershipShare, 0);

  // Calculate first-time refunds
  const firstTimeRefundOntario = calcFirstTimeRefund(
    ontarioLTT,
    RULES.ontarioLTT.firstTimeRefundMax,
    firstTimeShare
  );
  const firstTimeRefundToronto = input.homeInToronto
    ? calcFirstTimeRefund(torontoMLTT, RULES.torontoMLTT.firstTimeRefundMax, firstTimeShare)
    : 0;
  const totalFirstTimeRefund = firstTimeRefundOntario + firstTimeRefundToronto;

  const lttAfterRefund = totalLTT - totalFirstTimeRefund;

  // Calculate closing costs
  const closingCosts =
    lttAfterRefund +
    RULES.closingCostDefaults.legalFees +
    RULES.closingCostDefaults.homeInspection +
    RULES.closingCostDefaults.otherAdjustments;

  const totalCostsIncludingLTT = closingCosts;

  // Down payment funds available (funds - closing costs)
  const downPaymentFundsAvailable = Math.max(0, fundsAvailable - totalCostsIncludingLTT);

  return {
    monthsToTarget,
    fhsaProjection: totalFhsaProjection,
    hbpAvailable: totalHbpAvailable,
    fundsAvailable,
    ontarioLTT,
    torontoMLTT,
    totalLTT,
    firstTimeRefundOntario,
    firstTimeRefundToronto,
    totalFirstTimeRefund,
    lttAfterRefund,
    closingCosts,
    totalCostsIncludingLTT,
    downPaymentFundsAvailable,
    firstTimeShare,
  };
}
