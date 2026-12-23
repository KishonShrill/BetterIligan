"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { isAdmin } from "@/lib/bangonAuth";

// Moderation for water reports. Uses the Bangon moderator session and its audit
// log. The session cookie is scoped to /bangon-iligan, so the screen lives there.
async function moderate(id: string, action: string, sql: string) {
  if (!(await isAdmin())) throw new Error("Unauthorized");
  const db = await getDb();
  await db.batch([
    db.prepare(sql).bind(id),
    db
      .prepare(
        "INSERT INTO bangon_audit_log (id, actor, action, entity_type, entity_id) VALUES (?1, 'admin', ?2, 'water_report', ?3)",
      )
      .bind(crypto.randomUUID(), action, id),
  ]);
  revalidatePath("/iligan/water");
  revalidatePath("/bangon-iligan/admin/water");
}

export async function approveWaterNote(id: string): Promise<void> {
  await moderate(
    id,
    "water:note_approved",
    "UPDATE water_reports SET note_status = 'approved' WHERE id = ?1 AND note IS NOT NULL",
  );
}

export async function hideWaterNote(id: string): Promise<void> {
  await moderate(
    id,
    "water:note_hidden",
    "UPDATE water_reports SET note_status = 'hidden' WHERE id = ?1 AND note IS NOT NULL",
  );
}

export async function hideWaterReport(id: string): Promise<void> {
  await moderate(
    id,
    "water:report_hidden",
    "UPDATE water_reports SET hidden = 1 WHERE id = ?1",
  );
}
