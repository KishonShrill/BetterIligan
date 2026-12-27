"use client";

import {
  LessonCard,
  LessonShell,
  Panel,
  useCivics,
  type LessonTeaser,
} from "./CivicsParts";

const LOOP = ["loop-1", "loop-2", "loop-3", "loop-4", "loop-5"] as const;

export default function HowIliganWorksClient({
  lessons,
}: {
  lessons: LessonTeaser[];
}) {
  const t = useCivics();
  return (
    <LessonShell
      backHref="/transparency"
      backKey="nav-back"
      titleKey="index-title"
      leadKey="index-lead"
      asideFirstOnPhone
      aside={
        <Panel aria-label={t("index-title")}>
          <ol className="relative space-y-5">
            {/* Connector between the numbered steps, inside the card. */}
            <span
              aria-hidden="true"
              className="absolute top-4 bottom-4 left-[15px] w-0.5 bg-slate-300"
            />
            {LOOP.map((key, i) => (
              <li key={key} className="relative flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white"
                >
                  {i + 1}
                </span>
                <span className="font-semibold text-slate-900">{t(key)}</span>
              </li>
            ))}
          </ol>
        </Panel>
      }
    >
      <ul className="space-y-4">
        {lessons.map((lesson) => (
          <li key={lesson.number}>
            <LessonCard
              lesson={lesson}
              kicker={t("lesson-of", { n: lesson.number })}
            />
          </li>
        ))}
      </ul>
      <p className="text-sm text-slate-500">{t("neutral-note")}</p>
    </LessonShell>
  );
}
