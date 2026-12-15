import { z } from "zod";

// Schema for a single electricity rate entry
export const ElectricityRateSchema = z.object({
  rate: z.string().transform((val) => parseFloat(val)),
  link: z.string().startsWith("https://"), // Validate URL format
  date: z.string().regex(/^\d{4}-\d{1,2}$/), // YYYY-M or YYYY-MM format
});

// Schema for the entire electricity rates array
export const ElectricityRateInputSchema = z.array(ElectricityRateSchema);

// Inferred TypeScript type
export type ElectricityRate = z.infer<typeof ElectricityRateSchema>;
