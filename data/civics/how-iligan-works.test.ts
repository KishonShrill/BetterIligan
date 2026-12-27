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

test("three lessons under Transparency, each with its own page", () => {
  assert.equal(HOW_ILIGAN_WORKS_PATH, "/transparency/how-iligan-works");
  assert.deepEqual(
    lessons.map((l) => l.number),
    [1, 2, 3],
  );
  assert.ok(pageExists(HOW_ILIGAN_WORKS_PATH));
  for (const l of lessons) {
    assert.ok(lessonHref(l.slug).startsWith(HOW_ILIGAN_WORKS_PATH + "/"));
    assert.ok(pageExists(lessonHref(l.slug)), `missing page for ${l.slug}`);
  }
});

test("next lesson runs 1 to 2 to 3, and 3 has none", () => {
  assert.equal(nextLesson(1)?.number, 2);
  assert.equal(nextLesson(2)?.number, 3);
  assert.equal(nextLesson(3), undefined);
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
