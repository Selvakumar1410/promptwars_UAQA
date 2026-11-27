"use client";

import { Clock, Database, RefreshCw, ShieldAlert, Sun, Wind } from "lucide-react";
import { getNaqiStyle } from "@/lib/severity-styles";
import type { AirQualitySnapshot } from "@/lib/types";

interface LiveAqiPanelProps {
  snapshot: AirQualitySnapshot | null;
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function LiveAqiPanel({
  snapshot,
  isLoading,
  error,
  onRefresh,
}: LiveAqiPanelProps) {
  if (error) {
    return (
      <section
        aria-live="polite"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-900"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold text-base">Live AQI Feed Error</h2>
            <p className="text-sm mt-1">{error}</p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-xl bg-rose-900 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-800"
          >
            Retry Live Fetch
          </button>
        </div>
      </section>
    );
  }

  if (!snapshot || isLoading) {
    return (
      <section
        aria-live="polite"
        aria-busy="true"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="animate-pulse space-y-4">
          <div className="h-5 w-48 rounded bg-slate-200" />
          <div className="h-24 w-full rounded-xl bg-slate-100" />
          <div className="grid grid-cols-3 gap-3">
            <div className="h-16 rounded-xl bg-slate-100" />
            <div className="h-16 rounded-xl bg-slate-100" />
            <div className="h-16 rounded-xl bg-slate-100" />
          </div>
        </div>
      </section>
    );
  }

  const style = getNaqiStyle(snapshot.naqi.category);
  const maxHourlyNaqi = Math.max(150, ...snapshot.hourly.map((h) => h.naqi));

  const pollutantCards = [
    { label: "PM2.5", value: snapshot.current.pm25, unit: "µg/m³", safeHint: "CPCB 24h: 60" },
    { label: "PM10", value: snapshot.current.pm10, unit: "µg/m³", safeHint: "CPCB 24h: 100" },
    { label: "NO₂", value: snapshot.current.no2, unit: "µg/m³", safeHint: "Traffic gas" },
    { label: "O₃", value: snapshot.current.o3, unit: "µg/m³", safeHint: "Ground ozone" },
    { label: "SO₂", value: snapshot.current.so2, unit: "µg/m³", safeHint: "Industrial/fuel" },
    {
      label: "CO",
      value:
        snapshot.current.coUgM3 !== null
          ? Number((snapshot.current.coUgM3 / 1000).toFixed(2))
          : null,
      unit: "mg/m³",
      safeHint: "Combustion",
    },
  ];

  return (
    <section
      aria-labelledby="live-aqi-heading"
      aria-live="polite"
      className={`rounded-2xl border ${style.borderClass} bg-white p-5 shadow-xs space-y-5`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
            <h2 id="live-aqi-heading" className="text-base font-semibold text-slate-900">
              Live Air Quality — {snapshot.locationLabel}, {snapshot.stateLabel}
            </h2>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Database className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Source:{" "}
              <a
                href={snapshot.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-slate-900"
              >
                {snapshot.sourceName}
              </a>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Updated: <strong>{snapshot.fetchedAtIst} IST</strong>
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh Live Data
        </button>
      </div>

      {/* Hero NAQI Banner */}
      <div className={`rounded-xl border ${style.borderClass} ${style.surfaceClass} p-4`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold tracking-tight text-slate-950">
              {snapshot.naqi.index}
            </span>
            <div>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badgeClass}`}
              >
                {snapshot.naqi.category} ({style.rangeLabel})
              </span>
              <p className="text-xs text-slate-700 mt-1">
                India CPCB NAQI • Dominant:{" "}
                <strong className="font-semibold">{snapshot.naqi.dominantPollutant}</strong>
              </p>
            </div>
          </div>

          <div className="text-xs text-slate-700 max-w-md">
            <p className="font-medium text-slate-900">{snapshot.naqi.healthStatement}</p>
            <p className="mt-1 text-slate-600">{snapshot.methodologyNote}</p>
          </div>
        </div>
      </div>

      {/* Key Pollutant Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {pollutantCards.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
          >
            <div className="text-xs font-medium text-slate-500">{item.label}</div>
            <div className="mt-1 text-lg font-bold text-slate-900">
              {item.value !== null ? item.value : "—"}
              <span className="ml-1 text-[11px] font-normal text-slate-500">
                {item.unit}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">{item.safeHint}</div>
          </div>
        ))}
      </div>

      {/* Cleanest vs Peak Smog Windows */}
      <div className="grid gap-3 sm:grid-cols-2">
        {snapshot.cleanestWindow && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
            <Sun className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                Cleanest 3-Hour Window (Next 24h)
              </div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">
                {snapshot.cleanestWindow.startLabel} – {snapshot.cleanestWindow.endLabel}
              </div>
              <div className="text-xs text-slate-700">
                Avg NAQI {snapshot.cleanestWindow.avgNaqi} • PM2.5{" "}
                {snapshot.cleanestWindow.avgPm25} µg/m³ (best for essential errands / brief airing)
              </div>
            </div>
          </div>
        )}

        {snapshot.peakSmogWindow && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/70 p-3.5">
            <ShieldAlert className="h-5 w-5 shrink-0 text-rose-700 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-rose-800">
                Peak Smog Risk Window (Next 24h)
              </div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">
                {snapshot.peakSmogWindow.startLabel} – {snapshot.peakSmogWindow.endLabel}
              </div>
              <div className="text-xs text-slate-700">
                Avg NAQI {snapshot.peakSmogWindow.avgNaqi} • PM2.5{" "}
                {snapshot.peakSmogWindow.avgPm25} µg/m³ (avoid outdoor exercise)
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 24-Hour Hourly Trend Strip */}
      {snapshot.hourly.length > 0 && (
        <div>
          <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
            <span className="font-semibold text-slate-800 flex items-center gap-1.5">
              <Wind className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              Next 24-Hour CPCB NAQI Forecast (IST)
            </span>
            <span>Hover or focus bars for hourly PM2.5</span>
          </div>
          <div
            className="grid grid-cols-12 sm:grid-cols-24 gap-1 items-end h-24 rounded-xl border border-slate-200 bg-slate-50 px-2.5 pt-3 pb-2"
            role="img"
            aria-label={`24-hour NAQI forecast ranging from ${Math.min(...snapshot.hourly.map((h) => h.naqi))} to ${Math.max(...snapshot.hourly.map((h) => h.naqi))}`}
          >
            {snapshot.hourly.slice(0, 24).map((point) => {
              const barStyle = getNaqiStyle(point.category);
              const heightPct = Math.max(12, Math.round((point.naqi / maxHourlyNaqi) * 100));
              return (
                <div
                  key={point.timeIso}
                  title={`${point.timeIstLabel}: NAQI ${point.naqi} (${point.category}), PM2.5 ${point.pm25} µg/m³`}
                  className="flex flex-col items-center justify-end h-full group"
                >
                  <div
                    className={`w-full rounded-t ${barStyle.barClass} transition-all group-hover:opacity-80`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-slate-500 px-1">
            <span>{snapshot.hourly[0]?.timeIstLabel}</span>
            <span>{snapshot.hourly[Math.floor(snapshot.hourly.length / 2)]?.timeIstLabel}</span>
            <span>{snapshot.hourly[snapshot.hourly.length - 1]?.timeIstLabel}</span>
          </div>
        </div>
      )}
    </section>
  );
}

