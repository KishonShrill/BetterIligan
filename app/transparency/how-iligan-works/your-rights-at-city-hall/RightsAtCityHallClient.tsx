"use client";

import type { CivicsLink } from "@/validations/civicsSchema";
import { HOW_ILIGAN_WORKS_PATH } from "@/lib/civics";
import {
  BoxRow,
  NumberedList,
  LessonAside,
  LessonShell,
  Panel,
  useCivics,
  type LessonTeaser,
} from "../CivicsParts";

export default function RightsAtCityHallClient({
  sources,
  next,
}: {
  sources: CivicsLink[];
  next?: LessonTeaser;
}) {
  const t = useCivics();
  const limits: [string, number][] = [
    ["l8-time-simple", 3],
    ["l8-time-complex", 7],
    ["l8-time-technical", 20],
  ];
  return (
    <LessonShell
      backHref={HOW_ILIGAN_WORKS_PATH}
      backKey="nav-back-index"
      titleKey="lesson-8-title"
      leadKey="l8-lead"
      aside={<LessonAside sources={sources} next={next} />}
    >
      <Panel aria-labelledby="l8-charter">
        <h2 id="l8-charter" className="text-lg font-bold text-slate-900">
          {t("l8-charter")}
        </h2>
        <p className="mt-2 mb-4 text-slate-600">{t("l8-charter-where")}</p>
        <NumberedList
          items={[1, 2, 3, 4, 5, 6].map((n) => t(`l8-charter-${n}`))}
        />
      </Panel>

      <Panel aria-labelledby="l8-time">
        <h2 id="l8-time" className="text-lg font-bold text-slate-900">
          {t("l8-time")}
        </h2>
        <ul className="mt-4 space-y-4">
          {limits.map(([key, days]) => (
            <li key={key}>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">
                {t(key)}
              </h3>
              <BoxRow total={20} filled={days} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-slate-600">{t("l8-time-extend")}</p>
        <p className="mt-2 text-sm text-slate-600">{t("l8-time-auto")}</p>
      </Panel>

      <Panel aria-labelledby="l8-ask">
        <h2 id="l8-ask" className="mb-4 text-lg font-bold text-slate-900">
          {t("l8-ask")}
        </h2>
        <NumberedList items={[t("l8-ask-1"), t("l8-ask-2"), t("l8-ask-3")]} />
        <p className="mt-4 text-sm text-slate-600">{t("l8-ask-right")}</p>
      </Panel>

      <Panel aria-labelledby="l8-wrong">
        <h2 id="l8-wrong" className="mb-4 text-lg font-bold text-slate-900">
          {t("l8-wrong")}
        </h2>
        <NumberedList
          items={[t("l8-wrong-1"), t("l8-wrong-2"), t("l8-wrong-3")]}
        />
        <p className="mt-4 text-sm text-slate-600">{t("l8-sessions")}</p>
      </Panel>
    </LessonShell>
  );
}
