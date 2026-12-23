// SERVER-ONLY: the 44 barangays and their PSGC codes, read from the boundary file.
import boundaries from "@/data/iligan/barangay-boundaries.json";
import { BarangayBoundariesSchema } from "@/validations/waterSchema";
import type { Barangay } from "@/lib/water/summary";

export const barangays: Barangay[] = BarangayBoundariesSchema.parse(
  boundaries,
).features.map((f) => f.properties);

const names = new Map(barangays.map((b) => [b.code, b.name]));

export const barangayName = (code: string) => names.get(code);
