"use client";

import { useEffect, useId, useRef } from "react";
import { ExternalLink, Info, MapPin, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { PROJECT_TYPE_COLORS, formatPeso, type Project } from "@/lib/projects";
import { CoaNoteBox } from "./CoaNote";

const fullDate = new Intl.DateTimeFormat("en-PH", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default function ProjectCard({
  project,
  approximate,
  officialUrl,
  onClose,
  className,
}: {
  project: Project;
  approximate: boolean;
  officialUrl: string;
  onClose: () => void;
  className?: string;
}) {
  const { t } = useTranslation("projects");
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Focus moves into the card when it opens, so the sheet never covers the
  // focused element on phone.
  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const place = project.barangay
    ? t("brgyPlace", { barangay: project.barangay })
    : t("brgyNotNamed");
  const date = (value: string | null) =>
    value ? fullDate.format(new Date(value)) : t("notInRecord");

  const details: [string, string][] = [
    [t("contractor"), project.contractor],
    [t("started"), date(project.startDate)],
    [t("finished"), date(project.completionDate)],
    [
      t("status"),
      project.completionDate ? t("statusCompleted") : t("statusNoDate"),
    ],
    [t("contractId"), project.contractId],
  ];

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 max-h-[75dvh] overflow-y-auto rounded-t-2xl border-t border-slate-200 bg-white px-4 pt-2 pb-6 shadow-[0_-8px_24px_rgba(15,23,42,0.12)]",
        "lg:static lg:z-auto lg:max-h-none lg:min-h-0 lg:rounded-none lg:border-0 lg:px-5 lg:pt-4 lg:shadow-none",
        className,
      )}
    >
      <div
        aria-hidden
        className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 lg:hidden"
      />
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-sm font-semibold text-slate-900">
          <span
            aria-hidden
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: PROJECT_TYPE_COLORS[project.type] }}
          />
          {t(`type.${project.type}`)}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t("close")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <h2
        id={titleId}
        className="mt-3 text-lg leading-snug font-bold text-slate-900"
      >
        {project.name}
      </h2>
      <p className="mt-2 flex items-center gap-2 text-sm text-slate-700">
        <MapPin className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
        {place}
        {approximate && ` ${t("approxSuffix")}`}
      </p>

      <p className="mt-4 text-xs text-slate-500">{t("contractCost")}</p>
      <p className="text-2xl font-bold text-slate-900">
        {formatPeso(project.contractCost)}
      </p>

      {approximate && (
        <div className="mt-4 flex gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-slate-700"
            aria-hidden
          />
          <div>
            <p className="font-semibold text-slate-900">{t("approxTitle")}</p>
            <p className="text-slate-700">{t("approxBody")}</p>
          </div>
        </div>
      )}

      {project.coaNote && (
        <div className="mt-4">
          <CoaNoteBox note={project.coaNote} />
        </div>
      )}

      <dl className="mt-4 grid grid-cols-[7rem_minmax(0,1fr)] gap-x-3 gap-y-3 text-sm">
        {details.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-slate-500">{label}</dt>
            <dd className="break-words text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-xs text-slate-500">
        {t("source", {
          source: t("sourceName", { office: project.implementingOffice }),
        })}
      </p>
      <a
        href={officialUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white transition-colors hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <ExternalLink className="h-4 w-4" aria-hidden />
        {t("openRecord")}
      </a>
      <p className="mt-2 text-xs text-slate-500">{t("openRecordNote")}</p>
    </section>
  );
}
