"use client";

import type { CivicsLink } from "@/validations/civicsSchema";
import { HOW_ILIGAN_WORKS_PATH } from "@/lib/civics";
import {
  Dots,
  NumberedList,
  PathSteps,
  Tint,
  LessonAside,
  LessonShell,
  Panel,
  useCivics,
  type LessonTeaser,
} from "../CivicsParts";

export default function YourBarangayClient({
  sources,
  next,
}: {
  sources: CivicsLink[];
  next?: LessonTeaser;
}) {
  const t = useCivics();
  const roles: [string, string, number?][] = [
    ["l1-captain", "l5-captain-does"],
    ["l1-kagawad", "l5-kagawad-does", 7],
    ["l5-sk", "l5-sk-does"],
    ["l5-staff", "l5-staff-does"],
    ["l5-lupon", "l5-lupon-does"],
  ];
  return (
    <LessonShell
      backHref={HOW_ILIGAN_WORKS_PATH}
      backKey="nav-back-index"
      titleKey="lesson-5-title"
      leadKey="l5-lead"
      aside={<LessonAside sources={sources} next={next} />}
    >
      <Panel aria-labelledby="l5-hall">
        <h2 id="l5-hall" className="text-lg font-bold text-slate-900">
          {t("l5-hall")}
        </h2>
        <ul className="mt-4 space-y-4">
          {roles.map(([role, does, seats]) => (
            <li key={role}>
              <h3 className="font-bold text-slate-900">{t(role)}</h3>
              <p className="mt-0.5 text-sm text-slate-600">{t(does)}</p>
              {seats !== undefined && <Dots count={seats} className="mt-2" />}
            </li>
          ))}
        </ul>
      </Panel>

      <Tint className="p-5" role="region" aria-labelledby="l5-assembly">
        <h2 id="l5-assembly" className="text-lg font-bold text-slate-900">
          {t("l5-assembly")}
        </h2>
        <p className="mt-2 text-slate-600">{t("l5-assembly-who")}</p>
        <div className="mt-4">
          <NumberedList
            items={[t("l5-assembly-meets"), t("l5-assembly-can")]}
          />
        </div>
      </Tint>

      <Panel aria-labelledby="l5-dispute">
        <h2 id="l5-dispute" className="text-lg font-bold text-slate-900">
          {t("l5-dispute")}
        </h2>
        <div className="mt-4">
          <PathSteps
            steps={[1, 2, 3, 4].map((n) => ({
              title: t(`l5-d${n}`),
              body: t(`l5-d${n}-does`),
            }))}
          />
        </div>
      </Panel>

      <Panel aria-labelledby="l5-before">
        <h2 id="l5-before" className="text-lg font-bold text-slate-900">
          {t("l5-before")}
        </h2>
        <div className="mt-4">
          <NumberedList
            items={[t("l5-before-1"), t("l5-before-2"), t("l5-before-3")]}
          />
        </div>
      </Panel>
    </LessonShell>
  );
}
