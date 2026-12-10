import { PlanInput, CalculatedValues } from "../types";

export function generateTaxTeamNote(
  input: PlanInput,
  calculated: CalculatedValues
): string {
  const firstTimeBuyers = input.buyers.filter((b) => b.firstTimeBuyer);
  const childFirstTimers = firstTimeBuyers.filter((b) => b.role === "child");

  let note = "# Tax Team Coordination Note\n\n";

  note += "## First-Time Buyer Status\n";
  if (childFirstTimers.length > 0) {
    note += `- **${childFirstTimers.length} first-time buyer(s)** on title: eligible for land transfer tax refunds.\n`;
  } else {
    note += "- No first-time buyers on title.\n";
  }

  if (input.parentGift > 0) {
    note += `\n## Parent Gift: $${input.parentGift.toLocaleString()}\n`;
    note += "- **Action:** Confirm whether gift is subject to any conditions or repayment terms.\n";
    note += "- **Note:** Gifts from parent to child typically have no tax consequences for recipient, but tax team should confirm treatment given shared ownership structure.\n";
  }

  if (input.childFhsaOpen && calculated.fhsaProjection > 0) {
    note += `\n## FHSA Projections\n`;
    note += `- **Current balance:** $${input.childFhsaBalance.toLocaleString()}\n`;
    note += `- **Projected balance at purchase:** $${calculated.fhsaProjection.toLocaleString()}\n`;
    note += `- **Action:** Confirm annual contribution room and withdrawal rules with Canada Revenue Agency.\n`;
  }

  if (calculated.hbpAvailable > 0) {
    note += `\n## Home Buyers' Plan (HBP)\n`;
    note += `- **RRSP available for HBP:** $${calculated.hbpAvailable.toLocaleString()} (maximum per person: $${60000})\n`;
    note += "- **Action:** Verify HBP withdrawal timing and repayment schedule.\n";
  }

  if (calculated.totalFirstTimeRefund > 0) {
    note += `\n## Land Transfer Tax Refunds\n`;
    if (calculated.firstTimeRefundOntario > 0) {
      note += `- **Ontario refund:** $${calculated.firstTimeRefundOntario.toLocaleString()} (max: $4,000)\n`;
    }
    if (calculated.firstTimeRefundToronto > 0) {
      note += `- **Toronto refund:** $${calculated.firstTimeRefundToronto.toLocaleString()} (max: $4,475)\n`;
    }
    note += `- **Total refund:** $${calculated.totalFirstTimeRefund.toLocaleString()}\n`;
    if (calculated.firstTimeShare < 100) {
      note += `- **Refund allocated proportionally to first-time buyer share (${calculated.firstTimeShare}%).**\n`;
    }
  }

  return note;
}

export function generateEstateTeamNote(input: PlanInput, calculated: CalculatedValues): string {
  let note = "# Estate Team Coordination Note\n\n";

  const parentBuyers = input.buyers.filter((b) => b.role === "parent");
  const childBuyers = input.buyers.filter((b) => b.role === "child");

  note += "## Shared Ownership & Family Structure\n";
  if (parentBuyers.length > 0) {
    note += `- **${parentBuyers.length} parent(s)** on title (${parentBuyers
      .map((b) => `${b.ownershipShare}%`)
      .join(", ")} ownership).\n`;
  }
  if (childBuyers.length > 0) {
    note += `- **${childBuyers.length} child/spouse** on title (${childBuyers
      .map((b) => `${b.ownershipShare}%`)
      .join(", ")} ownership).\n`;
  }

  if (input.parentGift > 0 || parentBuyers.length > 0) {
    note += "\n## Will & Estate Planning\n";
    if (input.parentsHaveWill === "no") {
      note += "- ⚠️ **Parents have no current will.** Large gift and/or shared ownership on property requires urgent will update.\n";
    } else if (input.parentsHaveWill === "not_sure") {
      note += "- ❓ **Will status unknown.** Recommend confirming will exists and addresses shared property ownership and gift intentions.\n";
    } else {
      note += "- ✓ Parents have current will.\n";
      note += "- **Action:** Review existing will to confirm it addresses shared property ownership and gift intentions.\n";
    }
  }

  if (input.parentGift > 0) {
    note += `\n## Parent Gift: $${input.parentGift.toLocaleString()}\n`;
    note += "- **Legal structure:** Confirm whether gift is a loan, gift, or investment in the property.\n";
    note += "- **Impact on estate:** If substantial, consider whether gift should reduce parent's estate to child or is in addition to inheritance.\n";
  }

  note += "\n## Next Steps\n";
  note += "- Review/update wills to reflect current family situation and property ownership.\n";
  note += "- Confirm beneficiary designations on any life insurance or registered accounts.\n";
  note += "- Discuss with family whether shared ownership has conditions or sunset date.\n";

  return note;
}

