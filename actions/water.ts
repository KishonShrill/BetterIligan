"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { clientIp, reporterKey, verifyCaptcha } from "@/lib/water/guard";
import { barangayName } from "@/data/water/barangays";
import { WaterReportInputSchema } from "@/validations/waterSchema";

// Errors are keys under "errors" in the water translation file.
export type WaterReportResult =
  { success: true } | { success: false; error: string };

const HOUR = 60 * 60 * 1000;
const BURST = { max: 5, ms: 10 * 60 * 1000 };
const DAY = { max: 15, ms: 24 * HOUR };
const KEY_LIFETIME = 48 * HOUR;

const fail = (error: string): WaterReportResult => ({ success: false, error });

export async function submitWaterReport(
  formData: FormData,
  captchaToken: string,
): Promise<WaterReportResult> {
  try {
    const parsed = WaterReportInputSchema.safeParse({
      barangay: formData.get("barangay"),
      status: formData.get("status"),
      startedHoursAgo: formData.get("startedHoursAgo"),
      note: formData.get("note"),
    });
    if (!parsed.success) {
      const field = parsed.error.issues[0];
      // Wrong types carry zod's own wording, so fall back to the field name.
      const known = ["barangay", "status", "started", "noteLong"];
      return fail(
        field.message === "notePersonal" || known.includes(field.message)
          ? field.message
          : field.path[0] === "barangay"
            ? "barangay"
            : "generic",
      );
    }
    const { barangay, status, startedHoursAgo, note } = parsed.data;
    if (!barangayName(barangay)) return fail("barangay");

    const ip = await clientIp();
    const key = await reporterKey(ip);
    const now = Date.now();
    const ago = (ms: number) => new Date(now - ms).toISOString();
    const db = await getDb();

    // Counted in the database, so the limit holds across Worker instances.
    const recent = await db
      .prepare(
        "SELECT COUNT(*) AS day, COALESCE(SUM(created_at >= ?2), 0) AS burst FROM water_reports WHERE reporter_key = ?1 AND created_at >= ?3",
      )
      .bind(key, ago(BURST.ms), ago(DAY.ms))
      .first<{ day: number; burst: number }>();
    if ((recent?.burst ?? 0) >= BURST.max || (recent?.day ?? 0) >= DAY.max) {
      return fail("tooMany");
    }

    if (!(await verifyCaptcha(captchaToken, ip))) return fail("captcha");

    await db.batch([
      db
        .prepare(
          "INSERT INTO water_reports (id, barangay_code, status, started_at, note, note_status, reporter_key, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        )
        .bind(
          crypto.randomUUID(),
          barangay,
          status,
          startedHoursAgo ? ago(startedHoursAgo * HOUR) : null,
          note ?? null,
          note ? "pending" : "none",
          key,
          new Date(now).toISOString(),
        ),
      db
        .prepare(
          "UPDATE water_reports SET reporter_key = NULL WHERE reporter_key IS NOT NULL AND created_at < ?1",
        )
        .bind(ago(KEY_LIFETIME)),
    ]);

    revalidatePath("/iligan/water");
    return { success: true };
  } catch (err) {
    console.error("submitWaterReport failed:", err);
    return fail("generic");
  }
}
