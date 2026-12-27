import { test } from "node:test";
import assert from "node:assert/strict";
import { hostOf, isExternal } from "@/lib/civics";

test("hostOf shows the site a link goes to", () => {
  assert.equal(
    hostOf("https://lawphil.net/statutes/repacts/ra1991/ra_7160_1991.html"),
    "lawphil.net",
  );
  assert.equal(
    hostOf("https://www.coa.gov.ph/reports/annual-audit-reports/"),
    "coa.gov.ph",
  );
  assert.equal(
    hostOf("https://transparency.dpwh.gov.ph/"),
    "transparency.dpwh.gov.ph",
  );
  assert.equal(hostOf("/transparency/budget"), "betteriligancity.org");
});

test("isExternal tells official links from our own pages", () => {
  assert.equal(isExternal("https://blgf.gov.ph/lgu-fiscal-data/"), true);
  assert.equal(isExternal("/iligan/barangays"), false);
});
