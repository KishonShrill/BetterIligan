"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronDown, List, Map as MapIcon, Search } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import "@/translation/i18n";
import SubpageNav from "@/components/ui/SubpageNav";
import ReferencesFooter from "@/components/ui/ReferencesFooter";
import { cn } from "@/lib/utils";
import {
  PROJECT_TYPES,
  PROJECT_TYPE_COLORS,
  countByType,
  filterProjects,
  locateProject,
  summarizeProjects,
  splitAmount,
  type BarangayCentres,
  type Project,
  type ProjectType,
} from "@/lib/projects";
import type { DpwhProjectsSource } from "@/validations/projectSchema";
import ProjectCard from "./ProjectCard";
import ProjectListRow from "./ProjectListRow";
import type { MapProject } from "./ProjectsMapLeaflet";

const ProjectsMapLeaflet = dynamic(() => import("./ProjectsMapLeaflet"), {
  ssr: false,
  loading: () => <MapLoading />,
});

function MapLoading() {
  const { t } = useTranslation("projects");
  return (
    <div className="flex h-full w-full animate-pulse items-center justify-center bg-slate-100 font-medium text-slate-500">
      {t("loadingMap")}
    </div>
  );
}

interface CentresSource {
  name: string;
  url: string;
  license: string;
  pulled: string;
}

