export const RULES = {
  lastVerified: "NOT VERIFIED",
  fhsa: {
    annualLimit: 8000,
    lifetimeLimit: 40000,
    maxCarryForward: 8000,
    note: "Participation room starts only when the first FHSA is opened.",
    source:
      "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account.html",
  },
  hbp: {
    maxWithdrawalPerPerson: 60000,
    canCombineWithFHSA: true,
    source:
      "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/what-home-buyers-plan.html",
  },
  ontarioLTT: {
    brackets: [
      { upTo: 55000, rate: 0.005 },
      { upTo: 250000, rate: 0.01 },
      { upTo: 400000, rate: 0.015 },
      { upTo: 2000000, rate: 0.02 },
      { upTo: Infinity, rate: 0.025 },
    ],
    firstTimeRefundMax: 4000,
    refundIsProportionalToFirstTimeShare: true,
    source:
      "https://www.ontario.ca/document/land-transfer-tax/land-transfer-tax-refunds-first-time-homebuyers",
  },
  torontoMLTT: {
    brackets: [
      { upTo: 55000, rate: 0.005 },
      { upTo: 250000, rate: 0.01 },
      { upTo: 400000, rate: 0.015 },
      { upTo: 2000000, rate: 0.02 },
      { upTo: 3000000, rate: 0.025 },
      // TODO: April 2026 tier structure above $3M not yet verified
      { upTo: Infinity, rate: 0.025 },
    ],
    firstTimeRefundMax: 4475,
    source:
      "https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/",
  },
  closingCostDefaults: {
    legalFees: 2000,
    homeInspection: 500,
    otherAdjustments: 1500,
  },
  dateCalculation: {
    averageDaysPerMonth: 30.44,
    monthsPerYear: 12,
  },
} as const;
