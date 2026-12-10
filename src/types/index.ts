export type Buyer = {
  id: string;
  role: "parent" | "child" | "spouse_of_child";
  firstTimeBuyer: boolean;
  ownershipShare: number; // percentage, must sum to 100 across all buyers
};

export type PlanInput = {
  targetHomePrice: number;
  homeInToronto: boolean;
  buyers: Buyer[];
  parentGift: number;
  childFhsaOpen: boolean;
  childFhsaBalance: number;
  childFhsaMonthlyContribution: number;
  childRrspAvailable: number;
  otherSavings: number;
  targetPurchaseMonth: number; // 1-12
  targetPurchaseYear: number;
  parentsHaveWill: "yes" | "no" | "not_sure";
  financingPreference: "conventional" | "alternative_asset_based" | "not_sure";
  language: "en" | "ar";
};

export type LTTBracket = {
  upTo: number;
  rate: number;
};

export type CalculatedValues = {
  monthsToTarget: number;
  fhsaProjection: number;
  hbpAvailable: number;
  fundsAvailable: number;
  ontarioLTT: number;
  torontoMLTT: number;
  totalLTT: number;
  firstTimeRefundOntario: number;
  firstTimeRefundToronto: number;
  totalFirstTimeRefund: number;
  lttAfterRefund: number;
  closingCosts: number;
  totalCostsIncludingLTT: number;
  downPaymentFundsAvailable: number;
  firstTimeShare: number; // percentage of ownership that is first-time buyers
};

export type PlanResult = {
  input: PlanInput;
  calculated: CalculatedValues;
  taxTeamNote: string;
  estateTeamNote: string;
  advisorBrief: string;
  llmExplanation: string | null;
  validationPassed: boolean;
  validationErrors: string[];
  checksPassedBadge: "passed" | "needs_review";
};
