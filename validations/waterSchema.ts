import * as z from "zod";

// Community water reports: an input schema for the public form and a row schema
// for D1 reads. The status sets MUST match migrations/0004_water_reports.sql.
//
// Input messages are translation keys ("errors.*" in the water namespace), so
// the form can show them in the reader's language.

export const WaterStatusSchema = z.enum([
  "no_water",
  "low_pressure",
  "water_back",
]);

export const NoteStatusSchema = z.enum([
  "none",
  "pending",
  "approved",
  "hidden",
]);

// Hours ago, as offered in the form. A short list is quicker on a phone than a
// date picker, and the server clock does the arithmetic.
export const STARTED_HOURS = [1, 3, 6, 12, 24, 48, 72, 168] as const;

export const NOTE_MAX = 140;

// Seven or more digits in a row (spaces and dashes allowed) reads as a phone
// number. Links and email addresses are refused too.
const PERSONAL_DETAILS = /(?:\d[\s().-]*){7,}|\S@\S|https?:|www\./i;

export const WaterReportInputSchema = z.object({
  barangay: z.string().regex(/^\d{10}$/, "barangay"),
  status: z.enum(WaterStatusSchema.options, "status"),
  startedHoursAgo: z
    .union([z.literal(""), z.enum(STARTED_HOURS.map(String))], "started")
    .nullish()
    .transform((v) => (v ? Number(v) : undefined)),
  note: z
    .string()
    .trim()
    .max(NOTE_MAX, "noteLong")
    .refine((v) => !PERSONAL_DETAILS.test(v), "notePersonal")
    .nullish()
    .transform((v) => (v ? v : undefined)),
});

export const WaterReportRowSchema = z.object({
  id: z.string(),
  barangay_code: z.string(),
  status: WaterStatusSchema,
  started_at: z.string().nullable(),
  note: z.string().nullable(),
  note_status: NoteStatusSchema,
  hidden: z.union([z.literal(0), z.literal(1)]),
  reporter_key: z.string().nullable(),
  created_at: z.iso.datetime(),
});

// Only the parts of the boundary file that the app relies on.
export const BarangayBoundariesSchema = z.object({
  type: z.literal("FeatureCollection"),
  source: z.string(),
  license: z.string(),
  features: z
    .array(
      z.object({
        properties: z.object({
          code: z.string().regex(/^\d{10}$/),
          name: z.string().min(1),
        }),
        geometry: z.object({ type: z.literal("Polygon") }),
      }),
    )
    .length(44),
});

export type WaterStatus = z.infer<typeof WaterStatusSchema>;
export type WaterReportRow = z.infer<typeof WaterReportRowSchema>;
