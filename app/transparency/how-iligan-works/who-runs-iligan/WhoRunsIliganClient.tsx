"use client";

import { ArrowDown } from "lucide-react";
import type { CivicsLink } from "@/validations/civicsSchema";
import { HOW_ILIGAN_WORKS_PATH } from "@/lib/civics";
import {
  Dots,
  LessonCard,
  LessonShell,
  Panel,
  SourceList,
  useCivics,
  type LessonTeaser,
} from "../CivicsParts";

function Role({
  name,
  does,
  seats,
}: {
  name: string;
  does?: string;
  seats?: number;
}) {
  return (
    <div>
      <h4 className="font-bold text-slate-900">{name}</h4>
      {does && <p className="mt-0.5 text-sm text-slate-600">{does}</p>}
      {seats !== undefined && <Dots count={seats} className="mt-2" />}
    </div>
  );
}

function Level({
  title,
  term,
  children,
}: {
  title: string;
  term: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-slate-100 p-5">
      <h3 className="text-xl font-bold text-slate-900">{title}</h3>
      <p className="mt-0.5 text-sm text-slate-600">{term}</p>
      <div className="mt-4 space-y-4">{children}</div>
    </div>
  );
}

export default function WhoRunsIliganClient({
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
      titleKey="lesson-1-title"
      leadKey="l1-lead"
      aside={
        <>
          <SourceList sources={sources} />
          <LessonCard lesson={next} kicker={t("next-lesson")} />
        </>
      }
    >
      <Panel aria-labelledby="l1-you">
        <div className="flex flex-col items-center">
          <h2
            id="l1-you"
            className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            {t("l1-you")}
          </h2>
          {/* Phone: one small arrow down to the two levels below. */}
          <ArrowDown
            aria-hidden="true"
            className="my-2 h-5 w-5 text-slate-500 md:hidden"
          />
          {/* Wider screens: a small branch from the voter to each level. */}
          <div
            aria-hidden="true"
            className="relative hidden h-8 w-full md:block"
          >
            <span className="absolute top-0 left-1/2 h-4 w-px bg-slate-400" />
            <span className="absolute top-4 right-1/4 left-1/4 h-px bg-slate-400" />
            <span className="absolute top-4 left-1/4 h-4 w-px bg-slate-400" />
            <span className="absolute top-4 right-1/4 h-4 w-px bg-slate-400" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 md:items-start">
          <Level title={t("l1-city")} term={t("l1-city-term")}>
            <Role name={t("l1-mayor")} does={t("l1-mayor-does")} />
            <Role name={t("l1-vicemayor")} does={t("l1-vicemayor-does")} />
            <Role
              name={t("l1-council")}
              does={t("l1-council-does")}
              seats={12}
            />
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h4 className="text-sm font-bold text-slate-900">
                {t("l1-council-box")}
              </h4>
              <p className="mt-1 text-sm text-slate-600">
                {t("l1-council-members")}
              </p>
            </div>
          </Level>
          <Level title={t("l1-barangay")} term={t("l1-brgy-term")}>
            <Role name={t("l1-captain")} does={t("l1-captain-does")} />
            <Role name={t("l1-kagawad")} seats={7} />
            <Role name={t("l1-sk")} does={t("l1-sk-does")} seats={8} />
          </Level>
        </div>
      </Panel>

      <Panel>
        <h2 className="font-bold text-slate-900">{t("l1-dots")}</h2>
        <Dots count={44} className="mt-4 gap-x-4 gap-y-3" />
      </Panel>
    </LessonShell>
  );
}
