import type { WaterReportRow, WaterStatus } from "@/validations/waterSchema";

// Turns raw reports into one status per barangay. Pure: no database, no clock.

const HOUR = 60 * 60 * 1000;

// A report counts for 24 hours. Supply in the city can come and go within a
// day, so an older report says little about now. During a long outage people
// can simply report again.
export const REPORT_TTL_MS = 24 * HOUR;

// How far back to look when working out how long an outage has lasted.
export const HISTORY_MS = 14 * 24 * HOUR;

// Reports from this many separate connections make a status "confirmed".
export const CONFIRM_COUNT = 2;

export type Barangay = { code: string; name: string };

export type BarangayWater = Barangay & {
  // null means no recent report. It does NOT mean the water is fine.
  status: WaterStatus | null;
  confirmed: boolean;
  // People agreeing with the status in the last 24 hours.
  reports: number;
  // A single newer report that disagrees with a confirmed status.
  disputedBy: WaterStatus | null;
  // Newest report behind the status, or the last expired report.
  latestAt: string | null;
  since: { at: string; kind: "started" | "reported" } | null;
  notes: { id: string; text: string; at: string }[];
};

const time = (iso: string) => new Date(iso).getTime();

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

// Keeps only the newest report from each connection, so one person counts once
// and can correct themselves. Expects oldest first and keeps that order.
function newestPerReporter(reports: WaterReportRow[]): WaterReportRow[] {
  const newest = new Map<string, WaterReportRow>();
  for (const r of reports) newest.set(r.reporter_key ?? r.id, r);
  return reports.filter((r) => newest.get(r.reporter_key ?? r.id) === r);
}

// Walks the reports in order. One report can replace an unconfirmed status, but
// a confirmed one only changes once enough people say so. This stops a single
// wrong report from hiding an outage.
function currentRun(reports: WaterReportRow[]) {
  let run: WaterReportRow[] = [];
  let challenger: WaterReportRow[] = [];
  for (const r of reports) {
    if (run.length === 0 || r.status === run[0].status) {
      run.push(r);
      challenger = [];
    } else if (run.length < CONFIRM_COUNT) {
      run = [r];
    } else {
      challenger =
        challenger[0]?.status === r.status ? [...challenger, r] : [r];
      if (challenger.length >= CONFIRM_COUNT) {
        run = challenger;
        challenger = [];
      }
    }
  }
  return { run, challenger };
}

// Follows the same status back through older reports. Stops at a day without a
// matching report, or where enough other reports disagree.
function startOf(
  run: WaterReportRow[],
  history: WaterReportRow[],
): BarangayWater["since"] {
  const chain = [...run];
  let first = time(run[0].created_at);
  let against = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    const r = history[i];
    const at = time(r.created_at);
    if (at >= first) continue;
    if (r.status !== run[0].status) {
      if (++against >= CONFIRM_COUNT) break;
      continue;
    }
    if (first - at > REPORT_TTL_MS) break;
    chain.push(r);
    first = at;
    against = 0;
  }
  const given = chain.flatMap((r) =>
    r.started_at ? [time(r.started_at)] : [],
  );
  // The middle answer, so one odd start time cannot stretch the outage.
  if (given.length > 0) {
    const at = Math.min(median(given), first);
    return { at: new Date(at).toISOString(), kind: "started" };
  }
  return { at: new Date(first).toISOString(), kind: "reported" };
}

export function summarizeWater(
  barangays: Barangay[],
  rows: WaterReportRow[],
  now: number,
): BarangayWater[] {
  const byBarangay = new Map<string, WaterReportRow[]>();
  const usable = rows
    .filter((r) => r.hidden === 0 && time(r.created_at) <= now)
    .sort((a, b) => time(a.created_at) - time(b.created_at));
  for (const r of usable) {
    const list = byBarangay.get(r.barangay_code);
    if (list) list.push(r);
    else byBarangay.set(r.barangay_code, [r]);
  }

  return barangays.map((b) => {
    const history = byBarangay.get(b.code) ?? [];
    const recent = history.filter(
      (r) => now - time(r.created_at) < REPORT_TTL_MS,
    );
    if (recent.length === 0) {
      return {
        ...b,
        status: null,
        confirmed: false,
        reports: 0,
        disputedBy: null,
        latestAt: history.at(-1)?.created_at ?? null,
        since: null,
        notes: [],
      };
    }
    const { run, challenger } = currentRun(newestPerReporter(recent));
    return {
      ...b,
      status: run[0].status,
      confirmed: run.length >= CONFIRM_COUNT,
      reports: run.length,
      disputedBy: challenger[0]?.status ?? null,
      latestAt: run[run.length - 1].created_at,
      since: startOf(run, history),
      notes: recent
        .filter((r) => r.note && r.note_status === "approved")
        .slice(-3)
        .reverse()
        .map((r) => ({ id: r.id, text: r.note!, at: r.created_at })),
    };
  });
}
