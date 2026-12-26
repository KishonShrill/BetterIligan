"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CheckCircle2,
  ChevronDown,
  Languages,
  MapPin,
  Phone,
  Pill,
  Search,
  Wallet,
  X,
} from "lucide-react";
import SubpageNav from "@/components/ui/SubpageNav";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import ReferencesFooter from "@/components/ui/ReferencesFooter";
import type {
  Medicine,
  MedicinePlace,
  MedicinePlaces,
} from "@/validations/medicineSchema";
import { findMedicines, suggestNames } from "./search";

const EXAMPLES = ["Losartan", "Amlodipine", "Metformin", "Biogesic"];
const LIST_STARTS = new Date("2027-01-01T00:00:00+08:00");

const REFERENCES = [
  {
    title: "PhilHealth Circular 2026-0022: GAMOT list and claiming rules",
    url: "https://www.philhealth.gov.ph/circulars/2026/PC2026-0022.pdf",
  },
  {
    title: "PhilHealth Circular 2026-0025: YAKAP clinics and co-payment",
    url: "https://www.philhealth.gov.ph/circulars/2026/PC2026-0025.pdf",
  },
  {
    title: "PhilHealth Circular 2026-0018: tuberculosis medicines",
    url: "https://www.philhealth.gov.ph/circulars/2026/PC-2026-0018.pdf",
  },
];

const telHref = (phone: string) => `tel:${phone.replace(/\D/g, "")}`;

// Days to claim, counted from the date of the prescription.
function claimDays(medicine: Medicine) {
  if (medicine.group === "vaccine") return null;
  return ["anti-infectives", "anti-tb"].includes(medicine.group) ? 2 : 14;
}

