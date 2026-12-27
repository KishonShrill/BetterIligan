"use client";

import type { CheckPlace } from "@/validations/civicsSchema";
import { HOW_ILIGAN_WORKS_PATH } from "@/lib/civics";
import {
  LessonShell,
  LinkRow,
  NumberTile,
  Panel,
  useCivics,
} from "../CivicsParts";

export default function CheckYourOfficialsClient({
  places,
}: {
  places: CheckPlace[];
}) {
  const t = useCivics();
  return (
    <LessonShell
      backHref={HOW_ILIGAN_WORKS_PATH}
      backKey="nav-back-index"
      titleKey="lesson-3-title"
      leadKey="l3-lead"
      aside={
        <Panel aria-labelledby="l3-you-vote">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white"
            >
              1
            </span>
            <h2 id="l3-you-vote" className="text-lg font-bold text-slate-900">
              {t("l3-you-vote")}
            </h2>
          </div>
          <p className="mt-3 text-slate-600">{t("l3-next-vote")}</p>
          <div className="mt-3">
            <LinkRow
              link={{
                labelKey: "index-title",
                href: HOW_ILIGAN_WORKS_PATH,
                kind: "ours",
              }}
            />
          </div>
        </Panel>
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
