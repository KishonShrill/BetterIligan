"use client";

import type { CivicsLink } from "@/validations/civicsSchema";
import { HOW_ILIGAN_WORKS_PATH } from "@/lib/civics";
import {
  Dots,
  NumberedList,
  Tint,
  LessonAside,
  LessonShell,
  Panel,
  useCivics,
  type LessonTeaser,
} from "../CivicsParts";

export default function WhereIliganFitsClient({
  sources,
  next,
}: {
  sources: CivicsLink[];
  next?: LessonTeaser;
}) {
  const t = useCivics();
  return (
    <LessonShell
      backHref={HOW_ILIGAN_WORKS_PATH}
      backKey="nav-back-index"
      titleKey="lesson-7-title"
      leadKey="l7-lead"
      aside={<LessonAside sources={sources} next={next} />}
    >
      <Panel aria-label={t("lesson-7-title")}>
        {/* Nested levels: each one sits inside the one above it. */}
        <ol className="space-y-3">
          <li>
            <Tint>
              <h2 className="font-bold text-slate-900">{t("l7-nation")}</h2>
              <p className="mt-0.5 text-sm text-slate-600">
                {t("l7-nation-does")}
              </p>
            </Tint>
            <ol className="mt-3 space-y-3 pl-4">
              <li>
                <Tint>
                  <h2 className="font-bold text-slate-900">{t("l7-region")}</h2>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {t("l7-region-does")}
                  </p>
                </Tint>
                <ol className="mt-3 space-y-3 pl-4">
                  <li>
                    <div className="rounded-2xl bg-blue-600 p-4 text-white">
                      <h2 className="font-bold">{t("l7-city")}</h2>
                      <p className="mt-0.5 text-sm">{t("l7-city-does")}</p>
                    </div>
                    <div className="mt-3 pl-4">
                      <h3 className="font-bold text-slate-900">
                        {t("l7-barangays")}
                      </h3>
                      <Dots count={44} className="mt-2 gap-x-3 gap-y-2" />
                    </div>
                  </li>
                </ol>
              </li>
            </ol>
          </li>
        </ol>
        <div className="mt-4 rounded-2xl border border-dashed border-slate-500 p-4">
          <h2 className="font-bold text-slate-900">{t("l7-province")}</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {t("l7-province-does")}
          </p>
        </div>
      </Panel>

      <Panel aria-labelledby="l7-who">
        <h2 id="l7-who" className="text-lg font-bold text-slate-900">
          {t("l7-who")}
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 md:items-start">
          <Tint>
            <h3 className="mb-3 font-bold text-slate-900">
              {t("l7-city-col")}
            </h3>
            <NumberedList
              items={[1, 2, 3, 4, 5].map((n) => t(`l7-city-${n}`))}
            />
          </Tint>
          <Tint>
            <h3 className="mb-3 font-bold text-slate-900">{t("l7-nat-col")}</h3>
            <NumberedList items={[t("l7-nat-1"), t("l7-nat-2")]} />
          </Tint>
        </div>
      </Panel>
    </LessonShell>
  );
}