export default function FreeMedicinesClient({
  medicines,
  places,
}: {
  medicines: Medicine[];
  places: MedicinePlaces;
}) {
  const { t, i18n } = useTranslation("medicines");
  const [query, setQuery] = useState("");
  const [pickedNo, setPickedNo] = useState<number | null>(null);

  const typed = query.trim();
  const matches = findMedicines(medicines, typed);
  const picked = matches.find((m) => m.no === pickedNo) ?? matches[0];
  const searched = typed.length >= 3;
  const suggestions =
    searched && matches.length === 0 ? suggestNames(medicines, typed) : [];
  const groups = [...new Set(medicines.map((m) => m.group))];

  const formatDate = (date: Date, options: Intl.DateTimeFormatOptions) =>
    // Browsers have no Bisaya month names; Filipino gives "Enero", not "January".
    date.toLocaleDateString(i18n.language === "ceb" ? "fil-PH" : "en-PH", {
      ...options,
      timeZone: "Asia/Manila",
    });
  const formatListDate = (iso: string) =>
    formatDate(new Date(`${iso}T00:00:00+08:00`), {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const search = (text: string) => {
    setQuery(text);
    setPickedNo(null);
  };

  const switchLanguage = () => {
    const next = i18n.language === "ceb" ? "en" : "ceb";
    localStorage.setItem("i18nextLng", next);
    i18n.changeLanguage(next);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-sans text-slate-900">
      <SubpageNav href="/services" text="Services" />

      {/* Same blue, grid and white search card as the homepage hero */}
      <header className="relative bg-[#0038A8]">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] bg-[size:4rem_4rem]" />
        <div className="relative container mx-auto grid gap-6 px-4 py-8 md:px-6 md:py-16 lg:grid-cols-2 lg:gap-12">
          <div className="lg:pt-8">
            <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-balance text-white md:text-5xl xl:text-6xl">
              {t("title")}
            </h1>
            <p className="mt-3 max-w-lg text-lg leading-relaxed text-blue-100">
              {t("description")}
            </p>
            <button
              type="button"
              onClick={switchLanguage}
              className="mt-3 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-white underline underline-offset-4 hover:text-blue-100"
            >
              <Languages className="h-5 w-5" aria-hidden />
              {t("switchLanguage")}
            </button>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-2xl md:p-8">
            <label
              htmlFor="medicine-search"
              className="mb-4 flex items-center gap-3 text-xl font-bold text-slate-800"
            >
              <span className="rounded-lg bg-blue-100 p-2">
                <Pill className="h-5 w-5 text-blue-600" aria-hidden />
              </span>
              {t("search.label")}
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-500"
                aria-hidden
              />
              <input
                id="medicine-search"
                type="text"
                value={query}
                onChange={(event) => search(event.target.value)}
                placeholder={t("search.placeholder")}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                className="h-14 w-full rounded-xl border-2 border-slate-300 bg-slate-50 pr-14 pl-12 text-lg placeholder:text-slate-500 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => search("")}
                  aria-label={t("search.clear")}
                  className="absolute top-1/2 right-1.5 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              )}
            </div>

            {!searched && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-slate-600">{t("search.try")}</span>
                {EXAMPLES.map((name) => (
                  <NameButton key={name} name={name} onPick={search} />
                ))}
              </div>
            )}

            {matches.length > 1 && (
              <div className="mt-5">
                <p className="mb-2 font-semibold">{t("result.pick")}</p>
                <div className="flex flex-wrap gap-2">
                  {matches.map((medicine) => (
                    <button
                      key={medicine.no}
                      type="button"
                      aria-pressed={medicine.no === picked.no}
                      onClick={() => setPickedNo(medicine.no)}
                      className={cn(
                        "min-h-11 rounded-xl border px-4 py-2 text-left text-sm leading-snug font-semibold",
                        medicine.no === picked.no
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:border-blue-600",
                      )}
                    >
                      {medicine.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div aria-live="polite" className="mt-5 empty:hidden">
              {picked && <Result medicine={picked} formatDate={formatDate} />}
              {searched && !picked && (
                <>
                  <p className="text-xl font-bold break-words">
                    {t("result.none", { query: typed })}
                  </p>
                  {suggestions.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span>{t("result.didYouMean")}</span>
                      {suggestions.map((name) => (
                        <NameButton key={name} name={name} onPick={search} />
                      ))}
                    </div>
                  )}
                  <p className="mt-3 leading-relaxed text-slate-700">
                    {t("result.noneHelp")}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto grid items-start gap-6 px-4 py-8 md:px-6 md:py-12 lg:grid-cols-3 lg:gap-8">
        <div className="space-y-6 lg:col-span-2">
          <Card className="rounded-2xl">
            <h2 className="p-5 text-2xl font-bold md:px-8 md:pt-8">
              {t("steps.title")}
            </h2>
            <ol>
              <Step number={1} step="one" count={places.clinics.length}>
                <PlaceList
                  note={t("places.clinicsDate")}
                  places={places.clinics}
                />
              </Step>
              <Step number={2} step="two" />
              <Step number={3} step="three" count={places.pharmacies.length}>
                <PlaceList
                  note={t("places.callFirst")}
                  places={places.pharmacies}
                />
              </Step>
            </ol>
          </Card>

          <Card className="rounded-2xl">
            <details className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 px-5 text-lg font-bold md:px-8 [&::-webkit-details-marker]:hidden">
                {t("all.title", { count: medicines.length })}
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <div className="space-y-6 border-t border-slate-200 p-5 md:p-8">
                {groups.map((group) => (
                  <div key={group}>
                    <h3 className="font-bold">{t(`groups.${group}`)}</h3>
                    <ul className="mt-1 gap-x-8 text-slate-700 sm:columns-2">
                      {medicines
                        .filter((medicine) => medicine.group === group)
                        .map((medicine) => (
                          <li
                            key={medicine.no}
                            className="break-inside-avoid py-1"
                          >
                            {medicine.name}
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            </details>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="rounded-2xl p-5 md:p-6">
            <h2 className="flex items-center gap-3 text-lg font-bold">
              <Wallet className="h-5 w-5 text-slate-500" aria-hidden />
              {t("cost.title")}
            </h2>
            <dl className="mt-2 divide-y divide-slate-200 text-lg">
              {["city", "private", "medicine"].map((row) => (
                <div key={row} className="py-3">
                  <dt className="text-slate-700">{t(`cost.${row}`)}</dt>
                  <dd className="font-bold">{t(`cost.${row}Pays`)}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <div className="rounded-2xl bg-blue-700 p-5 text-white md:p-6">
            <h2 className="text-lg font-bold">{t("help.title")}</h2>
            <p className="mt-2 mb-4 text-blue-50">{t("help.body")}</p>
            <PhoneLink phone="02 8662 2588" className="bg-white" />
          </div>
        </aside>
      </div>

      <div className="container mx-auto px-4 md:px-6">
        <p className="max-w-3xl text-slate-600">
          {t("disclaimer", {
            listDate: formatListDate(places.source.listDate),
            checkedOn: formatListDate(places.source.checkedOn),
          })}
        </p>
        <ReferencesFooter
          references={[
            ...REFERENCES,
            {
              title: "PhilHealth: accredited YAKAP clinics",
              url: places.source.clinicsUrl,
            },
            {
              title: "PhilHealth: accredited GAMOT providers",
              url: places.source.pharmaciesUrl,
            },
          ]}
        />
      </div>
    </div>
  );
}

function Result({
  medicine,
  formatDate,
}: {
  medicine: Medicine;
  formatDate: (date: Date, options: Intl.DateTimeFormatOptions) => string;
}) {
  const { t } = useTranslation("medicines");
  const days = claimDays(medicine);
  const now = new Date();

  return (
    <div className="text-lg">
      <p className="flex items-center gap-2 text-xl font-bold text-emerald-700">
        <CheckCircle2 className="h-7 w-7 shrink-0" aria-hidden />
        {t("result.onList")}
      </p>
      <p
        className={cn(
          "mt-2 font-extrabold tracking-tight break-words",
          medicine.name.length < 18 ? "text-4xl" : "text-2xl",
        )}
      >
        {medicine.name}
      </p>
      {medicine.brands && (
        <p className="mt-1 text-slate-700">{t("result.brand")}</p>
      )}

      <div className="mt-5 border-t border-slate-200 pt-5">
        {days ? (
          <>
            <p className="text-slate-700">{t("result.claimBy")}</p>
            <p className="text-3xl font-extrabold tracking-tight">
              {formatDate(new Date(now.getTime() + days * 86_400_000), {
                month: "long",
                day: "numeric",
              })}
            </p>
            <p className="text-slate-700">{t("result.ifToday")}</p>
          </>
        ) : (
          <p className="font-semibold">{t("result.vaccine")}</p>
        )}
      </div>

      <ul className="mt-5 list-disc space-y-1 pl-5 text-slate-700">
        {now < LIST_STARTS && <li>{t("notice.startsSoon")}</li>}
        {medicine.group === "anti-tb" && <li>{t("result.tb")}</li>}
        {medicine.name.includes("Insulin") && <li>{t("result.insulin")}</li>}
        {days && <li>{t("result.strength")}</li>}
      </ul>
    </div>
  );
}

function Step({
  number,
  step,
  count,
  children,
}: {
  number: number;
  step: string;
  count?: number;
  children?: React.ReactNode;
}) {
  const { t } = useTranslation("medicines");
  return (
    <li className="flex gap-4 border-t border-slate-200 p-5 md:px-8 md:py-6">
      <span
        aria-hidden
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-700"
      >
        {number}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-xl font-bold">{t(`steps.${step}.title`)}</h3>
        <p className="mt-1 text-lg leading-relaxed text-slate-700">
          {t(`steps.${step}.body`)}
        </p>
        {children && (
          <details className="group mt-3">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 leading-snug font-semibold text-blue-700 hover:border-blue-600 [&::-webkit-details-marker]:hidden">
              {t(`places.${step}`, { count })}
              <ChevronDown
                className="h-5 w-5 transition-transform group-open:rotate-180"
                aria-hidden
              />
            </summary>
            {children}
          </details>
        )}
      </div>
    </li>
  );
}

function PlaceList({
  note,
  places,
}: {
  note: string;
  places: MedicinePlace[];
}) {
  const { t } = useTranslation("medicines");
  return (
    <>
      <p className="mt-4 text-lg text-slate-700">{note}</p>
      <ul className="mt-2 grid gap-x-8 xl:grid-cols-2">
        {places.map((place) => (
          <li key={place.name} className="border-b border-slate-200 py-4">
            <h4 className="font-bold">{place.name}</h4>
            {place.sector && (
              <p
                className={cn(
                  "text-slate-600",
                  place.sector === "public" && "font-semibold text-emerald-700",
                )}
              >
                {t(`places.${place.sector}`)}
              </p>
            )}
            <p className="text-slate-700">{place.address}</p>
            {place.phones.length === 0 && (
              <p className="text-slate-600">{t("places.noPhone")}</p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {place.phones.map((phone) => (
                <PhoneLink key={phone} phone={phone} />
              ))}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${place.name}, ${place.address}, Iligan City`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t("places.map")}: ${place.name}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold text-blue-700 hover:bg-blue-50"
              >
                <MapPin className="h-4 w-4" aria-hidden />
                {t("places.map")}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function NameButton({
  name,
  onPick,
}: {
  name: string;
  onPick: (name: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onPick(name)}
      className="min-h-11 rounded-full border border-slate-300 bg-white px-4 font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-700"
    >
      {name}
    </button>
  );
}

function PhoneLink({
  phone,
  className,
}: {
  phone: string;
  className?: string;
}) {
  return (
    <a
      href={telHref(phone)}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-50 px-4 font-bold text-blue-700 hover:bg-blue-100",
        className,
      )}
    >
      <Phone className="h-4 w-4" aria-hidden />
      {phone}
    </a>
  );
}
