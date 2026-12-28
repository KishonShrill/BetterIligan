import { z } from "zod";

export const LESSON_SLUGS = [
  "who-runs-iligan",
  "where-the-money-goes",
  "check-your-officials",
  "how-a-city-law-is-made",
  "your-barangay",
  "how-you-vote",
  "where-iligan-fits",
  "your-rights-at-city-hall",
] as const;

export const CivicsLinkSchema = z
  .object({
    labelKey: z.string().min(1),
    href: z.string().min(1),
    kind: z.enum(["official", "ours"]),
  })
  .refine(
    (l) =>
      l.kind === "official"
        ? l.href.startsWith("https://")
        : l.href.startsWith("/"),
    { message: "official links use https; our links are site paths" },
  );

export const LessonSchema = z.object({
  slug: z.enum(LESSON_SLUGS),
  number: z.number().int().min(1).max(8),
  titleKey: z.string().min(1),
  cardKey: z.string().min(1),
  sources: z.array(CivicsLinkSchema),
});

export const CheckPlaceSchema = z.object({
  key: z.enum(["budget", "audit", "projects", "council"]),
  titleKey: z.string().min(1),
  bodyKey: z.string().min(1),
  links: z.array(CivicsLinkSchema).min(1),
});

export type CivicsLink = z.infer<typeof CivicsLinkSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type LessonSlug = Lesson["slug"];
export type CheckPlace = z.infer<typeof CheckPlaceSchema>;
