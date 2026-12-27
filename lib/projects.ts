// Pure helpers for the Projects in Iligan map (/transparency/projects).
// No data imports here: the page's server module parses the JSON and passes
// plain Project objects to the client, which uses these helpers.

export const PROJECT_TYPES = [
  "flood",
  "drainage",
  "road",
  "bridge",
  "school",
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

// Colour means project type only (never good or bad). Values and contrast
// checks are in the screen spec: every colour reaches 4.5:1 with white text.
export const PROJECT_TYPE_COLORS: Record<ProjectType, string> = {
  flood: "#0369a1",
  drainage: "#0f766e",
  road: "#475569",
  bridge: "#7c3aed",
  school: "#4d7c0f",
};

export interface CoaNote {
  url: string;
}

export interface Project {
  contractId: string;
  projectId: string;
  /** Project description exactly as in the official record. */
  name: string;
  typeOfWork: string;
  type: ProjectType;
  year: number;
  /** Barangay named in the record, or null when the record names none. */
  barangay: string | null;
  lat: number | null;
  lon: number | null;
  contractCost: number;
  /** Contractor exactly as in the official record. */
  contractor: string;
  implementingOffice: string;
  startDate: string | null;
  completionDate: string | null;
  /** Set only when the Commission on Audit has an official finding. */
  coaNote: CoaNote | null;
}

export type BarangayCentres = Record<string, [number, number]>;

export function projectTypeFromWork(typeOfWork: string): ProjectType {
  return /drainage/i.test(typeOfWork) ? "drainage" : "flood";
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/ñ/g, "n")
    .replace(/[^a-z0-9]/g, "");

/**
 * The barangay a record names with "Barangay X" or "Brgy. X", matched against
 * the city's own barangay list. A place named only through a bridge, a river
 * section or a sitio is not read as a barangay.
 */
export function barangayFromDescription(
  description: string,
  barangays: string[],
): string | null {
  const match = description.match(/\b(?:barangay|brgy\.?)\s+([^,()]+)/i);
  if (!match) return null;
  const named = normalize(match[1]);
  return barangays.find((b) => normalize(b) === named) ?? null;
}

export function shortProjectName(name: string): string {
  return name.replace(/,\s*Iligan City(?:,\s*Lanao del Norte)?\s*$/i, "");
}

export function parseRecordDate(
  value: string | null | undefined,
): string | null {
  if (!value) return null;
  const us = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (us) return `${us[3]}-${us[1]}-${us[2]}`;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

export function locateProject(
  project: Pick<Project, "lat" | "lon" | "barangay">,
  centres: BarangayCentres,
): { lat: number; lon: number; approximate: boolean } | null {
  if (project.lat !== null && project.lon !== null) {
    return { lat: project.lat, lon: project.lon, approximate: false };
  }
  const centre = project.barangay ? centres[project.barangay] : undefined;
  if (!centre) return null;
  return { lat: centre[0], lon: centre[1], approximate: true };
}

export interface ProjectFilters {
  year: number | "all";
  barangay: string | "all";
  types: ReadonlySet<ProjectType>;
  query: string;
}

export function filterProjects(
  projects: Project[],
  filters: ProjectFilters,
): Project[] {
  const q = filters.query.trim().toLowerCase();
  return projects.filter(
    (p) =>
      (filters.year === "all" || p.year === filters.year) &&
      (filters.barangay === "all" || p.barangay === filters.barangay) &&
      filters.types.has(p.type) &&
      (q === "" ||
        p.name.toLowerCase().includes(q) ||
        p.contractor.toLowerCase().includes(q) ||
        (p.barangay ?? "").toLowerCase().includes(q)),
  );
}

export function summarizeProjects(projects: Project[]): {
  total: number;
  count: number;
  firstYear: number | null;
  lastYear: number | null;
} {
  if (projects.length === 0) {
    return { total: 0, count: 0, firstYear: null, lastYear: null };
  }
  const total = projects.reduce((sum, p) => sum + p.contractCost, 0);
  const years = projects.map((p) => p.year);
  return {
    total: Math.round(total * 100) / 100,
    count: projects.length,
    firstYear: Math.min(...years),
    lastYear: Math.max(...years),
  };
}

export function countByType(projects: Project[]): Record<ProjectType, number> {
  const counts = Object.fromEntries(PROJECT_TYPES.map((t) => [t, 0])) as Record<
    ProjectType,
    number
  >;
  for (const p of projects) counts[p.type] += 1;
  return counts;
}

const pesoFull = new Intl.NumberFormat("en-PH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPeso(amount: number): string {
  return `₱${pesoFull.format(amount)}`;
}

export function formatPesoShort(amount: number): string {
  // 999,500 and up would round to "1000K", so it reads as millions.
  if (amount >= 999_500) return `₱${(amount / 1_000_000).toFixed(1)}M`;
  return `₱${Math.round(amount / 1000)}K`;
}

/** The headline amount as a number and a unit word the page translates. */
export function splitAmount(amount: number): {
  value: string;
  unit: "million" | "billion" | null;
} {
  if (amount >= 1_000_000_000) {
    return {
      value: `₱${(amount / 1_000_000_000).toFixed(2)}`,
      unit: "billion",
    };
  }
  if (amount >= 1_000_000) {
    return { value: `₱${(amount / 1_000_000).toFixed(1)}`, unit: "million" };
  }
  return {
    value: `₱${Math.round(amount).toLocaleString("en-PH")}`,
    unit: null,
  };
}

export interface ScreenPoint {
  id: string;
  x: number;
  y: number;
}

/**
 * Greedy screen-space clustering: each point joins the first cluster whose
 * first point is within `radius` pixels. Cheap and stable for a few hundred
 * markers, which is all this page holds.
 */
export function clusterPoints(
  points: ScreenPoint[],
  radius: number,
): { ids: string[]; center: { x: number; y: number } }[] {
  const groups: { anchor: ScreenPoint; members: ScreenPoint[] }[] = [];
  for (const point of points) {
    const group = groups.find(
      (g) => Math.hypot(g.anchor.x - point.x, g.anchor.y - point.y) <= radius,
    );
    if (group) group.members.push(point);
    else groups.push({ anchor: point, members: [point] });
  }
  return groups.map((g) => ({
    ids: g.members.map((m) => m.id),
    center: {
      x: g.members.reduce((s, m) => s + m.x, 0) / g.members.length,
      y: g.members.reduce((s, m) => s + m.y, 0) / g.members.length,
    },
  }));
}
