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

export default function CityLawClient({
  sources,
  next,
}: {
  sources: CivicsLink[];
  next?: LessonTeaser;
}) {
  const t = useCivics();
  const step = (n: number) => ({
    title: t(`l4-step-${n}`),
    body: t(`l4-step-${n}-does`),
  });
  return (
    <LessonShell
      backHref={HOW_ILIGAN_WORKS_PATH}
      backKey="nav-back-index"
      titleKey="lesson-4-title"
      leadKey="l4-lead"
      aside={<LessonAside sources={sources} next={next} />}
    >
      <Panel aria-label={t("lesson-4-title")}>
        <PathSteps steps={[1, 2, 3, 4].map(step)} continues headingLevel="h2" />
        <Tint className="mb-5 ml-11">
          <h2 className="font-bold text-slate-900">{t("l4-veto")}</h2>
          <p className="mt-0.5 text-sm text-slate-600">{t("l4-veto-does")}</p>
        </Tint>
        <PathSteps steps={[5, 6].map(step)} start={5} headingLevel="h2" />
      </Panel>

      <Panel aria-labelledby="l4-you">
        <h2 id="l4-you" className="text-lg font-bold text-slate-900">
          {t("l4-you-title")}
        </h2>
        <p className="mt-2 text-slate-600">{t("l4-you-does")}</p>
      </Panel>
    </LessonShell>
  );
}
