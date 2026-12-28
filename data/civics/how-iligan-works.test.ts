import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  HOW_ILIGAN_WORKS_PATH,
  lessons,
  lessonHref,
  nextLesson,
  checkPlaces,
  allCivicsLinks,
} from "./how-iligan-works";
import en from "@/translation/locales/en/civics.json";
import ceb from "@/translation/locales/ceb/civics.json";
import navigation from "@/data/navigation.json";

const root = process.cwd();
const pageExists = (href: string) =>
  existsSync(path.join(root, "app", href, "page.tsx"));

test("eight lessons under Transparency, each with its own page", () => {
  assert.equal(HOW_ILIGAN_WORKS_PATH, "/transparency/how-iligan-works");
  assert.deepEqual(
    lessons.map((l) => l.number),
    [1, 2, 3, 4, 5, 6, 7, 8],
  );
  assert.deepEqual(
    lessons.slice(3).map((l) => l.slug),
    [
      "how-a-city-law-is-made",
      "your-barangay",
      "how-you-vote",
      "where-iligan-fits",
      "your-rights-at-city-hall",
    ],
  );
  assert.ok(pageExists(HOW_ILIGAN_WORKS_PATH));
  for (const l of lessons) {
    assert.ok(lessonHref(l.slug).startsWith(HOW_ILIGAN_WORKS_PATH + "/"));
    assert.ok(pageExists(lessonHref(l.slug)), `missing page for ${l.slug}`);
  }
});

test("next lesson runs 1 to 8 in order, and 8 has none", () => {
  for (let n = 1; n < 8; n++) assert.equal(nextLesson(n)?.number, n + 1);
  assert.equal(nextLesson(8), undefined);
});

test("lessons 4 to 8 each cite an official source and one of our pages", () => {
  for (const l of lessons.filter((l) => l.number >= 4)) {
    assert.ok(
      l.sources.some((s) => s.kind === "official"),
      "lesson " + l.number + " has no official source",
    );
    assert.ok(
      l.sources.some((s) => s.kind === "ours"),
      "lesson " + l.number + " has no BetterIligan page",
    );
  }
});

test("the numbers on lessons 4 to 8 match the law", () => {
  // RA 7160 §54(b), §55(c), §59(a),(b); §122(a)
  assert.match(en["l4-step-4-does"], /10 days/);
  assert.match(en["l4-veto-does"], /two thirds/);
  assert.match(en["l4-step-5-does"], /5 days/);
  assert.match(en["l4-step-6-does"], /10 days after posting/);
  assert.match(en["l4-you-does"], /1,000 registered voters/);
  // RA 7160 §397, §404, §408, §410
  assert.match(en["l5-assembly-who"], /15 or older/);
  assert.match(en["l5-assembly-meets"], /twice a year/);
  assert.match(en["l5-d3-does"], /Three lupon members/);
  assert.match(en["l5-before-3"], /₱5,000/);
  // RA 8189 §8, §9; RA 9369
  assert.match(en["l6-step-1-does"], /18 or older/);
  assert.match(en["l6-step-2-does"], /120 days/);
  assert.match(en["l6-step-4-does"], /48 hours/);
  // RA 11032 §9(b)(1); RA 6713 §5(a)
  assert.match(en["l8-time-simple"], /3 working days/);
  assert.match(en["l8-time-complex"], /7 working days/);
  assert.match(en["l8-time-technical"], /20 working days/);
  assert.match(en["l8-ask-3"], /15 working days/);
  assert.match(en["lesson-of"], /of 8/);
});

test("strictly neutral wording, and kontra-baha for flood control", () => {
  const all = [...Object.values(en), ...Object.values(ceb)].join(" ");
  assert.doesNotMatch(all, /ghost project/i);
  assert.match(ceb["l7-city-5"], /kontra-baha/);
});

