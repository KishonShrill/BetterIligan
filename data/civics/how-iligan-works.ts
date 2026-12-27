import { z } from "zod";
import {
  CheckPlaceSchema,
  LessonSchema,
  type CivicsLink,
  type Lesson,
  type LessonSlug,
} from "@/validations/civicsSchema";
import { HOW_ILIGAN_WORKS_PATH } from "@/lib/civics";

// Every source below is a primary source read for the design
// (~/projects/how-iligan-works/facts.md). Labels are i18n keys in
// translation/locales/{en,ceb}/civics.json.

export { HOW_ILIGAN_WORKS_PATH };

const LGC = "https://lawphil.net/statutes/repacts/ra1991/ra_7160_1991.html";
const BLGF = "https://blgf.gov.ph/lgu-fiscal-data/";

const rawLessons = [
  {
    slug: "who-runs-iligan",
    number: 1,
    titleKey: "lesson-1-title",
    cardKey: "lesson-1-card",
    sources: [
      { labelKey: "l1-src-1", href: LGC, kind: "official" },
      {
        labelKey: "l1-src-2",
        href: "https://lawphil.net/statutes/repacts/ra2026/ra_12326_2026.html",
        kind: "official",
      },
      {
        labelKey: "l1-src-3",
        href: "https://psa.gov.ph/classification/psgc/barangays/1030900000",
        kind: "official",
      },
      { labelKey: "l1-ours-1", href: "/iligan/city-officials", kind: "ours" },
      { labelKey: "l1-ours-2", href: "/iligan/barangays", kind: "ours" },
    ],
  },
  {
    slug: "where-the-money-goes",
    number: 2,
    titleKey: "lesson-2-title",
    cardKey: "lesson-2-card",
    sources: [
      { labelKey: "l2-src-1", href: LGC, kind: "official" },
      { labelKey: "l2-src-2", href: BLGF, kind: "official" },
      // The one link to the Budget page in this lesson (owner, 2026-12-28).
      { labelKey: "l2-ours-1", href: "/transparency/budget", kind: "ours" },
    ],
  },
  {
    slug: "check-your-officials",
    number: 3,
    titleKey: "lesson-3-title",
    cardKey: "lesson-3-card",
    sources: [],
  },
];

const rawCheckPlaces = [
  {
    key: "budget",
    titleKey: "l3-budget",
    bodyKey: "l3-budget-does",
    links: [
      { labelKey: "l2-src-2", href: BLGF, kind: "official" },
      { labelKey: "l3-ours-1", href: "/transparency/budget", kind: "ours" },
    ],
  },
  {
    key: "audit",
    titleKey: "l3-audit",
    bodyKey: "l3-audit-does",
    links: [
      {
        labelKey: "l3-src-1",
        href: "https://www.coa.gov.ph/reports/annual-audit-reports/aar-local-government-units/",
        kind: "official",
      },
      // Audit opinions page (PR #110): add back once it is merged:
      // { labelKey: "l3-ours-2", href: "/transparency/audits", kind: "ours" },
    ],
  },
  {
    key: "projects",
    titleKey: "l3-projects",
    bodyKey: "l3-projects-does",
    links: [
      {
        labelKey: "l3-src-2",
        href: "https://transparency.dpwh.gov.ph/",
        kind: "official",
      },
      // Projects map page (PR #116): add back once it is merged:
      // { labelKey: "l3-ours-3", href: "/transparency/projects", kind: "ours" },
    ],
  },
  {
    key: "council",
    titleKey: "l3-council",
    bodyKey: "l3-council-does",
    links: [
      { labelKey: "l3-src-council", href: LGC, kind: "official" },
      {
        labelKey: "l3-ours-4",
        href: "/transparency/resolutions",
        kind: "ours",
      },
      {
        labelKey: "l3-ours-5",
        href: "/transparency/executive-orders",
        kind: "ours",
      },
    ],
  },
];

export const lessons: Lesson[] = z.array(LessonSchema).parse(rawLessons);
export const checkPlaces = z.array(CheckPlaceSchema).parse(rawCheckPlaces);

export function lessonHref(slug: LessonSlug): string {
  return `${HOW_ILIGAN_WORKS_PATH}/${slug}`;
}

export function getLesson(number: 1 | 2 | 3): Lesson {
  return lessons.find((l) => l.number === number)!;
}

export function nextLesson(number: number): Lesson | undefined {
  return lessons.find((l) => l.number === number + 1);
}

/** Every link on the four pages, for checks. */
export function allCivicsLinks(): CivicsLink[] {
  return [
    ...lessons.flatMap((l) => l.sources),
    ...checkPlaces.flatMap((p) => p.links),
  ];
}
