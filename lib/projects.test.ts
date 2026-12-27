import { test } from "node:test";
import assert from "node:assert/strict";
import {
  projectTypeFromWork,
  barangayFromDescription,
  shortProjectName,
  parseRecordDate,
  locateProject,
  filterProjects,
  summarizeProjects,
  countByType,
  formatPeso,
  formatPesoShort,
  splitAmount,
  clusterPoints,
  type Project,
} from "./projects";

const BARANGAYS = [
  "Abuno",
  "Bagong Silang",
  "Buru-un",
  "Digkilaan",
  "Tubod",
  "Ubaldo Laya",
  "Rogongon",
];

function project(overrides: Partial<Project> = {}): Project {
  return {
    contractId: "22KF0011",
    projectId: "P00000000MN",
    name: "Construction of Flood Control Structure along Iligan River, Barangay Tubod, Iligan City, Lanao del Norte",
    typeOfWork: "Construction of Flood Mitigation Structure",
    type: "flood",
    year: 2022,
    barangay: "Tubod",
    lat: 8.22,
    lon: 124.25,
    contractCost: 1000,
    contractor: "AL HUSSEIN CONSTRUCTION",
    implementingOffice: "Lanao del Norte 1st District Engineering Office",
    startDate: "2022-03-18",
    completionDate: "2022-10-21",
    coaNote: null,
    ...overrides,
  };
}

test("type comes from the record's type of work: drainage work is drainage, the rest flood control", () => {
  assert.equal(
    projectTypeFromWork("Construction of Drainage Structure"),
    "drainage",
  );
  assert.equal(
    projectTypeFromWork("Construction of Flood Mitigation Structure"),
    "flood",
  );
  assert.equal(
    projectTypeFromWork("Construction of Slope Protection Structure"),
    "flood",
  );
  assert.equal(
    projectTypeFromWork(
      "Rehabilitation / Major Repair of Flood Control Structure",
    ),
    "flood",
  );
});

test("barangay is read only when the record names it, matched to the city's barangay list", () => {
  assert.equal(
    barangayFromDescription(
      "Construction of Flood Control Structure along Iligan River, Barangay Tubod, Iligan City, Lanao del Norte",
      BARANGAYS,
    ),
    "Tubod",
  );
  assert.equal(
    barangayFromDescription(
      "Construction of Flood Control Structure along Agus River, Package 1, Brgy. Buru-un, Iligan City, Lanao del Norte",
      BARANGAYS,
    ),
    "Buru-un",
  );
  assert.equal(
    barangayFromDescription(
      "Construction (Completion) of Drainage at Miguel Sheker Ave., Brgy. Bagong Silang, Iligan City",
      BARANGAYS,
    ),
    "Bagong Silang",
  );
  assert.equal(
    barangayFromDescription(
      "Construction of Flood Control Structure along Mandulog River, near Red Cross Village Phase II at Barangay Digkilaan, Iligan City, Lanao del Norte",
      BARANGAYS,
    ),
    "Digkilaan",
  );
  assert.equal(
    barangayFromDescription(
      "Construction of Flood Control Structure along Iligan River, Merila, Barangay Ubaldo Laya, Iligan City, Lanao Del Norte",
      BARANGAYS,
    ),
    "Ubaldo Laya",
  );
  // Named only through a bridge or a river section: not a barangay claim.
  assert.equal(
    barangayFromDescription(
      "Construction of Flood Mitigation Structure along Mandulog River at Digkilaan Bridge, Iligan City",
      BARANGAYS,
    ),
    null,
  );
  assert.equal(
    barangayFromDescription(
      "Construction of Flood Mitigation Structure along Iligan River (Abuno), Iligan City",
      BARANGAYS,
    ),
    null,
  );
  // A name that is not an Iligan barangay is not guessed.
  assert.equal(
    barangayFromDescription(
      "Drainage, Barangay Nowhere, Iligan City",
      BARANGAYS,
    ),
    null,
  );
});

test("list names drop the trailing city and province only", () => {
  assert.equal(
    shortProjectName(
      "Construction of X, Barangay Tubod, Iligan City, Lanao del Norte",
    ),
    "Construction of X, Barangay Tubod",
  );
  assert.equal(
    shortProjectName("Construction of X, Iligan City, Lanao Del Norte"),
    "Construction of X",
  );
  assert.equal(
    shortProjectName("Construction of X, Iligan City"),
    "Construction of X",
  );
  assert.equal(
    shortProjectName("Construction of Mandulog CIS Protection Dike"),
    "Construction of Mandulog CIS Protection Dike",
  );
});

