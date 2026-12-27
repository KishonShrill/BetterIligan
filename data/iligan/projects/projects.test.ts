import { test } from "node:test";
import assert from "node:assert/strict";
import {
  projects,
  barangayCentres,
  barangayNames,
  projectsSource,
} from "./index";
import {
  countByType,
  filterProjects,
  summarizeProjects,
  PROJECT_TYPES,
} from "@/lib/projects";

const all = new Set(PROJECT_TYPES);

test("ships the 20 real DPWH rows for Iligan and nothing marked sample", () => {
  assert.equal(projects.length, 20);
  assert.equal(new Set(projects.map((p) => p.contractId)).size, 20);
  for (const p of projects)
    assert.doesNotMatch(`${p.name} ${p.contractor} ${p.contractId}`, /sample/i);
  assert.equal(projectsSource.pulled, "2026-12-27");
});

test("totals match the screen spec: all years and 2022", () => {
  assert.deepEqual(summarizeProjects(projects), {
    total: 671378284.24,
    count: 20,
    firstYear: 2022,
    lastYear: 2024,
  });
  const y2022 = filterProjects(projects, {
    year: 2022,
    barangay: "all",
    types: all,
    query: "",
  });
  assert.deepEqual(summarizeProjects(y2022), {
    total: 473801098.94,
    count: 14,
    firstYear: 2022,
    lastYear: 2022,
  });
  assert.deepEqual(countByType(y2022), {
    flood: 13,
    drainage: 1,
    road: 0,
    bridge: 0,
    school: 0,
  });
  assert.deepEqual(countByType(projects), {
    flood: 18,
    drainage: 2,
    road: 0,
    bridge: 0,
    school: 0,
  });
});

test("every barangay named in a record is a real Iligan barangay with a centre", () => {
  for (const p of projects) {
    if (p.barangay === null) continue;
    assert.ok(barangayNames.includes(p.barangay), p.barangay);
    assert.ok(barangayCentres[p.barangay], p.barangay);
  }
  assert.equal(
    projects.find((p) => p.contractId === "24KM0063")?.barangay,
    null,
  );
  assert.equal(
    projects.find((p) => p.contractId === "22KF0011")?.barangay,
    "Tubod",
  );
});

test("every barangay centre belongs to an Iligan barangay", () => {
  for (const name of Object.keys(barangayCentres))
    assert.ok(barangayNames.includes(name), name);
});

test("no project carries a COA note until an official finding is linked", () => {
  assert.equal(projects.filter((p) => p.coaNote !== null).length, 0);
});
