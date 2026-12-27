"use client";

import Link from "next/link";
import { ChevronRight, ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import "@/translation/i18n";
import SubpageNav from "@/components/ui/SubpageNav";
import SubpageHero from "@/components/ui/SubpageHero";
import { cn } from "@/lib/utils";
import { hostOf, isExternal } from "@/lib/civics";
import type { CivicsLink } from "@/validations/civicsSchema";

export function useCivics() {
  return useTranslation("civics").t;
}

/** A white rounded card, the same surface as the Transparency directory. */
export function Panel({
  as: Tag = "section",
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & { as?: "section" | "div" | "nav" }) {
  return (
    <Tag
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function NumberTile({
  n,
  className,
}: {
  n: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-base font-bold text-blue-700",
        className,
      )}
    >
      {n}
    </span>
  );
}

/** Row of small dots, one per seat. Decorative: the count is in the text. */
export function Dots({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={cn("flex flex-wrap gap-1.5", className)}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="h-2.5 w-2.5 rounded-full bg-slate-500" />
      ))}
    </div>
  );
}

export function LinkRow({ link }: { link: CivicsLink }) {
  const t = useCivics();
  const external = isExternal(link.href);
  const inner = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-blue-600 group-hover:underline">
          {t(link.labelKey)}
        </span>
        <span className="block text-sm text-slate-500">
          {hostOf(link.href)}
        </span>
      </span>
      {external ? (
        <ExternalLink
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-blue-600"
        />
      ) : (
        <ChevronRight
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-blue-600"
        />
      )}
    </>
  );
  const className =
    "group flex min-h-11 items-center gap-3 rounded-lg py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
  return external ? (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {inner}
      <span className="sr-only">{t("new-tab")}</span>
    </a>
  ) : (
    <Link href={link.href} className={className}>
      {inner}
    </Link>
  );
}

function LinkGroup({
  label,
  links,
  note,
}: {
  label: string;
  links: CivicsLink[];
  note?: string;
}) {
  if (links.length === 0) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-500">{label}</h3>
      {note && (
        <p className="mt-2 text-sm font-medium text-slate-900">{note}</p>
      )}
      <ul className="mt-1 space-y-1">
        {links.map((link) => (
          <li key={link.labelKey + link.href}>
            <LinkRow link={link} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "See for yourself": official sources first, then our own pages. */
export function SourceList({
  sources,
  oursNote,
}: {
  sources: CivicsLink[];
  oursNote?: string;
}) {
  const t = useCivics();
  const official = sources.filter((s) => s.kind === "official");
  const ours = sources.filter((s) => s.kind === "ours");
  return (
    <Panel aria-labelledby="see-for-yourself">
      <h2 id="see-for-yourself" className="text-lg font-bold text-slate-900">
        {t("see-title")}
      </h2>
      <div className="mt-3 space-y-4 divide-y divide-slate-200 [&>*+*]:pt-4">
        <LinkGroup label={t("link-official")} links={official} />
        <LinkGroup label={t("link-ours")} links={ours} note={oursNote} />
      </div>
    </Panel>
  );
}

export type LessonTeaser = {
  number: number;
  titleKey: string;
  cardKey: string;
  href: string;
};

/** A lesson as a card link: on the index, and as "Next lesson". */
export function LessonCard({
  lesson,
  kicker,
  headingLevel = "h2",
}: {
  lesson: LessonTeaser;
  kicker: string;
  headingLevel?: "h2" | "h3";
}) {
  const t = useCivics();
  const Heading = headingLevel;
  return (
    <Link
      href={lesson.href}
      className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <NumberTile n={lesson.number} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-slate-500">{kicker}</p>
        <Heading className="mt-0.5 text-lg font-bold text-slate-900 group-hover:text-blue-700">
          {t(lesson.titleKey)}
        </Heading>
        <p className="mt-1 text-sm text-slate-600">{t(lesson.cardKey)}</p>
      </div>
      <ChevronRight
        aria-hidden="true"
        className="mt-1 h-5 w-5 shrink-0 text-blue-600 transition-transform group-hover:translate-x-1"
      />
    </Link>
  );
}

/** Nav, hero and a main column with an aside (sources, next lesson). */
export function LessonShell({
  backHref,
  backKey,
  titleKey,
  leadKey,
  aside,
  asideFirstOnPhone = false,
  children,
}: {
  backHref: string;
  backKey: string;
  titleKey: string;
  leadKey: string;
  aside?: React.ReactNode;
  asideFirstOnPhone?: boolean;
  children: React.ReactNode;
}) {
  const t = useCivics();
  return (
    <main className="min-h-screen bg-slate-50 pb-24 font-sans">
      <SubpageNav href={backHref} text={t(backKey)} />
      <SubpageHero>
        <SubpageHero.Title>{t(titleKey)}</SubpageHero.Title>
        <SubpageHero.Description>{t(leadKey)}</SubpageHero.Description>
      </SubpageHero>
      <div className="container mx-auto grid gap-6 px-4 py-6 md:px-6 md:py-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8">
        <div className="min-w-0 space-y-6">{children}</div>
        {aside && (
          <aside
            className={cn(
              "space-y-6",
              asideFirstOnPhone && "order-first lg:order-last",
            )}
          >
            {aside}
          </aside>
        )}
      </div>
    </main>
  );
}
