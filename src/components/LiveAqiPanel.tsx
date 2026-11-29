"use client";

import { Clock, Compass, RefreshCw, ShieldAlert, Sun } from "lucide-react";
import { HourlyOutlookChart } from "@/components/HourlyOutlookChart";
import { LocationSelector } from "@/components/LocationSelector";
import { PollutantGrid } from "@/components/PollutantGrid";
import { EVALUATOR_PRESETS } from "@/lib/cities";
import { getNaqiStyle } from "@/lib/severity-styles";
import type { AirQualitySnapshot, EvaluatorPreset, IndianCity } from "@/lib/types";

interface LiveAqiPanelProps {
  selectedCity: IndianCity;
  onSelectCity: (city: IndianCity) => void;
  activePresetId: string | null;
  onSelectPreset: (preset: EvaluatorPreset) => void;
  snapshot: AirQualitySnapshot | null;
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  onOpenAiSpace: () => void;
  hasPlanReady: boolean;
}

/** Main homepage view combining location picker, quick presets, live NAQI card, and 24-hour forecast. */
export function LiveAqiPanel({
  selectedCity,
  onSelectCity,
  activePresetId,
  onSelectPreset,
  snapshot,
  isLoading,
  error,
  onRefresh,
  onOpenAiSpace,
  hasPlanReady,
}: LiveAqiPanelProps) {
  const style = snapshot ? getNaqiStyle(snapshot.naqi.category) : null;

  return (
    <section
      aria-labelledby="live-aqi-heading"
      className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-7 shadow-xs space-y-6"
    >
      <LocationSelector
        selectedCity={selectedCity}
        onSelectCity={onSelectCity}
        isLoadingAqi={isLoading}
      />

      <div className="border-t border-stone-100 pt-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Quick lifestyle presets">
          <span className="text-xs font-medium text-stone-600 mr-1">Quick select:</span>
          {EVALUATOR_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectPreset(preset)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 ${
                  active
                    ? "bg-stone-900 text-white"
                    : "border border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100"
                }`}
              >
                {preset.title}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-stone-200 bg-stone-50 p-5 text-stone-900 flex items-center justify-between gap-4"
        >
          <div>
            <h2 id="live-aqi-heading" className="text-sm font-semibold">
              Unable to load live readings
            </h2>
            <p className="text-xs text-stone-600 mt-1">{error}</p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-lg bg-stone-900 px-3 py-2 text-xs font-medium text-white hover:bg-stone-800"
          >
            Retry
          </button>
        </div>
      )}

      {!error && (!snapshot || isLoading) && (
        <div aria-live="polite" aria-busy="true" className="animate-pulse space-y-4">
          <div className="h-28 rounded-xl bg-stone-100" />
          <div className="grid grid-cols-3 gap-3">
            <div className="h-16 rounded-xl bg-stone-100" />
            <div className="h-16 rounded-xl bg-stone-100" />
            <div className="h-16 rounded-xl bg-stone-100" />
          </div>
        </div>
      )}

      {!error && snapshot && !isLoading && style && (
        <div aria-live="polite" className="space-y-5">
          <div className={`rounded-xl border border-stone-200 ${style.surfaceClass} p-5`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <h2 id="live-aqi-heading" className="text-xs font-medium text-stone-700">
                  Air Quality Index (CPCB NAQI)
                </h2>
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl font-semibold tracking-tight text-stone-950">
                    {snapshot.naqi.index}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.badgeClass}`}
                  >
                    {snapshot.naqi.category}
                  </span>
                </div>
                <p className="text-xs text-stone-700">
                  Primary pollutant:{" "}
                  <span className="font-semibold text-stone-900">
                    {snapshot.naqi.dominantPollutant}
                  </span>
                </p>
              </div>

              <div className="flex flex-col items-start sm:items-end justify-between gap-3 max-w-sm">
                <p className="text-sm leading-relaxed text-stone-800 sm:text-right">
                  {snapshot.naqi.healthStatement}
                </p>

                <button
                  type="button"
                  onClick={onOpenAiSpace}
                  className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
                >
                  <Compass className="h-3.5 w-3.5 text-stone-200" aria-hidden="true" />
                  {hasPlanReady ? "AI Space" : "Open AI Space"}
                </button>
              </div>
            </div>
          </div>

          <PollutantGrid readings={snapshot.current} />

          <div className="grid gap-3 sm:grid-cols-2">
            {snapshot.cleanestWindow && (
              <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50/60 p-3.5">
                <Sun className="h-4 w-4 shrink-0 text-stone-700 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-xs font-medium text-stone-600">
                    Cleanest window (next 24h)
                  </div>
                  <div className="text-sm font-semibold text-stone-900 mt-0.5">
                    {snapshot.cleanestWindow.startLabel} – {snapshot.cleanestWindow.endLabel}
                  </div>
                  <div className="text-xs text-stone-600 mt-0.5">
                    Avg AQI {snapshot.cleanestWindow.avgNaqi} • PM2.5{" "}
                    {snapshot.cleanestWindow.avgPm25} µg/m³
                  </div>
                </div>
              </div>
            )}

            {snapshot.peakSmogWindow && (
              <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50/60 p-3.5">
                <ShieldAlert
                  className="h-4 w-4 shrink-0 text-stone-700 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <div className="text-xs font-medium text-stone-600">
                    Peak smog window (next 24h)
                  </div>
                  <div className="text-sm font-semibold text-stone-900 mt-0.5">
                    {snapshot.peakSmogWindow.startLabel} – {snapshot.peakSmogWindow.endLabel}
                  </div>
                  <div className="text-xs text-stone-600 mt-0.5">
                    Avg AQI {snapshot.peakSmogWindow.avgNaqi} • PM2.5{" "}
                    {snapshot.peakSmogWindow.avgPm25} µg/m³
                  </div>
                </div>
              </div>
            )}
          </div>

          <HourlyOutlookChart hourly={snapshot.hourly} />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-xs text-stone-600">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Updated {snapshot.fetchedAtIst} IST
              </span>
              <span>
                Source:{" "}
                <a
                  href={snapshot.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-stone-900"
                >
                  Open-Meteo
                </a>
              </span>
            </div>

            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1 text-stone-700 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 rounded"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Refresh
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
