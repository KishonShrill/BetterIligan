import * as z from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "must be YYYY-MM-DD");

// `no` is the medicine's number in Annex A.1 of PhilHealth Circular 2026-0022,
// so any entry can be checked against the official list line by line.
export const MedicineSchema = z.object({
  no: z.number().int().positive(),
  name: z.string(),
  group: z.enum([
    "anti-infectives",
    "anti-thrombotics",
    "cardiology",
    "dermatologic",
    "endocrine",
    "family-planning",
    "anti-tb",
    "gastrointestinal",
    "mental-health",
    "musculoskeletal",
    "nervous-system",
    "pain-relievers",
    "respiratory",
    "smoking-cessation",
    "supportive",
    "vaccine",
  ]),
  // Search help only. PhilHealth lists generic names, never brands.
  brands: z.array(z.string()).optional(),
});

export const MedicinesArraySchema = z.array(MedicineSchema).min(1);

const PlaceSchema = z.object({
  name: z.string(),
  address: z.string(),
  // Empty when PhilHealth's list has no usable number.
  phones: z.array(z.string()),
});

export const MedicinePlacesSchema = z.object({
  source: z.object({
    listDate: isoDate,
    checkedOn: isoDate,
    clinicsListedUntil: isoDate,
    clinicsUrl: z.string().url(),
    pharmaciesUrl: z.string().url(),
  }),
  clinics: z.array(
    PlaceSchema.extend({ sector: z.enum(["public", "private"]) }),
  ),
  pharmacies: z.array(PlaceSchema),
});

export type Medicine = z.infer<typeof MedicineSchema>;
export type MedicinePlaces = z.infer<typeof MedicinePlacesSchema>;
export type MedicinePlace = z.infer<typeof PlaceSchema> & {
  sector?: "public" | "private";
};