export default function ProjectsClient({
  projects,
  barangays,
  barangayCentres,
  source,
  centresSource,
}: {
  projects: Project[];
  barangays: string[];
  barangayCentres: BarangayCentres;
  source: DpwhProjectsSource;
  centresSource: CentresSource;
}) {
  const { t, i18n } = useTranslation("projects");
  const [year, setYear] = useState<number | "all">("all");
  const [barangay, setBarangay] = useState<string>("all");
  const [types, setTypes] = useState<Set<ProjectType>>(
    () => new Set(PROJECT_TYPES),
  );
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [phoneView, setPhoneView] = useState<"map" | "list">("map");
  const returnFocus = useRef<HTMLElement | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  const years = useMemo(
    () => [...new Set(projects.map((p) => p.year))].sort((a, b) => b - a),
    [projects],
  );

  // Chip counts follow every filter except the type chips themselves.
  const beforeTypes = useMemo(
    () =>
      filterProjects(projects, {
        year,
        barangay,
        types: new Set(PROJECT_TYPES),
        query,
      }),
    [projects, year, barangay, query],
  );
  const counts = useMemo(() => countByType(beforeTypes), [beforeTypes]);
  const visible = useMemo(
    () =>
      beforeTypes
        .filter((p) => types.has(p.type))
        .sort((a, b) => b.contractCost - a.contractCost),
    [beforeTypes, types],
  );
  const summary = summarizeProjects(visible);

  const mapProjects: MapProject[] = useMemo(
    () =>
      visible.flatMap((p) => {
        const place = locateProject(p, barangayCentres);
        return place ? [{ project: p, ...place }] : [];
      }),
    [visible, barangayCentres],
  );

  const selected = visible.find((p) => p.contractId === selectedId) ?? null;
  const selectedPlace = selected
    ? locateProject(selected, barangayCentres)
    : null;

  function select(id: string) {
    if (document.activeElement instanceof HTMLElement) {
      returnFocus.current = document.activeElement;
    }
    setSelectedId(id);
    if (phoneView === "list") {
      setPhoneView("map");
      // Bring the map back into view so the selected dot shows above the card.
      requestAnimationFrame(() =>
        mapRef.current?.scrollIntoView({ block: "start" }),
      );
    }
  }

  function closeCard() {
    const closedId = selectedId;
    setSelectedId(null);
    // Focus goes back to the row or dot that opened the card. A map dot is
    // redrawn when it is selected, so find the new one for the same project.
    const target = returnFocus.current;
    returnFocus.current = null;
    requestAnimationFrame(() => {
      if (target?.isConnected) {
        target.focus();
        return;
      }
      const dot = closedId
        ? document
            .querySelector(`[data-project-id="${CSS.escape(closedId)}"]`)
            ?.closest<HTMLElement>(".leaflet-marker-icon")
        : null;
      dot?.focus();
    });
  }

  function toggleType(type: ProjectType) {
    setTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }

  const otherTitle = i18n.getFixedT(
    i18n.language === "ceb" ? "en" : "ceb",
    "projects",
  )("title");
  const otherLang = i18n.language === "ceb" ? "en" : "ceb";

  const amount = splitAmount(summary.total);
  const yearText =
    year !== "all"
      ? String(year)
      : summary.firstYear === summary.lastYear
        ? String(summary.firstYear ?? "")
        : t("yearRange", { from: summary.firstYear, to: summary.lastYear });

  // Source names stay as published; only the labels around them translate.
  const references = [
    { title: t("refOfficial"), url: source.officialUrl },
    ...source.retrievedVia.map((r) => ({ title: r.name, url: r.url })),
    {
      title: t("refCentres", {
        license: centresSource.license,
        date: centresSource.pulled,
      }),
      url: centresSource.url,
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 pb-24 font-sans">
      <SubpageNav href="/transparency" text={t("backToTransparency")} />

      <div className="container mx-auto px-4 py-6 md:px-6 md:pt-12">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 lg:text-3xl">
              {t("title")}
            </h1>
            <p lang={otherLang} className="text-base text-slate-500">
              {otherTitle}
            </p>
          </div>
          <div className="lg:text-right" aria-live="polite">
            {summary.count > 0 ? (
              <p className="text-slate-700">
                <Trans
                  t={t}
                  i18nKey={summary.count === 1 ? "headlineOne" : "headline"}
                  values={{
                    amount: amount.unit
                      ? `${amount.value} ${t(amount.unit)}`
                      : amount.value,
                    count: summary.count,
                    year: yearText,
                  }}
                  components={{
                    amount: (
                      <strong className="text-2xl font-bold text-slate-900" />
                    ),
                  }}
                />
              </p>
            ) : (
              <p className="font-semibold text-slate-700">{t("empty")}</p>
            )}
            <p className="mt-1 text-xs text-slate-500">{t("dataNote")}</p>
          </div>
        </div>

        <div className="lg:grid lg:h-[calc(100dvh-13rem)] lg:min-h-[600px] lg:grid-cols-[minmax(0,1fr)_440px] lg:grid-rows-[auto_minmax(0,1fr)] lg:overflow-hidden lg:rounded-lg lg:border lg:border-gray-200 lg:bg-white lg:shadow-sm">
          {/* FILTERS: above the map on phone, top of the side panel on desktop */}
          <div className="space-y-3 pb-3 lg:col-start-2 lg:row-start-1 lg:border-b lg:border-slate-100 lg:p-4">
            <div className="relative">
              <Search
                className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("search")}
                aria-label={t("search")}
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <FilterSelect
                label={t("year")}
                value={year === "all" ? "all" : String(year)}
                onChange={(v) => setYear(v === "all" ? "all" : Number(v))}
                options={[
                  { value: "all", label: t("allYears") },
                  ...years.map((y) => ({ value: String(y), label: String(y) })),
                ]}
              />
              <FilterSelect
                label={t("barangay")}
                value={barangay}
                onChange={setBarangay}
                options={[
                  { value: "all", label: t("allBarangays") },
                  ...barangays.map((b) => ({ value: b, label: b })),
                ]}
              />
            </div>

            <div
              role="group"
              aria-label={t("projectTypes")}
              className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
            >
              {PROJECT_TYPES.map((type) => {
                const count = counts[type];
                const on = types.has(type) && count > 0;
                const color = PROJECT_TYPE_COLORS[type];
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleType(type)}
                    aria-pressed={on}
                    disabled={count === 0}
                    title={count === 0 ? t("noRecordsYet") : undefined}
                    className={cn(
                      "inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:outline-none",
                      on
                        ? "border-transparent text-white"
                        : "border-slate-200 bg-white text-slate-700 enabled:hover:bg-slate-50",
                      count === 0 && "cursor-default",
                    )}
                    style={on ? { backgroundColor: color } : undefined}
                  >
                    <span
                      aria-hidden
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: on ? "#fff" : color }}
                    />
                    {t(`type.${type}`)} {count}
                  </button>
                );
              })}
            </div>
          </div>

          {/* MAP */}
          <div
            ref={mapRef}
            className={cn(
              "relative isolate z-0 -mx-4 h-[65dvh] min-h-[420px] scroll-mt-28 bg-slate-100 md:mx-0 md:overflow-hidden md:rounded-lg md:border md:border-gray-200 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-full lg:min-h-0 lg:rounded-none lg:border-0 lg:border-r",
              phoneView === "list" && "hidden lg:block",
            )}
          >
            <ProjectsMapLeaflet
              items={mapProjects}
              selectedId={selectedId}
              onSelect={select}
              labels={{
                map: t("mapLabel"),
                zoomIn: t("zoomIn"),
                zoomOut: t("zoomOut"),
                cluster: (count) => t("clusterLabel", { count }),
                dot: (p) =>
                  t("dotLabel", { name: p.name, type: t(`type.${p.type}`) }),
              }}
            />
            <button
              type="button"
              onClick={() => setPhoneView("list")}
              className="absolute bottom-6 left-1/2 z-[500] inline-flex min-h-11 -translate-x-1/2 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-900 shadow-lg focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none lg:hidden"
            >
              <List className="h-5 w-5" aria-hidden />
              {t("showList")}
            </button>
          </div>

          {/* LIST: side panel on desktop, its own view on phone */}
          <div
            className={cn(
              "flex-col lg:col-start-2 lg:row-start-2 lg:flex lg:min-h-0",
              phoneView === "list" ? "flex" : "hidden",
              selected && "lg:hidden",
            )}
          >
            <div className="flex items-center justify-between py-3 lg:px-4">
              <p className="text-sm font-bold text-slate-900">
                {t(visible.length === 1 ? "projectCountOne" : "projectCount", {
                  count: visible.length,
                })}
              </p>
              <p className="text-sm text-slate-500">{t("sortCost")}</p>
            </div>
            <ul className="space-y-2 lg:flex-1 lg:overflow-y-auto lg:px-4 lg:pb-4">
              {visible.length === 0 && (
                <li className="rounded-lg border border-slate-100 bg-white p-4 text-center text-sm text-slate-500">
                  {t("empty")}
                </li>
              )}
              {visible.map((p) => (
                <li key={p.contractId}>
                  <ProjectListRow
                    project={p}
                    selected={p.contractId === selectedId}
                    onSelect={() => select(p.contractId)}
                  />
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setPhoneView("map")}
              className="sticky bottom-4 mx-auto mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-900 shadow-lg focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none lg:hidden"
            >
              <MapIcon className="h-5 w-5" aria-hidden />
              {t("showMap")}
            </button>
          </div>

          {/* CARD: bottom sheet on phone, side panel on desktop */}
          {selected && (
            <ProjectCard
              key={selected.contractId}
              project={selected}
              approximate={selectedPlace?.approximate ?? false}
              officialUrl={source.officialUrl}
              onClose={closeCard}
              className="lg:col-start-2 lg:row-start-2"
            />
          )}
        </div>

        <ReferencesFooter
          references={references}
          disclaimer={`${t("referencesDisclaimer")} ${t("pulledOn", { date: source.pulled })}`}
        />
      </div>
    </main>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="relative inline-flex">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-9 appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pr-9 pl-3 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-blue-200 focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500"
        aria-hidden
      />
    </label>
  );
}
