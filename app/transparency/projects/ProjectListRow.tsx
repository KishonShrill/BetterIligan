"use client";

import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import {
  PROJECT_TYPE_COLORS,
  formatPesoShort,
  shortProjectName,
  type Project,
} from "@/lib/projects";
import { CoaNoteTag } from "./CoaNote";

const monthYear = new Intl.DateTimeFormat("en-PH", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function ProjectListRow({
  project,
  selected,
  onSelect,
}: {
  project: Project;
  selected: boolean;
  onSelect: () => void;
}) {
  const { t } = useTranslation("projects");
  const place = project.barangay
    ? t("brgyShort", { barangay: project.barangay })
    : t("brgyNotNamed");
  const finished = project.completionDate
    ? t("finishedOn", {
        date: monthYear.format(new Date(project.completionDate)),
      })
    : null;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "w-full rounded-lg border bg-white p-4 text-left transition-colors hover:border-blue-200 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none",
        selected ? "border-slate-900" : "border-slate-200",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: PROJECT_TYPE_COLORS[project.type] }}
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug font-semibold text-slate-900">
            <span className="sr-only">{t(`type.${project.type}`)}: </span>
            {shortProjectName(project.name)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {[place, finished].filter(Boolean).join(", ")}
          </p>
          {project.coaNote && <CoaNoteTag className="mt-2" />}
        </div>
        <span className="shrink-0 text-sm font-bold text-slate-900">
          {formatPesoShort(project.contractCost)}
        </span>
      </div>
    </button>
  );
}
