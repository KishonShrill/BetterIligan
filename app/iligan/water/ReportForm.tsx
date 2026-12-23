"use client";

import { useEffect, useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { Loader2, Send, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { submitWaterReport } from "@/actions/water";
import type { Barangay } from "@/lib/water/summary";
import { STATUSES, STATUS_META } from "./statusMeta";

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
// Kept in step with STARTED_HOURS and NOTE_MAX in validations/waterSchema.ts,
// which is not imported here so zod stays out of the browser bundle.
const STARTED = [1, 3, 6, 12, 24, 48, 72, 168];
const NOTE_MAX = 140;

const INPUT =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200";

// An inline panel, not a modal: the CAPTCHA challenge opens outside the form
// and must stay reachable.
export default function ReportForm({
  barangays,
  initial,
  disabled,
  onClose,
  onSent,
}: {
  barangays: Barangay[];
  initial: string;
  disabled: boolean;
  onClose: () => void;
  onSent: (code: string, withNote: boolean) => void;
}) {
  const { t } = useTranslation("water");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const captcha = useRef<ReCAPTCHA>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
    heading.current?.scrollIntoView({ block: "center" });
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const token = captcha.current?.getValue() ?? "";
    if (!data.get("barangay")) return setError("barangay");
    if (!data.get("status")) return setError("status");
    if (SITE_KEY && !token) return setError("captcha");
    setError(null);
    setSending(true);
    try {
      const result = await submitWaterReport(data, token);
      if (result.success) {
        onSent(String(data.get("barangay")), Boolean(data.get("note")));
        return;
      }
      setError(result.error);
    } catch {
      setError("generic");
    }
    captcha.current?.reset();
    setSending(false);
  }

  return (
    <section
      aria-labelledby="water-form-title"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2
          id="water-form-title"
          ref={heading}
          tabIndex={-1}
          className="text-xl font-bold text-slate-900 outline-none"
        >
          {t("form.title")}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("form.close")}
          className="flex h-11 w-11 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="water-barangay"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            {t("form.barangay")}
          </label>
          <select
            id="water-barangay"
            name="barangay"
            defaultValue={initial}
            aria-required
            className={INPUT}
          >
            <option value="">{t("form.choose")}</option>
            {barangays.map((b) => (
              <option key={b.code} value={b.code}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold text-slate-700">
            {t("form.status")}
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {STATUSES.map((s) => {
              const Icon = STATUS_META[s].icon;
              return (
                <label
                  key={s}
                  className="flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-1 py-3 text-center text-sm font-semibold text-slate-700 has-checked:border-blue-600 has-checked:bg-blue-50 has-checked:text-blue-800 has-checked:ring-2 has-checked:ring-blue-600 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-600"
                >
                  <input
                    type="radio"
                    name="status"
                    value={s}
                    className="sr-only"
                  />
                  <Icon className="h-5 w-5" aria-hidden />
                  {t(`status.${s}`)}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="water-started"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            {t("form.started")}{" "}
            <span className="font-normal text-slate-500">
              ({t("form.optional")})
            </span>
          </label>
          <select id="water-started" name="startedHoursAgo" className={INPUT}>
            <option value="">{t("form.notSure")}</option>
            {STARTED.map((h) => (
              <option key={h} value={h}>
                {h < 24
                  ? t("form.hours", { count: h })
                  : t("form.days", { count: h / 24 })}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="water-note"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            {t("form.note")}{" "}
            <span className="font-normal text-slate-500">
              ({t("form.optional")})
            </span>
          </label>
          <input
            id="water-note"
            name="note"
            maxLength={NOTE_MAX}
            autoComplete="off"
            aria-describedby="water-note-hint"
            className={INPUT}
          />
          <p id="water-note-hint" className="mt-1.5 text-sm text-slate-600">
            {t("form.noteHint")}
          </p>
        </div>

        {SITE_KEY && <ReCAPTCHA ref={captcha} sitekey={SITE_KEY} />}

        <p
          role="alert"
          className="text-sm font-semibold text-red-700 empty:hidden"
        >
          {error && t(`errors.${error}`)}
        </p>
        {disabled && (
          <p className="text-sm text-slate-600">{t("form.sampleOff")}</p>
        )}

        <button
          type="submit"
          disabled={sending || disabled}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 font-bold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {sending ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          ) : (
            <Send className="h-5 w-5" aria-hidden />
          )}
          {sending ? t("form.sending") : t("form.submit")}
        </button>
      </form>
    </section>
  );
}
