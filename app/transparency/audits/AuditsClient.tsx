"use client";

import { useTranslation } from "react-i18next";
import SubpageNav from "@/components/ui/SubpageNav";
import SubpageHero from "@/components/ui/SubpageHero";
import ReferencesFooter from "@/components/ui/ReferencesFooter";
import { cn } from "@/lib/utils";
import type {
  AuditReason,
  AuditsData,
  AuditYear,
} from "@/validations/auditSchema";
import "@/translation/i18n";

interface AuditsClientProps {
  data: AuditsData;
  reasons: AuditReason[];
}

const BOOK_HEIGHTS = ["h-42", "h-38", "h-44", "h-40", "h-46", "h-41"];
const BOOK_COLORS = [
  "bg-primary-600",
  "bg-primary-700",
  "bg-slate-700",
  "bg-primary-500",
];
const TAG_COLORS: Record<AuditYear["opinion"], string> = {
  unmodified: "bg-emerald-500",
  qualified: "bg-amber-500",
  adverse: "bg-red-600",
  disclaimer: "bg-red-600",
};
const STATUS_COLORS = {
  not: "bg-slate-200",
  partial: "bg-emerald-200",
  full: "bg-emerald-700",
};
const TAG_SHAPE = "[clip-path:polygon(0_0,100%_0,100%_100%,50%_84%,0_100%)]";

