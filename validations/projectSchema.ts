import * as z from "zod";

// One DPWH contract row as published (field names kept from the source so a
// row can be traced back). Only the fields the page shows are shipped.
export const DpwhProjectRowSchema = z.object({
  ContractID: z.string().min(1),
  ProjectID: z.string().min(1),
  ProjectDescription: z.string().min(1),
  TypeofWork: z.string().min(1),
  infra_type: z.string(),
  InfraYear: z.number().int(),
  FundingYear: z.number().int().nullable(),
  ImplementingOffice: z.string().min(1),
  Latitude: z.number().gte(-90).lte(90).nullable(),
  Longitude: z.number().gte(-180).lte(180).nullable(),
  ContractCost: z.number().nonnegative(),
  ABC: z.number().nonnegative().nullable(),
  StartDate: z.string().nullable(),
  CompletionDateActual: z.string().nullable(),
  Contractor: z.string().min(1),
});

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD");

export const DpwhProjectsFileSchema = z.object({
  source: z.object({
    name: z.string(),
    publisher: z.string(),
    officialUrl: z.string().url(),
    retrievedVia: z.array(
      z.object({ name: z.string(), url: z.string().url() }),
    ),
    filter: z.string(),
    pulled: dateString,
    note: z.string(),
  }),
  entries: z.array(DpwhProjectRowSchema).min(1),
});

// Only the names are read from data/iligan/barangay.json.
export const BarangayNamesSchema = z
  .array(z.object({ name: z.string().min(1) }))
  .min(1);

export const BarangayCentresFileSchema = z.object({
  source: z.object({
    name: z.string(),
    url: z.string().url(),
    license: z.string(),
    pulled: dateString,
    note: z.string(),
  }),
  centres: z.record(z.string(), z.tuple([z.number(), z.number()])),
});

export type DpwhProjectsSource = z.infer<
  typeof DpwhProjectsFileSchema
>["source"];
