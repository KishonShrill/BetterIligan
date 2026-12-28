"use client";

import type { CivicsLink } from "@/validations/civicsSchema";
import { HOW_ILIGAN_WORKS_PATH } from "@/lib/civics";
import {
  PathSteps,
  Tint,
  LessonAside,
  LessonShell,
  Panel,
  useCivics,
  type LessonTeaser,
} from "../CivicsParts";

export default function HowYouVoteClient({
  sources,
  next,
}: {
  sources: CivicsLink[];
  next?: LessonTeaser;
}) {
  const t = useCivics();
  const ballot = (rows: [string, string][]) => (
    <dl className="mt-3 space-y-3">
      {rows.map(([role, list]) => (
        <div key={role}>
          <dt className="font-bold text-slate-900">{t(role)}</dt>
          <dd className="mt-0.5 text-sm text-slate-600">{t(list)}</dd>
        </div>
      ))}
    </dl>
  );
  return (
    <LessonShell
      backHref={HOW_ILIGAN_WORKS_PATH}
      backKey="nav-back-index"
      titleKey="lesson-6-title"
      leadKey="l6-lead"
      aside={<LessonAside sources={sources} next={next} />}
    >
      <Panel aria-label={t("lesson-6-title")}>
        <PathSteps
          headingLevel="h2"
          steps={[1, 2, 3, 4, 5].map((n) => ({
            title: t(`l6-step-${n}`),
            body: t(`l6-step-${n}-does`),
          }))}
        />
      </Panel>

      <Panel aria-labelledby="l6-ballot">
        <h2 id="l6-ballot" className="text-lg font-bold text-slate-900">
          {t("l6-ballot")}
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 md:items-start">
          <Tint>
            <h3 className="text-xl font-bold text-slate-900">{t("l6-may")}</h3>
            {ballot([
              ["l6-national", "l6-national-list"],
              ["l6-district", "l6-district-list"],
              ["l6-city", "l6-city-list"],
            ])}
            <p className="mt-3 text-sm text-slate-600">{t("l6-no-province")}</p>
          </Tint>
          <Tint>
            <h3 className="text-xl font-bold text-slate-900">{t("l6-nov")}</h3>
            {ballot([
              ["l1-barangay", "l6-barangay-list"],
              ["l6-sk-label", "l6-sk-list"],
            ])}
          </Tint>
        </div>
      </Panel>
    </LessonShell>
  );
}