test("record dates in MM/DD/YYYY or YYYY-MM-DD become ISO dates", () => {
  assert.equal(parseRecordDate("03/18/2022"), "2022-03-18");
  assert.equal(parseRecordDate("2022-11-21"), "2022-11-21");
  assert.equal(parseRecordDate(null), null);
  assert.equal(parseRecordDate(""), null);
});

test("a project with coordinates sits on them; without them, at its barangay centre, marked approximate", () => {
  const centres = { Tubod: [8.2134, 124.24302] as [number, number] };
  assert.deepEqual(locateProject(project(), centres), {
    lat: 8.22,
    lon: 124.25,
    approximate: false,
  });
  assert.deepEqual(locateProject(project({ lat: null, lon: null }), centres), {
    lat: 8.2134,
    lon: 124.24302,
    approximate: true,
  });
  assert.equal(
    locateProject(project({ lat: null, lon: null, barangay: null }), centres),
    null,
  );
  assert.equal(
    locateProject(
      project({ lat: null, lon: null, barangay: "Abuno" }),
      centres,
    ),
    null,
  );
});

test("filters combine year, barangay, types and a search over name, contractor and barangay", () => {
  const list = [
    project({ contractId: "A", year: 2022, barangay: "Tubod", type: "flood" }),
    project({
      contractId: "B",
      year: 2023,
      barangay: "Abuno",
      type: "drainage",
      contractor: "SILVER CONSTRUCTION",
    }),
    project({ contractId: "C", year: 2024, barangay: null, type: "flood" }),
  ];
  const all = new Set([
    "flood",
    "drainage",
    "road",
    "bridge",
    "school",
  ] as const);
  const ids = (f: Parameters<typeof filterProjects>[1]) =>
    filterProjects(list, f).map((p) => p.contractId);
  assert.deepEqual(
    ids({ year: "all", barangay: "all", types: all, query: "" }),
    ["A", "B", "C"],
  );
  assert.deepEqual(
    ids({ year: 2023, barangay: "all", types: all, query: "" }),
    ["B"],
  );
  assert.deepEqual(
    ids({ year: "all", barangay: "Tubod", types: all, query: "" }),
    ["A"],
  );
  assert.deepEqual(
    ids({
      year: "all",
      barangay: "all",
      types: new Set(["drainage"] as const),
      query: "",
    }),
    ["B"],
  );
  assert.deepEqual(
    ids({ year: "all", barangay: "all", types: all, query: "silver" }),
    ["B"],
  );
  assert.deepEqual(
    ids({ year: "all", barangay: "all", types: all, query: "  abuno " }),
    ["B"],
  );
});

test("the headline sums contract cost, counts projects and spans the years shown", () => {
  const list = [
    project({ year: 2022, contractCost: 473801098.94 }),
    project({ year: 2024, contractCost: 100.06 }),
  ];
  assert.deepEqual(summarizeProjects(list), {
    total: 473801199,
    count: 2,
    firstYear: 2022,
    lastYear: 2024,
  });
  assert.deepEqual(summarizeProjects([]), {
    total: 0,
    count: 0,
    firstYear: null,
    lastYear: null,
  });
});

test("type counts list every type, zero when there are no records", () => {
  const counts = countByType([
    project({ type: "flood" }),
    project({ type: "flood" }),
    project({ type: "drainage" }),
  ]);
  assert.deepEqual(counts, {
    flood: 2,
    drainage: 1,
    road: 0,
    bridge: 0,
    school: 0,
  });
});

test("peso amounts: full to the centavo, short in millions, headline split into number and unit", () => {
  assert.equal(formatPeso(37238197.29), "₱37,238,197.29");
  assert.equal(formatPeso(39200000), "₱39,200,000.00");
  assert.equal(formatPesoShort(77198185.6), "₱77.2M");
  assert.equal(formatPesoShort(49000000), "₱49.0M");
  assert.equal(formatPesoShort(1978999.7), "₱2.0M");
  assert.equal(formatPesoShort(950000), "₱950K");
  assert.equal(formatPesoShort(999600), "₱1.0M");
  assert.deepEqual(splitAmount(671378284.24), {
    value: "₱671.4",
    unit: "million",
  });
  assert.deepEqual(splitAmount(1250000000), {
    value: "₱1.25",
    unit: "billion",
  });
  assert.deepEqual(splitAmount(950000), { value: "₱950,000", unit: null });
});

test("points closer than the radius join one cluster; far points stay alone", () => {
  const groups = clusterPoints(
    [
      { id: "a", x: 0, y: 0 },
      { id: "b", x: 10, y: 5 },
      { id: "c", x: 200, y: 200 },
    ],
    30,
  );
  assert.deepEqual(
    groups.map((g) => g.ids.sort()),
    [["a", "b"], ["c"]],
  );
  assert.deepEqual(groups[0].center, { x: 5, y: 2.5 });
});