test("every link is https or one of our existing pages", () => {
  const links = allCivicsLinks();
  assert.ok(links.length >= 10);
  for (const link of links) {
    if (link.kind === "official") assert.match(link.href, /^https:\/\//);
    else assert.ok(pageExists(link.href), `no page at ${link.href}`);
  }
});

test("pages that exist only in open PRs are not linked yet", () => {
  for (const link of allCivicsLinks()) {
    assert.doesNotMatch(link.href, /^\/transparency\/(audits|projects)/);
  }
});

test("lesson 2 links the Budget page once", () => {
  const money = lessons.find((l) => l.number === 2)!;
  const budget = money.sources.filter((s) => s.href === "/transparency/budget");
  assert.equal(budget.length, 1);
});

test("every See for yourself source from the design is kept", () => {
  const hrefs = new Set(allCivicsLinks().map((l) => l.href));
  for (const href of [
    "https://lawphil.net/statutes/repacts/ra1991/ra_7160_1991.html",
    "https://lawphil.net/statutes/repacts/ra2026/ra_12326_2026.html",
    "https://psa.gov.ph/classification/psgc/barangays/1030900000",
    "https://blgf.gov.ph/lgu-fiscal-data/",
    "https://www.coa.gov.ph/reports/annual-audit-reports/aar-local-government-units/",
    "https://transparency.dpwh.gov.ph/",
    "/iligan/city-officials",
    "/iligan/barangays",
    "/transparency/budget",
    "/transparency/resolutions",
    "/transparency/executive-orders",
    "https://lawphil.net/statutes/repacts/ra1996/ra_8189_1996.html",
    "https://lawphil.net/statutes/repacts/ra2007/ra_9369_2007.html",
    "https://lawphil.net/statutes/repacts/ra2009/ra_9724_2009.html",
    "https://lawphil.net/statutes/repacts/ra2018/ra_11032_2018.html",
    "https://lawphil.net/statutes/repacts/ra1989/ra_6713_1989.html",
    "https://lawphil.net/executive/execord/eo2016/eo_6_2016.html",
    "https://lawphil.net/consti/cons1987.html",
    "https://comelec.gov.ph/",
    "https://arta.gov.ph/",
    "/government/directory",
    "/services",
  ])
    assert.ok(hrefs.has(href), `missing ${href}`);
  assert.deepEqual(
    checkPlaces.map((p) => p.key),
    ["budget", "audit", "projects", "council"],
  );
});

test("English and Bisaya have the same keys, none empty", () => {
  assert.deepEqual(Object.keys(ceb).sort(), Object.keys(en).sort());
  for (const [k, v] of Object.entries({ ...en, ...ceb }))
    assert.ok(typeof v === "string" && v.trim().length > 0, `empty ${k}`);
});

test("every label the data uses has a string", () => {
  const keys = [
    ...lessons.flatMap((l) => [l.titleKey, l.cardKey]),
    ...allCivicsLinks().map((l) => l.labelKey),
    ...checkPlaces.flatMap((p) => [p.titleKey, p.bodyKey]),
  ];
  for (const k of keys) assert.ok(k in en, `no English string for ${k}`);
});

test("no Coming soon, and the late-budget rule names what carries over", () => {
  const all = Object.values(en).join(" ");
  assert.doesNotMatch(all, /coming soon/i);
  assert.match(en["l2-cal-late"], /90 days/);
  assert.match(en["l2-cal-late-more"], /salaries/);
  assert.match(en["l2-cal-late-more"], /essential/);
});

test("listed in the Transparency menu, the site map page and sitemap.xml", () => {
  const transparency = navigation.find((n) => n.name === "Transparency")!;
  assert.ok(
    transparency.dropdown.some((d) => d.href === HOW_ILIGAN_WORKS_PATH),
  );
  const siteMap = readFileSync(
    path.join(root, "app/site-map/page.tsx"),
    "utf8",
  );
  const sitemap = readFileSync(path.join(root, "app/sitemap.ts"), "utf8");
  for (const href of [
    HOW_ILIGAN_WORKS_PATH,
    ...lessons.map((l) => lessonHref(l.slug)),
  ]) {
    assert.ok(sitemap.includes(`"${href}"`), `sitemap.ts lacks ${href}`);
  }
  assert.ok(siteMap.includes(`"${HOW_ILIGAN_WORKS_PATH}"`));
});
