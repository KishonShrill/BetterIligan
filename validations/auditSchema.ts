import { z } from "zod";

// The accounts an auditor can name as the reason for an opinion. These groups
// are ours, not COA's: each one is read from the reasons on the linked page.
export const AUDIT_REASONS = [
  "property",
  "advances",
  "bank",
  "inventory",
  "other",
  "transfers",
] as const;

export const AuditYearSchema = z.object({
  year: z.number().int(),
  opinion: z.enum(["unmodified", "qualified", "adverse", "disclaimer"]),
  // null: the report gives the opinion but does not say which accounts
  reasons: z.array(z.enum(AUDIT_REASONS)).min(1).nullable(),
  url: z.url(),
});

export const AuditFindingSchema = z.object({
  id: z.enum(["property", "bank", "payables", "supplies"]),
  amount: z.string().min(1),
  quote: z.string().min(1),
});

// How many of the auditors' earlier recommendations the city had carried out
export const AuditFollowUpSchema = z.object({
  year: z.number().int(),
  url: z.url(),
  // null: the table is blank in the report
  counts: z
    .object({
      total: z.number().int().positive(),
      full: z.number().int().nonnegative(),
      // null: reports since 2023 have no "partially implemented" column
      partial: z.number().int().nonnegative().nullable(),
      not: z.number().int().nonnegative(),
    })
    .refine((c) => c.full + (c.partial ?? 0) + c.not === c.total, {
      message: "Counts must add up to the total",
    })
    .nullable(),
});

export const AuditsSchema = z.object({
  years: z.array(AuditYearSchema).min(1),
  followUp: z.object({ years: z.array(AuditFollowUpSchema).min(1) }),
  latest: z.object({
    year: z.number().int(),
    url: z.url(),
    findings: z.array(AuditFindingSchema).min(1),
  }),
  national: z.object({
    year: z.number().int(),
    total: z.number().int().positive(),
    qualified: z.number().int().nonnegative(),
    unmodified: z.number().int().nonnegative(),
  }),
});

export type AuditReason = (typeof AUDIT_REASONS)[number];
export type AuditYear = z.infer<typeof AuditYearSchema>;
export type AuditsData = z.infer<typeof AuditsSchema>;
