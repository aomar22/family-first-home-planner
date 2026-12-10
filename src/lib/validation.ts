import { z } from "zod";

export const BuyerSchema = z.object({
  id: z.string(),
  role: z.enum(["parent", "child", "spouse_of_child"]),
  firstTimeBuyer: z.boolean(),
  ownershipShare: z.number().min(0).max(100),
});

export const PlanInputSchema = z
  .object({
    targetHomePrice: z.number().positive("Home price must be positive"),
    homeInToronto: z.boolean(),
    buyers: z
      .array(BuyerSchema)
      .min(1, "At least one buyer required")
      .max(3, "Maximum 3 buyers"),
    parentGift: z.number().min(0, "Gift cannot be negative"),
    childFhsaOpen: z.boolean(),
    childFhsaBalance: z.number().min(0, "FHSA balance cannot be negative"),
    childFhsaMonthlyContribution: z.number().min(0, "Monthly contribution cannot be negative"),
    childRrspAvailable: z.number().min(0, "RRSP balance cannot be negative"),
    otherSavings: z.number().min(0, "Other savings cannot be negative"),
    targetPurchaseMonth: z.number().int().min(1).max(12),
    targetPurchaseYear: z.number().int().min(2024).max(2050),
    parentsHaveWill: z.enum(["yes", "no", "not_sure"]),
    financingPreference: z.enum(["conventional", "alternative_asset_based", "not_sure"]),
    language: z.enum(["en", "ar"]),
  })
  .refine((data) => {
    const totalShare = data.buyers.reduce((sum, buyer) => sum + buyer.ownershipShare, 0);
    return Math.abs(totalShare - 100) < 0.01; // Allow for floating point errors
  }, "Ownership shares must sum to 100%");

export type PlanInputSchemaType = z.infer<typeof PlanInputSchema>;
