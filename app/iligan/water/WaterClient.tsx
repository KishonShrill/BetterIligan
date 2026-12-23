"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Info,
  Megaphone,
  Search,
  TriangleAlert,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import "@/translation/i18n";
import SubpageNav from "@/components/ui/SubpageNav";
import SubpageHero from "@/components/ui/SubpageHero";
import { cn } from "@/lib/utils";
import type { BarangayWater } from "@/lib/water/summary";
import ReportForm from "./ReportForm";
import { STATUSES, STATUS_META } from "./statusMeta";

const ICWS_PAGE = "https://www.facebook.com/lguiliganwaterworks";
const REFRESH_MS = 2 * 60 * 1000;

const WaterMap = dynamic(() => import("./WaterMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full animate-pulse bg-slate-100" aria-hidden />
  ),
});

function ago(t: TFunction<"water">, iso: string, now: number): string {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return t("ago.now");
  if (minutes < 60) return t("ago.minutes", { count: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 48) return t("ago.hours", { count: hours });
  return t("ago.days", { count: Math.round(hours / 24) });
}

export default function WaterClient({
  barangays,
  failed,
  sample,
  now,
}: {
  barangays: BarangayWater[];
  failed: boolean;
  sample: boolean;
  now: number;
}) {
  const { t } = useTranslation("water");
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [form, setForm] = useState<{ barangay: string } | null>(null);
  const [thanks, setThanks] = useState<{ note: boolean } | null>(null);
  const [query, setQuery] = useState("");

  // Keep an open page honest: ask the server again while it is in view.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  const { reported, silent } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = barangays.filter((b) => b.name.toLowerCase().includes(q));
    const rank = (b: BarangayWater) =>
      STATUSES.indexOf(b.status!) * 2 + (b.confirmed ? 0 : 1);
    return {
      reported: found
        .filter((b) => b.status)
        .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name)),
      silent: found.filter((b) => !b.status),
    };
  }, [barangays, query]);

  const counts = STATUSES.map((status) => ({
    status,
    count: barangays.filter((b) => b.status === status).length,
  })).filter((c) => c.count > 0);
  const picked = barangays.find((b) => b.code === selected);

  function openForm(barangay = "") {
    setThanks(null);
    setForm({ barangay });
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-24 font-sans">
      <SubpageNav href="/iligan" text={t("back")} />
      <SubpageHero>
        <SubpageHero.Title>{t("title")}</SubpageHero.Title>
        <SubpageHero.Description>{t("description")}</SubpageHero.Description>
        <p className="mt-3 flex max-w-3xl items-start gap-2 text-sm text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
            {t("notOfficial")}{" "}
            <a
              href={ICWS_PAGE}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blue-700 underline"
            >
              {t("officialPage")}
              <ExternalLink className="ml-1 inline h-3.5 w-3.5" aria-hidden />
            </a>
          </span>
        </p>
      </SubpageHero>

      <div className="container mx-auto space-y-5 px-4 py-6 md:px-6 md:py-8">
        {sample && (
          <p className="flex items-center gap-2 rounded-2xl border border-violet-300 bg-violet-50 p-4 font-semibold text-violet-900">
            <FlaskConical className="h-5 w-5 shrink-0" aria-hidden />
            {t("sampleBanner")}
          </p>
        )}

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {failed ? (
            <p
              role="alert"
              className="flex items-start gap-2 font-semibold text-red-800"
            >
              <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              {t("loadError")}
            </p>
          ) : counts.length === 0 ? (
            <div>
              <p className="text-lg font-bold text-slate-900">
                {t("summary.none")}
              </p>
              <p className="text-sm text-slate-600">{t("summary.noneHint")}</p>
            </div>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {counts.map(({ status, count }) => {
                const { icon: Icon, badge } = STATUS_META[status];
                return (
                  <li
                    key={status}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold",
                      badge,
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                    {t(`summary.${status}`, { count })}
                  </li>
                );
              })}
            </ul>
          )}
          {!form && !failed && (
            <button
              type="button"
              onClick={() => openForm(selected ?? "")}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 font-bold text-white hover:bg-blue-700"
            >
              <Megaphone className="h-5 w-5" aria-hidden />
              {t("form.open")}
            </button>
          )}
        </div>

        <div role="status">
          {thanks && (
            <p className="flex items-start gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-slate-800 shadow-sm">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-blue-600"
                aria-hidden
              />
              <span>
                {t("form.thanks")} {thanks.note && t("form.thanksNote")}
              </span>
            </p>
          )}
        </div>

        {form && (
          <ReportForm
            key={form.barangay}
            barangays={barangays}
            initial={form.barangay}
            disabled={sample}
            onClose={() => setForm(null)}
            onSent={(code, note) => {
              setForm(null);
              setSelected(code);
              setThanks({ note });
              router.refresh();
            }}
          />
        )}

        {/* Without data, an empty map would look like good news. */}
        {!failed && (
          <div className="grid items-start gap-5 lg:grid-cols-5">
            <section
              aria-label={t("map.label")}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-24 lg:col-span-3"
            >
              <div className="h-[22rem] md:h-[30rem]">
                <WaterMap
                  barangays={barangays}
                  selected={selected}
                  onSelect={setSelected}
                />
              </div>
              <div className="border-t border-slate-200 p-4" aria-live="polite">
                {picked ? (
                  <Status b={picked} now={now} onReport={openForm} />
                ) : (
                  <p className="text-sm text-slate-600">{t("map.hint")}</p>
                )}
              </div>
            </section>

            <section
              aria-labelledby="water-list-title"
              className="space-y-4 lg:col-span-2"
            >
              <h2
                id="water-list-title"
                className="text-xl font-bold text-slate-900"
              >
                {t("list.title")}
              </h2>
              <div className="relative">
                <Search
                  className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400"
                  aria-hidden
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("list.search")}
                  aria-label={t("list.search")}
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pr-4 pl-12 text-base text-slate-900 outline-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
              </div>

              {reported.length > 0 && (
                <ul className="space-y-3">
                  {reported.map((b) => (
                    <li
                      key={b.code}
                      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <Status b={b} now={now} onReport={openForm} />
                    </li>
                  ))}
                </ul>
              )}

              {silent.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <h3 className="font-bold text-slate-900">{t("list.none")}</h3>
                  <p className="mb-2 text-sm text-slate-600">
                    {t("list.noneHint")}
                  </p>
                  <ul className="divide-y divide-slate-100">
                    {silent.map((b) => (
                      <li
                        key={b.code}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="text-slate-800">
                          {b.name}
                          {b.latestAt && (
                            <span className="block text-sm text-slate-600">
                              {t("lastReport", {
                                ago: ago(t, b.latestAt, now),
                              })}
                            </span>
                          )}
                        </span>
                        <ReportButton b={b} onReport={openForm} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {reported.length + silent.length === 0 && (
                <p className="text-slate-600">{t("list.noMatch")}</p>
              )}
            </section>
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-700 shadow-sm">
          <h2 className="mb-2 text-base font-bold text-slate-900">
            {t("how.title")}
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>{t("how.confirm")}</li>
            <li>{t("how.expiry")}</li>
            <li>{t("how.privacy")}</li>
          </ul>
          <p className="mt-3 text-slate-600">{t("sources")}</p>
        </section>
      </div>
    </main>
  );
}

function ReportButton({
  b,
  onReport,
}: {
  b: BarangayWater;
  onReport: (code: string) => void;
}) {
  const { t } = useTranslation("water");
  return (
    <button
      type="button"
      onClick={() => onReport(b.code)}
      aria-label={t("list.reportFor", { name: b.name })}
      className="min-h-11 shrink-0 rounded-lg px-3 text-sm font-semibold text-blue-700 hover:bg-blue-50"
    >
      {t("list.report")}
    </button>
  );
}

function Status({
  b,
  now,
  onReport,
}: {
  b: BarangayWater;
  now: number;
  onReport: (code: string) => void;
}) {
  const { t } = useTranslation("water");
  const { icon: Icon, badge } = STATUS_META[b.status ?? "none"];
  const since = b.status === "water_back" ? "backSince" : "since";

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <h3 className="pt-2 text-lg font-bold text-slate-900">{b.name}</h3>
        <ReportButton b={b} onReport={onReport} />
      </div>
      <p className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-semibold",
            badge,
          )}
        >
          <Icon className="h-4 w-4" aria-hidden />
          {t(`status.${b.status ?? "none"}`)}
        </span>
        {b.status && !b.confirmed && (
          <span className="rounded-full border border-dashed border-slate-400 px-2.5 py-1 text-sm font-medium text-slate-700">
            {t("unconfirmed")}
          </span>
        )}
      </p>
      <div className="mt-2 space-y-0.5 text-sm text-slate-600">
        {b.since && (
          <p className="font-medium text-slate-800">
            {t(`${since}.${b.since.kind}`, { ago: ago(t, b.since.at, now) })}
          </p>
        )}
        {b.status && b.latestAt && (
          <p>
            {t("reports", { count: b.reports })},{" "}
            {t("latest", { ago: ago(t, b.latestAt, now) })}
          </p>
        )}
        {!b.status && (
          <p>
            {b.latestAt
              ? t("lastReport", { ago: ago(t, b.latestAt, now) })
              : t("list.noneHint")}
          </p>
        )}
        {b.disputedBy && (
          <p>{t("disputed", { status: t(`status.${b.disputedBy}`) })}</p>
        )}
      </div>
      {b.notes.length > 0 && (
        <ul className="mt-3 space-y-2">
          {b.notes.map((n) => (
            <li
              key={n.id}
              className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-800"
            >
              {n.text}
              <span className="block text-slate-600">
                {t("noteFrom", { ago: ago(t, n.at, now) })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
