import { PlanInput, PlanResult } from "../types";
import { PlanInputSchema } from "./validation";
import { calculatePlan } from "./calculations";
import { generateTaxTeamNote, generateEstateTeamNote, generateAdvisorBrief } from "./teamNotes";

export async function planRequest(input: Partial<unknown>): Promise<PlanResult> {
  // Validate input
  const validationResult = PlanInputSchema.safeParse(input);

  if (!validationResult.success) {
    const errors: string[] = [];
    
    if (validationResult.error && "errors" in validationResult.error && Array.isArray(validationResult.error.errors)) {
      errors.push(...validationResult.error.errors.map((e: any) => `${e.path.join(".")}: ${e.message}`));
    } else {
      errors.push("Validation failed");
    }
    
    return {
      input: input as PlanInput,
      calculated: {} as any,
      taxTeamNote: "",
      estateTeamNote: "",
      advisorBrief: "",
      llmExplanation: null,
      validationPassed: false,
      validationErrors: errors,
      checksPassedBadge: "needs_review",
    };
  }

  const validatedInput = validationResult.data as PlanInput;

  // Calculate
  const calculated = calculatePlan(validatedInput);

  // Generate team notes
  const taxTeamNote = generateTaxTeamNote(validatedInput, calculated);
  const estateTeamNote = generateEstateTeamNote(validatedInput, calculated);
  const advisorBrief = generateAdvisorBrief(validatedInput, calculated);

  // Result structure (LLM explanation will be added separately)
  const result: PlanResult = {
    input: validatedInput,
    calculated,
    taxTeamNote,
    estateTeamNote,
    advisorBrief,
    llmExplanation: null,
    validationPassed: true,
    validationErrors: [],
    checksPassedBadge: "passed",
  };

  return result;
}
