import { PlanInput, PlanResult } from "../types";
import { PlanInputSchema } from "./validation";
import { calculatePlan } from "./calculations";
import { generateTaxTeamNote, generateEstateTeamNote, generateAdvisorBrief } from "./teamNotes";

export async function planRequest(input: Partial<unknown>): Promise<PlanResult> {
  // Validate input
  const validationResult = PlanInputSchema.safeParse(input);

  if (!validationResult.success) {
    const errors: string[] = [];
    
    // Use Zod 4 standard 'issues' format
    for (const issue of validationResult.error.issues) {
      const path = issue.path.length > 0 ? issue.path.join(".") : "root";
      errors.push(`${path}: ${issue.message}`);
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
  // Note: checksPassedBadge is set to "needs_review" until a comprehensive output validator is implemented
  const result: PlanResult = {
    input: validatedInput,
    calculated,
    taxTeamNote,
    estateTeamNote,
    advisorBrief,
    llmExplanation: null,
    validationPassed: true,
    validationErrors: [],
    checksPassedBadge: "needs_review",
  };

  return result;
}