export default function AuditsClient({ data, reasons }: AuditsClientProps) {
  const { t } = useTranslation("transparency");
  const { years, latest, followUp, national } = data;
  const percent = (count: number) => Math.round((count / national.total) * 100);
  const qualified = percent(national.qualified);
  const clean = percent(national.unmodified);

  // One column per year, with the row labels in front on wider screens
  const columns = { "--years": years.length } as React.CSSProperties;
  const grid =
    "grid gap-x-0.5 md:gap-x-1 grid-cols-[repeat(var(--years),minmax(0,1fr))] md:grid-cols-[170px_repeat(var(--years),minmax(0,1fr))]";

  return (
    <main className="min-h-screen bg-slate-50 pb-24 font-sans">
      <SubpageNav href="/transparency" text={t("audits.back")} />
      <SubpageHero>
        <SubpageHero.Title>{t("audits.title")}</SubpageHero.Title>
        <SubpageHero.Description>
          {t("audits.description", { year: years[0].year })}
        </SubpageHero.Description>
      </SubpageHero>

      <div className="mx-auto max-w-5xl space-y-14 px-4 py-10 md:px-6 md:py-14">
        <section aria-label={t("audits.shelfLabel")}>
          <div className={cn(grid, "items-end")} style={columns}>
            <p className="col-span-full mb-8 flex items-center gap-3 text-sm text-slate-700 md:col-span-1 md:mb-2 md:block md:pr-4">
              <span
                aria-hidden="true"
                className={cn(
                  "block h-8 w-3.5 shrink-0 md:mb-2",
                  TAG_COLORS.qualified,
                  TAG_SHAPE,
                )}
              />
              {t("audits.tag")}
            </p>
            {years.map((item, index) => (
              <a
                key={item.year}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("audits.bookLabel", {
                  year: item.year,
                  opinion: t(`audits.opinions.${item.opinion}`),
                })}
                className={cn(
                  "relative flex items-end justify-center rounded-t pb-3 text-white transition-transform hover:-translate-y-2 focus-visible:-translate-y-2 motion-reduce:transform-none",
                  BOOK_HEIGHTS[(index * 5) % BOOK_HEIGHTS.length],
                  BOOK_COLORS[(index * 3) % BOOK_COLORS.length],
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -top-4 left-1/2 h-14 w-2.5 -translate-x-1/2 md:w-3.5",
                    TAG_COLORS[item.opinion],
                    TAG_SHAPE,
                  )}
                />
                <span className="rotate-180 text-xs leading-none font-bold [writing-mode:vertical-rl] md:text-[15px]">
                  {item.year}
                </span>
              </a>
            ))}
          </div>
          <div
            aria-hidden="true"
            className="mb-6 h-4 rounded-xs border-b-6 border-amber-950 bg-amber-800"
          />

          {reasons.map((reason) => {
            const flagged = years.filter((y) => y.reasons?.includes(reason));
            return (
              <div
                key={reason}
                className={cn(
                  grid,
                  "items-center border-b border-slate-200 py-2.5",
                )}
                style={columns}
              >
                <p className="col-span-full mb-2 leading-tight font-semibold text-slate-900 md:col-span-1 md:mb-0">
                  {t(`audits.reasons.${reason}`)}
                  <span className="block text-[13px] font-normal text-slate-500">
                    {t("audits.count", {
                      flagged: flagged.length,
                      total: years.length,
                    })}
                  </span>
                  <span className="sr-only">
                    {flagged.map((y) => y.year).join(", ")}
                  </span>
                </p>
                {years.map((y) => (
                  <span
                    key={y.year}
                    aria-hidden="true"
                    className={cn(
                      "justify-self-center rounded-full",
                      !y.reasons
                        ? "h-3 w-3 border-2 border-dashed border-slate-400 md:h-3.5 md:w-3.5"
                        : y.reasons.includes(reason)
                          ? "bg-primary-600 h-3.5 w-3.5 md:h-4.5 md:w-4.5"
                          : "h-1 w-1 bg-slate-300",
                    )}
                  />
                ))}
              </div>
            );
          })}
          <p className="mt-4 text-sm text-slate-500">{t("audits.note")}</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("audits.latestTitle", { year: latest.year })}
          </h2>
          <p className="mt-2 mb-6 max-w-2xl text-slate-600">
            {t("audits.latestIntro")}
          </p>
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 shadow-sm md:px-8">
            {latest.findings.map((finding) => (
              <article
                key={finding.id}
                className="grid gap-x-8 gap-y-2 py-6 md:grid-cols-[190px_minmax(0,1fr)]"
              >
                <p className="text-2xl leading-tight font-extrabold tracking-tight text-slate-900">
                  {finding.amount}
                  <span className="mt-1 block text-sm font-medium tracking-normal text-slate-500">
                    {t(`audits.findings.${finding.id}.account`)}
                  </span>
                </p>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {t(`audits.findings.${finding.id}.title`)}
                  </h3>
                  <p className="mt-1 max-w-2xl text-slate-700">
                    {t(`audits.findings.${finding.id}.text`)}
                  </p>
                  <details className="mt-3 text-[15px]">
                    <summary className="text-primary-600 cursor-pointer font-semibold">
                      {t("audits.quoteLabel")}
                    </summary>
                    <blockquote
                      lang="en"
                      className="mt-3 rounded-lg bg-slate-100 p-4 text-slate-700"
                    >
                      {finding.quote}
                    </blockquote>
                  </details>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("audits.followUpTitle")}
          </h2>
          <p className="mt-2 mb-6 max-w-2xl text-slate-600">
            {t("audits.followUpIntro")}
          </p>
          <div className={cn(grid, "items-end")} style={columns}>
            <ul className="col-span-full mb-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700 md:col-span-1 md:mb-9 md:block md:space-y-2">
              {(["not", "partial", "full"] as const).map((status) => (
                <li key={status} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn("h-3.5 w-3.5 rounded", STATUS_COLORS[status])}
                  />
                  {t(`audits.followUpStatus.${status}`)}
                </li>
              ))}
            </ul>
            {followUp.years.map(({ year, url, counts }) => {
              const share = (count: number) =>
                counts ? (count / counts.total) * 100 : 0;
              return (
                <div key={year} className="text-center">
                  <p
                    aria-hidden="true"
                    className="mb-1.5 text-xs font-bold text-emerald-700 md:text-sm"
                  >
                    {counts && Math.round(share(counts.full))}
                    {counts && <span className="hidden md:inline">%</span>}
                  </p>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      counts
                        ? t("audits.followUpLabel", {
                            year,
                            full: counts.full,
                            total: counts.total,
                          })
                        : t("audits.followUpBlankLabel", { year })
                    }
                    className={cn(
                      "flex h-52 flex-col justify-end overflow-hidden rounded-md",
                      counts
                        ? STATUS_COLORS.not
                        : "border-2 border-dashed border-slate-400",
                    )}
                  >
                    {counts && (
                      <>
                        <span
                          className={cn("block", STATUS_COLORS.partial)}
                          style={{ height: `${share(counts.partial ?? 0)}%` }}
                        />
                        <span
                          className={cn("block", STATUS_COLORS.full)}
                          style={{ height: `${share(counts.full)}%` }}
                        />
                      </>
                    )}
                  </a>
                  <p
                    aria-hidden="true"
                    className="mt-2 text-[11px] leading-tight text-slate-600 md:text-[13px]"
                  >
                    ’{String(year).slice(2)}
                    <span className="hidden text-slate-500 md:block">
                      {counts
                        ? t("audits.followUpTotal", { total: counts.total })
                        : t("audits.followUpBlank")}
                    </span>
                  </p>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-sm text-slate-500">
            {t("audits.followUpNote")}
          </p>
          <p className="mt-3 text-sm text-slate-500">
            {t("audits.followUpRegion")}
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("audits.nationalTitle")}
          </h2>
          <p className="mt-2 mb-6 text-slate-600">
            {t("audits.nationalIntro", {
              total: national.total.toLocaleString("en"),
              year: national.year,
            })}
          </p>
          <div
            aria-hidden="true"
            className="flex h-16 overflow-hidden rounded-xl bg-slate-400 font-bold"
          >
            <div
              className="flex items-center bg-amber-500 px-3 text-sm text-slate-900 md:px-4 md:text-base"
              style={{ width: `${qualified}%` }}
            >
              {qualified}% {t("audits.opinions.qualified")}
            </div>
            <div
              className="flex items-center bg-emerald-700 px-2 text-sm text-white md:px-4 md:text-base"
              style={{ width: `${clean}%` }}
            >
              {clean}%
              <span className="ml-1 hidden md:inline">
                {t("audits.opinions.unmodified")}
              </span>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            {t("audits.nationalNote", {
              qualified,
              clean,
              rest: 100 - qualified - clean,
            })}
          </p>
          <dl className="mt-7 grid gap-6 md:grid-cols-2 md:gap-10">
            {(["qualified", "unmodified"] as const).map((opinion) => (
              <div key={opinion}>
                <dt className="font-bold text-slate-900 first-letter:uppercase">
                  {t(`audits.opinions.${opinion}`)}
                </dt>
                <dd className="mt-1 text-slate-600">
                  {t(`audits.meanings.${opinion}`)}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <ReferencesFooter
          references={[
            { title: t("audits.sourceReport"), url: latest.url },
            {
              title: t("audits.sourceMirror"),
              url: "https://audits.bettergov.ph/lgu/city-iligan-lanao-del-norte",
            },
          ]}
          disclaimer={t("audits.disclaimer")}
        />
      </div>
    </main>
  );
}
