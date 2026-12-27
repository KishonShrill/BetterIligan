"use client";

import { ArrowDown } from "lucide-react";
import type { CivicsLink } from "@/validations/civicsSchema";
import { HOW_ILIGAN_WORKS_PATH } from "@/lib/civics";
import { cn } from "@/lib/utils";
import {
  LessonCard,
  LessonShell,
  Panel,
  SourceList,
  useCivics,
  type LessonTeaser,
} from "../CivicsParts";

const MONEY_IN = ["l2-in-nta", "l2-in-local", "l2-in-fees"] as const;
const MONEY_OUT = [
  "l2-out-general",
  "l2-out-social",
  "l2-out-economic",
] as const;
const CALENDAR = [
  "l2-cal-jul",
  "l2-cal-oct",
  "l2-cal-dec",
  "l2-cal-jan",
] as const;

/** 100 boxes, the first `filled` in green: "₱n of every ₱100". */
function HundredGrid({ filled }: { filled: number }) {
  return (
    <div aria-hidden="true" className="grid w-fit grid-cols-10 gap-1">
      {Array.from({ length: 100 }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-4 w-4 rounded-sm",
            i < filled ? "bg-emerald-700" : "bg-slate-200",
          )}
        />
      ))}
    </div>
  );
}

export default function WhereTheMoneyGoesClient({
  sources,
  next,
}: {
  sources: CivicsLink[];
  next: LessonTeaser;
}) {
  const t = useCivics();
  return (
    <LessonShell
      backHref={HOW_ILIGAN_WORKS_PATH}
      backKey="nav-back-index"
      titleKey="lesson-2-title"
      leadKey="l2-lead"
      aside={
        <>
          <SourceList sources={sources} oursNote={t("l2-real-numbers")} />
          <LessonCard lesson={next} kicker={t("next-lesson")} />
        </>
      }
    >
      <Panel>
        <h2 className="text-sm font-semibold text-slate-500">{t("l2-in")}</h2>
        <ul className="mt-2 space-y-2">
          {MONEY_IN.map((key) => (
            <li
              key={key}
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-semibold text-emerald-800"
            >
              {t(key)}
            </li>
          ))}
        </ul>
        <ArrowDown
          aria-hidden="true"
          className="mx-auto my-2 h-5 w-5 text-slate-500"
        />
        <p className="rounded-xl bg-slate-800 px-4 py-3 font-semibold text-white">
          {t("l2-budget")}
        </p>
        <ArrowDown
          aria-hidden="true"
          className="mx-auto my-2 h-5 w-5 text-slate-500"
        />
        <h2 className="text-sm font-semibold text-slate-500">{t("l2-out")}</h2>
        <ul className="mt-2 space-y-2">
          {MONEY_OUT.map((key) => (
            <li
              key={key}
              className="rounded-xl bg-slate-100 px-4 py-3 font-semibold text-slate-900"
            >
              {t(key)}
            </li>
          ))}
        </ul>
      </Panel>

      <Panel>
        <h2 className="text-xl font-bold text-slate-900">
          {t("l2-grid-title")}
        </h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <figure>
            <HundredGrid filled={5} />
            <figcaption className="mt-3 text-sm text-slate-600">
              {t("l2-grid-calamity")}
            </figcaption>
          </figure>
          <figure>
            <HundredGrid filled={20} />
            <figcaption className="mt-3 text-sm text-slate-600">
              {t("l2-grid-dev")}
            </figcaption>
          </figure>
        </div>
      </Panel>

      <Panel>
        <h2 className="text-xl font-bold text-slate-900">
          {t("l2-cal-title")}
        </h2>
        <ol className="relative mt-4 space-y-5">
          <span
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[5px] w-0.5 bg-slate-500"
          />
          {CALENDAR.map((key) => {
            // Strings read "Jul 15 — Step"; without the dash, show it whole.
            const [date, ...rest] = t(key).split(" — ");
            const step = rest.join(" — ");
            return (
              <li key={key} className="relative flex gap-4">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-3 w-3 shrink-0 rounded-full bg-emerald-700"
                />
                <p>
                  <span className="block text-sm font-bold text-emerald-800">
                    {date}
                  </span>
                  <span className="block text-slate-700">{step}</span>
                </p>
              </li>
            );
          })}
        </ol>
        <div className="mt-6 rounded-xl bg-slate-100 p-4">
          <p className="font-semibold text-slate-900">{t("l2-cal-late")}</p>
          <p className="mt-1 text-sm text-slate-600">{t("l2-cal-late-more")}</p>
        </div>
      </Panel>
    </LessonShell>
  );
}
