import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Check, EyeOff, Trash2 } from "lucide-react";
import { isAdmin } from "@/lib/bangonAuth";
import { barangayName } from "@/data/water/barangays";
import { getReportsToModerate } from "@/data/water/queries";
import {
  approveWaterNote,
  hideWaterNote,
  hideWaterReport,
} from "@/actions/waterAdmin";
import type { WaterStatus } from "@/validations/waterSchema";

export const metadata: Metadata = {
  title: "Water reports — Moderation",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<WaterStatus, string> = {
  no_water: "No water",
  low_pressure: "Low pressure",
  water_back: "Water is back",
};

const BUTTON =
  "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-50";

export default async function WaterModerationPage() {
  if (!(await isAdmin())) redirect("/bangon-iligan/admin/login");
  const reports = await getReportsToModerate();

  return (
    <main className="min-h-screen bg-slate-50 pb-24 font-sans">
      <header className="border-b border-slate-200 bg-white">
        <div className="container mx-auto px-4 py-4 md:px-6">
          <Link
            href="/bangon-iligan/admin"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> Moderation
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Water reports
          </h1>
          <p className="text-sm text-slate-600">
            Last 24 hours. Notes stay private until approved.
          </p>
        </div>
      </header>
      <div className="container mx-auto px-4 py-6 md:px-6">
        {reports === null ? (
          <p className="text-red-800">Reports could not be loaded.</p>
        ) : reports.length === 0 ? (
          <p className="text-slate-600">No reports in the last 24 hours.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {reports.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <p className="font-bold text-slate-900">
                  {barangayName(r.barangay_code) ?? r.barangay_code}:{" "}
                  {STATUS_LABEL[r.status]}
                </p>
                <p className="text-sm text-slate-600">
                  {new Date(r.created_at).toLocaleString("en-PH", {
                    timeZone: "Asia/Manila",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
                {r.note && (
                  <p className="mt-2 text-sm text-slate-800">
                    {r.note}{" "}
                    <span className="text-slate-600">
                      (note {r.note_status})
                    </span>
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {r.note && r.note_status !== "approved" && (
                    <form action={approveWaterNote.bind(null, r.id)}>
                      <button type="submit" className={BUTTON}>
                        <Check className="h-4 w-4" aria-hidden /> Approve note
                      </button>
                    </form>
                  )}
                  {r.note && r.note_status !== "hidden" && (
                    <form action={hideWaterNote.bind(null, r.id)}>
                      <button type="submit" className={BUTTON}>
                        <EyeOff className="h-4 w-4" aria-hidden /> Hide note
                      </button>
                    </form>
                  )}
                  <form action={hideWaterReport.bind(null, r.id)}>
                    <button type="submit" className={BUTTON}>
                      <Trash2 className="h-4 w-4" aria-hidden /> Remove report
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
