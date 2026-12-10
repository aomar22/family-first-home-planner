#!/usr/bin/env node

import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import { planRequest } from "../src/lib/pipeline";
import type { PlanInput } from "../src/types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load households
const householdsPath = resolve(__dirname, "households.json");
const householdsData = JSON.parse(readFileSync(householdsPath, "utf-8"));

console.log(
  `\n📊 Family First-Home Planner Evaluation\n${"=".repeat(50)}`
);
console.log(`Running ${householdsData.length} households...\n`);

let passCount = 0;
let failCount = 0;

(async () => {
  for (let i = 0; i < householdsData.length; i++) {
    const household = householdsData[i];
    const index = i + 1;

    try {
      // Create input from household
      const input: PlanInput = {
        ...household,
      } as PlanInput;

      // Run pipeline
      const result = await planRequest(input);

      // Check for validation errors
      if (!result.validationPassed) {
        throw new Error(
          `Validation failed: ${result.validationErrors.join("; ")}`
        );
      }

      // Validate calculated values are numbers
      const calculations = result.calculated;
      const requiredFields: (keyof typeof calculations)[] = [
        "monthsToTarget",
        "fhsaProjection",
        "hbpAvailable",
        "fundsAvailable",
        "ontarioLTT",
        "torontoMLTT",
        "totalLTT",
        "firstTimeRefundOntario",
        "firstTimeRefundToronto",
        "totalFirstTimeRefund",
        "lttAfterRefund",
        "closingCosts",
        "totalCostsIncludingLTT",
        "downPaymentFundsAvailable",
        "firstTimeShare",
      ];

      for (const field of requiredFields) {
        if (
          !(field in calculations) ||
          typeof calculations[field] !== "number"
        ) {
          throw new Error(`Missing or invalid field: ${field}`);
        }
      }

      // Validate team notes exist
      if (!result.taxTeamNote || result.taxTeamNote.trim().length === 0) {
        throw new Error("Tax team note is empty");
      }
      if (!result.estateTeamNote || result.estateTeamNote.trim().length === 0) {
        throw new Error("Estate team note is empty");
      }
      if (!result.advisorBrief || result.advisorBrief.trim().length === 0) {
        throw new Error("Advisor brief is empty");
      }

      passCount++;

      console.log(`${index}. ${household.name}`);
      console.log(
        `   Down Payment Funds: $${calculations.downPaymentFundsAvailable.toLocaleString("en-US")}`
      );
      console.log(
        `   Closing Costs: $${calculations.closingCosts.toLocaleString("en-US")}`
      );
      console.log(
        `   Total Funds Available: $${calculations.fundsAvailable.toLocaleString("en-US")}`
      );

      // Validate expected totals if present
      if (household.expectedDownPaymentFundsMin && household.expectedDownPaymentFundsMax) {
        if (
          calculations.downPaymentFundsAvailable >= household.expectedDownPaymentFundsMin &&
          calculations.downPaymentFundsAvailable <= household.expectedDownPaymentFundsMax
        ) {
          console.log(
            `   Expected Range: $${household.expectedDownPaymentFundsMin.toLocaleString("en-US")}-$${household.expectedDownPaymentFundsMax.toLocaleString("en-US")} ✅`
          );
        } else {
          console.log(
            `   ⚠️ Outside expected range: $${household.expectedDownPaymentFundsMin.toLocaleString("en-US")}-$${household.expectedDownPaymentFundsMax.toLocaleString("en-US")}`
          );
        }
      }

      // Show future purchase date if present
      if (household.futureDate) {
        console.log(`   Target Purchase: ${household.futureDate}`);
      }

      console.log(`   ✅ PASS\n`);
    } catch (error) {
      failCount++;
      const errorMsg = error instanceof Error ? error.message : String(error);

      console.log(`${index}. ${household.name}`);
      console.log(`   ❌ FAIL: ${errorMsg}\n`);
    }
  }

  // Summary
  console.log(`${"=".repeat(50)}`);
  console.log(`\n📋 Summary`);
  console.log(`Total: ${householdsData.length}`);
  console.log(
    `✅ Passed: ${passCount} (${((passCount / householdsData.length) * 100).toFixed(1)}%)`
  );
  console.log(`❌ Failed: ${failCount}`);

  if (failCount === 0) {
    console.log("\n🎉 All households passed!\n");
    process.exit(0);
  } else {
    console.log(`\n⚠️  ${failCount} household(s) failed. See details above.\n`);
    process.exit(1);
  }
})();
