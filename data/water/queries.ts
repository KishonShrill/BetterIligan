// SERVER-ONLY: D1 reads for the water outage map.
import { getDb } from "@/lib/db";
import { HISTORY_MS, REPORT_TTL_MS } from "@/lib/water/summary";
import {
  WaterReportRowSchema,
  type WaterReportRow,
} from "@/validations/waterSchema";

function parseRows(rows: unknown[] | undefined): WaterReportRow[] {
  return (rows ?? []).flatMap((row) => {
    const parsed = WaterReportRowSchema.safeParse(row);
    return parsed.success ? [parsed.data] : [];
  });
}

// Returns null when the database cannot be read. The page must be able to say
// "could not load", which is not the same as "no reports".
export async function getWaterReports(
  now: number,
): Promise<WaterReportRow[] | null> {
  try {
    const db = await getDb();
    const { results } = await db
      .prepare(
        "SELECT * FROM water_reports WHERE hidden = 0 AND created_at >= ?1 ORDER BY created_at DESC LIMIT 5000",
      )
      .bind(new Date(now - HISTORY_MS).toISOString())
      .all();
    return parseRows(results);
  } catch (err) {
    console.error("getWaterReports failed:", err);
    return null;
  }
}

// Moderator view: every live report, notes waiting for review first.
export async function getReportsToModerate(): Promise<WaterReportRow[] | null> {
  try {
    const db = await getDb();
    const { results } = await db
      .prepare(
        "SELECT * FROM water_reports WHERE hidden = 0 AND created_at >= ?1 ORDER BY (note_status = 'pending') DESC, created_at DESC LIMIT 200",
      )
      .bind(new Date(Date.now() - REPORT_TTL_MS).toISOString())
      .all();
    return parseRows(results);
  } catch (err) {
    console.error("getReportsToModerate failed:", err);
    return null;
  }
}
