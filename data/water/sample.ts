// Made-up reports for local development (/iligan/water?sample=1). They are never
// written to the database, and the page ignores the flag in production.
import type { WaterReportRow, WaterStatus } from "@/validations/waterSchema";
import { barangays } from "./barangays";

const HOUR = 60 * 60 * 1000;

// [barangay, status, report ages in hours, hours since it started]
const SAMPLE: [string, WaterStatus, number[], number?][] = [
  ["Suarez", "no_water", [30, 20, 9, 3, 0.4], 33],
  ["Tubod", "no_water", [8, 5, 2], 9],
  ["Upper Tominobo", "no_water", [6, 1]],
  ["Palao", "no_water", [0.7]],
  ["Tibanga", "low_pressure", [7, 4, 2]],
  ["Hinaplanon", "low_pressure", [3]],
  ["San Miguel", "water_back", [2, 0.5], 2],
  ["Saray", "no_water", [50, 40]],
];

export function sampleReports(now: number): WaterReportRow[] {
  return SAMPLE.flatMap(([name, status, ages, started]) => {
    const code = barangays.find((b) => b.name === name)?.code;
    if (!code) return [];
    return ages.map((age, i) => ({
      id: `sample-${code}-${i}`,
      barangay_code: code,
      status,
      started_at: started ? new Date(now - started * HOUR).toISOString() : null,
      note: name === "Tubod" && i === 0 ? "Sample note: weak at night" : null,
      note_status: name === "Tubod" && i === 0 ? "approved" : "none",
      hidden: 0,
      reporter_key: `sample-${i}`,
      created_at: new Date(now - age * HOUR).toISOString(),
    }));
  });
}
