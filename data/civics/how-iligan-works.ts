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
const CONSTITUTION = "https://lawphil.net/consti/cons1987.html";
const PSGC_BARANGAYS =
  "https://psa.gov.ph/classification/psgc/barangays/1030900000";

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
        href: PSGC_BARANGAYS,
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
  {
    slug: "how-a-city-law-is-made",
    number: 4,
    titleKey: "lesson-4-title",
    cardKey: "lesson-4-card",
    sources: [
      { labelKey: "l4-src-1", href: LGC, kind: "official" },
      { labelKey: "l4-src-2", href: LGC, kind: "official" },
      {
        labelKey: "l4-ours-1",
        href: "/transparency/resolutions",
        kind: "ours",
      },
    ],
  },
  {
    slug: "your-barangay",
    number: 5,
    titleKey: "lesson-5-title",
    cardKey: "lesson-5-card",
    sources: [
      { labelKey: "l5-src-1", href: LGC, kind: "official" },
      { labelKey: "l1-src-3", href: PSGC_BARANGAYS, kind: "official" },
      { labelKey: "l5-ours-1", href: "/iligan/barangays", kind: "ours" },
    ],
  },
  {
    slug: "how-you-vote",
    number: 6,
    titleKey: "lesson-6-title",
    cardKey: "lesson-6-card",
    sources: [
      {
        labelKey: "l6-src-1",
        href: "https://lawphil.net/statutes/repacts/ra1996/ra_8189_1996.html",
        kind: "official",
      },
      { labelKey: "l6-src-2", href: CONSTITUTION, kind: "official" },
      {
        labelKey: "l6-src-3",
        href: "https://lawphil.net/statutes/repacts/ra2007/ra_9369_2007.html",
        kind: "official",
      },
      {
        labelKey: "l6-src-4",
        href: "https://comelec.gov.ph/",
        kind: "official",
      },
      { labelKey: "l6-ours-1", href: "/iligan/city-officials", kind: "ours" },
    ],
  },
  {
    slug: "where-iligan-fits",
    number: 7,
    titleKey: "lesson-7-title",
    cardKey: "lesson-7-card",
    sources: [
      { labelKey: "l7-src-1", href: CONSTITUTION, kind: "official" },
      { labelKey: "l7-src-2", href: LGC, kind: "official" },
      {
        labelKey: "l7-src-3",
        href: "https://lawphil.net/statutes/repacts/ra2009/ra_9724_2009.html",
        kind: "official",
      },
      {
        labelKey: "l7-src-4",
        href: "https://psa.gov.ph/classification/psgc/cities/1000000000",
        kind: "official",
      },
      { labelKey: "l7-ours-1", href: "/government/directory", kind: "ours" },
      { labelKey: "l7-ours-2", href: "/iligan/city-stats", kind: "ours" },
    ],
  },
  {
    slug: "your-rights-at-city-hall",
    number: 8,
    titleKey: "lesson-8-title",
    cardKey: "lesson-8-card",
    sources: [
      {
        labelKey: "l8-src-1",
        href: "https://lawphil.net/statutes/repacts/ra2018/ra_11032_2018.html",
        kind: "official",
      },
      {
        labelKey: "l8-src-2",
        href: "https://lawphil.net/statutes/repacts/ra1989/ra_6713_1989.html",
        kind: "official",
      },
      { labelKey: "l8-src-3", href: CONSTITUTION, kind: "official" },
      {
        labelKey: "l8-src-4",
        href: "https://lawphil.net/executive/execord/eo2016/eo_6_2016.html",
        kind: "official",
      },
      { labelKey: "l8-src-5", href: "https://arta.gov.ph/", kind: "official" },
      { labelKey: "l8-ours-1", href: "/services", kind: "ours" },
      { labelKey: "l8-ours-2", href: "/government/departments", kind: "ours" },
    ],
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

export type LessonNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export function getLesson(number: LessonNumber): Lesson {
  return lessons.find((l) => l.number === number)!;
}

export function nextLesson(number: number): Lesson | undefined {
  return lessons.find((l) => l.number === number + 1);
}

/** The card a lesson shows for the one after it, if any. */
export function nextTeaser(number: number) {
  const next = nextLesson(number);
  return next
    ? {
        number: next.number,
        titleKey: next.titleKey,
        cardKey: next.cardKey,
        href: lessonHref(next.slug),
      }
    : undefined;
}

/** Every link on the How Iligan works pages, for checks. */
export function allCivicsLinks(): CivicsLink[] {
  return [
    ...lessons.flatMap((l) => l.sources),
    ...checkPlaces.flatMap((p) => p.links),
  ];
}
