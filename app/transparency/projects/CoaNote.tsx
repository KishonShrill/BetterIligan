"use client";

import { FileText } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import type { CoaNote as CoaNoteData } from "@/lib/projects";

// Amber is used only here, and only when the Commission on Audit has an
// official finding linked to the project (Project.coaNote). No project in the
// current data has one.
export function CoaNoteTag({ className }: { className?: string }) {
  const { t } = useTranslation("projects");
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800",
        className,
      )}
    >
      <FileText className="h-3.5 w-3.5" aria-hidden />
      {t("coaTag")}
    </span>
  );
}

export function CoaNoteBox({ note }: { note: CoaNoteData }) {
  const { t } = useTranslation("projects");
  return (
    <div className="flex gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
      <FileText
        className="mt-0.5 h-5 w-5 shrink-0 text-amber-800"
        aria-hidden
      />
      <div>
        <p className="font-semibold text-amber-900">{t("coaTag")}</p>
        <p className="text-amber-800">
          {t("coaBody")}{" "}
          <a
            href={note.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline"
          >
            COA
          </a>
        </p>
      </div>
    </div>
  );
}
