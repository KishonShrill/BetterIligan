"use client";

import type { CheckPlace } from "@/validations/civicsSchema";
import { HOW_ILIGAN_WORKS_PATH } from "@/lib/civics";
import {
  LessonCard,
  LessonShell,
  LinkRow,
  NumberTile,
  Panel,
  useCivics,
  type LessonTeaser,
} from "../CivicsParts";

export default function CheckYourOfficialsClient({
  places,
  next,
}: {
  places: CheckPlace[];
  next: LessonTeaser;
}) {
  const t = useCivics();
  return (
    <LessonShell
      backHref={HOW_ILIGAN_WORKS_PATH}
      backKey="nav-back-index"
      titleKey="lesson-3-title"
      leadKey="l3-lead"
      aside={
        <>
          <Panel aria-labelledby="l3-you-vote">
            <h2 id="l3-you-vote" className="text-lg font-bold text-slate-900">
              {t("l3-you-vote")}
            </h2>
            <p className="mt-3 text-slate-600">{t("l3-next-vote")}</p>
          </Panel>
          <LessonCard lesson={next} kicker={t("next-lesson")} />
        </>
      }
    >
      <ol className="space-y-4">
        {places.map((place, i) => (
          <li key={place.key}>
            <Panel as="div">
              <div className="flex items-start gap-4">
                <NumberTile n={i + 1} />
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {t(place.titleKey)}
                  </h2>
                  <p className="mt-1 text-slate-600">{t(place.bodyKey)}</p>
                </div>
              </div>
              <ul className="mt-3 space-y-1">
                {place.links.map((link) => (
                  <li key={link.labelKey + link.href}>
                    <LinkRow link={link} />
                  </li>
                ))}
              </ul>
            </Panel>
          </li>
        ))}
      </ol>
    </LessonShell>
  );
}
