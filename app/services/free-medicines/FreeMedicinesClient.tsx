"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CheckCircle2,
  ChevronDown,
  MapPin,
  Phone,
  Search,
  X,
} from "lucide-react";
import SubpageNav from "@/components/ui/SubpageNav";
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

function claimKey(medicine: Medicine) {
  if (medicine.group === "vaccine") return "result.vaccine";
  if (medicine.group === "anti-tb") return "result.tb";
  if (medicine.group === "anti-infectives") return "result.claim2days";
  return "result.claim2weeks";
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

  const typed = query.trim();
  const matches = findMedicines(medicines, typed);
  const searched = typed.length >= 3;
  const suggestions =
    searched && matches.length === 0 ? suggestNames(medicines, typed) : [];
  const groups = [...new Set(medicines.map((m) => m.group))];

  const formatDate = (iso: string) =>
    new Date(`${iso}T00:00:00+08:00`).toLocaleDateString(
      i18n.language === "ceb" ? "ceb-PH" : "en-PH",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Asia/Manila",
      },
    );

  const switchLanguage = () => {
    const next = i18n.language === "ceb" ? "en" : "ceb";
    localStorage.setItem("i18nextLng", next);
    i18n.changeLanguage(next);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-sans text-slate-900">
      <SubpageNav href="/services" text="Services" />

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
          <button
            type="button"
            onClick={switchLanguage}
            className="mb-4 min-h-11 text-base font-semibold text-blue-700 underline underline-offset-4"
          >
            {t("switchLanguage")}
          </button>
          <h1 className="text-3xl font-extrabold tracking-tight text-balance md:text-5xl">
            {t("title")}
          </h1>
          <p className="mt-3 text-lg leading-relaxed text-slate-700">
            {t("description")}
          </p>

          <label
            htmlFor="medicine-search"
            className="mt-6 mb-2 block text-lg font-bold"
          >
            {t("search.label")}
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-6 w-6 -translate-y-1/2 text-slate-500"
              aria-hidden
            />
            <input
              id="medicine-search"
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("search.placeholder")}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="h-16 w-full rounded-lg border-2 border-slate-400 bg-white pr-14 pl-13 text-xl placeholder:text-slate-500 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t("search.clear")}
                className="absolute top-1/2 right-2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <X className="h-6 w-6" aria-hidden />
              </button>
            )}
          </div>

          {!typed && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-base text-slate-600">
                {t("search.try")}
              </span>
              {EXAMPLES.map((name) => (
                <NameButton key={name} name={name} onPick={setQuery} />
              ))}
            </div>
          )}

          <div aria-live="polite" className="mt-6 empty:hidden">
            {matches.length > 1 && (
              <p className="mb-3 text-lg">
                {t("result.several", { count: matches.length })}
              </p>
            )}
            {matches.length > 0 && (
              <ul className="space-y-3">
                {matches.map((medicine) => (
                  <li
                    key={medicine.no}
                    className="rounded-lg border border-emerald-300 bg-emerald-50 p-5"
                  >
                    <p className="flex items-center gap-2 text-base font-bold text-emerald-800">
                      <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden />
                      {t("result.onList")}
                    </p>
                    <p className="mt-1 text-2xl font-extrabold break-words">
                      {medicine.name}
                    </p>
                    {medicine.brands && (
                      <p className="mt-1 text-base text-slate-700">
                        {t("result.brand", {
                          brands: medicine.brands.join(", "),
                        })}
                      </p>
                    )}
                    <p className="mt-3 text-lg font-semibold">
                      {t(claimKey(medicine))}
                    </p>
                    {medicine.name.includes("Insulin") && (
                      <p className="text-base text-slate-700">
                        {t("result.insulin")}
                      </p>
                    )}
                    {medicine.group !== "vaccine" && (
                      <p className="text-base text-slate-700">
                        {t("result.strength")}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {searched && matches.length === 0 && (
              <div className="rounded-lg border border-slate-300 bg-slate-50 p-5">
                <p className="text-xl font-bold break-words">
                  {t("result.none", { query: typed })}
                </p>
                {suggestions.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-lg">{t("result.didYouMean")}</span>
                    {suggestions.map((name) => (
                      <NameButton key={name} name={name} onPick={setQuery} />
                    ))}
                  </div>
                )}
                <p className="mt-3 text-lg text-slate-700">
                  {t("result.noneHelp")}
                </p>
              </div>
            )}
          </div>

          {new Date() < LIST_STARTS && (
            <p className="mt-6 rounded-lg bg-amber-100 p-4 text-base text-amber-950">
              {t("notice.startsSoon", { count: medicines.length })}
            </p>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-12 px-4 py-10">
        <section aria-labelledby="steps-heading">
          <h2 id="steps-heading" className="text-2xl font-bold">
            {t("steps.title")}
          </h2>
          <ol className="mt-5 space-y-6">
            {["one", "two", "three"].map((step, index) => (
              <li key={step} className="flex gap-4">
                <span
                  aria-hidden
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-700 text-xl font-bold text-white"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-xl font-bold">
                    {t(`steps.${step}.title`)}
                  </h3>
                  <p className="mt-1 text-lg leading-relaxed text-slate-700">
                    {t(`steps.${step}.body`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <h3 className="mt-8 text-xl font-bold">{t("cost.title")}</h3>
          <p className="mt-1 text-lg leading-relaxed text-slate-700">
            {t("cost.body")}
          </p>
        </section>

        <PlaceList
          id="clinics"
          title={t("places.clinics")}
          note={t("places.clinicsDate")}
          places={places.clinics}
        />
        <PlaceList
          id="pharmacies"
          title={t("places.pharmacies")}
          note={t("places.callFirst")}
          places={places.pharmacies}
        />

        <details className="group rounded-lg border border-slate-300 bg-white">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 px-5 text-xl font-bold">
            {t("all.title", { count: medicines.length })}
            <ChevronDown
              className="h-6 w-6 shrink-0 transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <div className="space-y-6 border-t border-slate-200 p-5">
            {groups.map((group) => (
              <div key={group}>
                <h3 className="text-lg font-bold">{t(`groups.${group}`)}</h3>
                <ul className="mt-2 gap-x-8 text-base leading-relaxed text-slate-700 sm:columns-2">
                  {medicines
                    .filter((medicine) => medicine.group === group)
                    .map((medicine) => (
                      <li key={medicine.no} className="break-inside-avoid py-1">
                        {medicine.name}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </details>

        <section aria-labelledby="help-heading">
          <h2 id="help-heading" className="text-2xl font-bold">
            {t("help.title")}
          </h2>
          <p className="mt-2 mb-3 text-lg text-slate-700">{t("help.body")}</p>
          <PhoneLink phone="02 8662 2588" />
        </section>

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
        <p className="text-base text-slate-600">
          {t("disclaimer", {
            listDate: formatDate(places.source.listDate),
            checkedOn: formatDate(places.source.checkedOn),
          })}
        </p>
      </div>
    </div>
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
      className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 text-base font-semibold text-blue-700 hover:border-blue-600"
    >
      {name}
    </button>
  );
}

function PhoneLink({ phone }: { phone: string }) {
  return (
    <a
      href={telHref(phone)}
      className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-blue-50 px-4 text-lg font-bold text-blue-700 hover:bg-blue-700 hover:text-white"
    >
      <Phone className="h-5 w-5" aria-hidden />
      {phone}
    </a>
  );
}

function PlaceList({
  id,
  title,
  note,
  places,
}: {
  id: string;
  title: string;
  note: string;
  places: MedicinePlace[];
}) {
  const { t } = useTranslation("medicines");
  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="text-2xl font-bold">
        {title}
      </h2>
      <p className="mt-2 text-lg text-slate-700">{note}</p>
      <ul className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-300 bg-white">
        {places.map((place) => (
          <li key={place.name} className="p-5">
            <h3 className="text-lg font-bold">{place.name}</h3>
            {place.sector && (
              <p
                className={
                  place.sector === "public"
                    ? "font-semibold text-emerald-800"
                    : "text-slate-600"
                }
              >
                {t(`places.${place.sector}`)}
              </p>
            )}
            <p className="text-base text-slate-700">{place.address}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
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
                className="inline-flex min-h-12 items-center gap-2 rounded-lg px-3 text-lg font-semibold text-blue-700 hover:bg-blue-50"
              >
                <MapPin className="h-5 w-5" aria-hidden />
                {t("places.map")}
              </a>
            </div>
            {place.phones.length === 0 && (
              <p className="mt-1 text-base text-slate-600">
                {t("places.noPhone")}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