export function generateAdvisorBrief(input: PlanInput, calculated: CalculatedValues): string {
  let brief = "# Advisor Brief\n\n";

  brief += "## Situation\n";
  brief += `- **Target home price:** $${input.targetHomePrice.toLocaleString()}\n`;
  brief += `- **Location:** ${input.homeInToronto ? "City of Toronto" : "Ontario (outside Toronto)"}\n`;
  brief += `- **Target purchase date:** ${input.targetPurchaseMonth}/${input.targetPurchaseYear} (${calculated.monthsToTarget} months)\n`;
  brief += `- **Buyers:** ${input.buyers.length} person(s) (${input.buyers.map((b) => `${b.role}: ${b.ownershipShare}%`).join(", ")})\n`;

  brief += "\n## Funding Summary\n";
  brief += `- **Parent gift:** $${input.parentGift.toLocaleString()}\n`;
  if (calculated.fhsaProjection > 0) {
    brief += `- **FHSA projection:** $${calculated.fhsaProjection.toLocaleString()}\n`;
  }
  if (calculated.hbpAvailable > 0) {
    brief += `- **HBP available:** $${calculated.hbpAvailable.toLocaleString()}\n`;
  }
  brief += `- **Other savings:** $${input.otherSavings.toLocaleString()}\n`;
  brief += `- **Total funds available:** $${calculated.fundsAvailable.toLocaleString()}\n`;

  brief += "\n## Costs\n";
  brief += `- **Ontario land transfer tax:** $${calculated.ontarioLTT.toLocaleString()}\n`;
  if (calculated.torontoMLTT > 0) {
    brief += `- **Toronto land transfer tax:** $${calculated.torontoMLTT.toLocaleString()}\n`;
  }
  brief += `- **Less: First-time buyer refund:** -$${calculated.totalFirstTimeRefund.toLocaleString()}\n`;
  brief += `- **LTT after refund:** $${calculated.lttAfterRefund.toLocaleString()}\n`;
  brief += `- **Estimated other closing costs:** $${(calculated.closingCosts - calculated.lttAfterRefund).toLocaleString()}\n`;
  brief += `- **Total closing costs:** $${calculated.totalCostsIncludingLTT.toLocaleString()}\n`;

  brief += "\n## Down Payment Available\n";
  brief += `- **Funds available after closing costs:** $${calculated.downPaymentFundsAvailable.toLocaleString()}\n`;
  if (calculated.downPaymentFundsAvailable >= input.targetHomePrice * 0.2) {
    brief += `- ✓ Sufficient for ≥20% down payment (${((calculated.downPaymentFundsAvailable / input.targetHomePrice) * 100).toFixed(1)}%)\n`;
  } else {
    const shortfall = input.targetHomePrice * 0.2 - calculated.downPaymentFundsAvailable;
    brief += `- ⚠️ Shortfall from 20% down payment: $${shortfall.toLocaleString()}\n`;
  }

  brief += "\n## Advisor Notes\n";
  brief += `- **Financing preference:** ${input.financingPreference === "not_sure" ? "Not yet determined" : input.financingPreference}\n`;
  brief += "- **Recommendation:** Advisor to review financing options and confirm down payment strategy.\n";

  return brief;
}
