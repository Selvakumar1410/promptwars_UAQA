"use client";

import { useState } from "react";
import { Wind } from "lucide-react";
import { getNaqiStyle } from "@/lib/severity-styles";
import type { HourlyForecastPoint } from "@/lib/types";

interface HourlyOutlookChartProps {
  hourly: HourlyForecastPoint[];
}

/** Interactive 24-hour NAQI bar chart with accessible hover, click, and keyboard focus readout. */
export function HourlyOutlookChart({ hourly }: HourlyOutlookChartProps) {
  const [selectedHourIndex, setSelectedHourIndex] = useState<number | null>(null);

  if (hourly.length === 0) {
    return null;
  }

  const maxHourlyNaqi = Math.max(150, ...hourly.map((h) => h.naqi));
  const safeIndex =
    selectedHourIndex !== null && selectedHourIndex < hourly.length ? selectedHourIndex : 0;
  const activeHour = hourly[safeIndex];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-stone-700 flex items-center gap-1.5">
          <Wind className="h-3.5 w-3.5 text-stone-600" aria-hidden="true" />
          24-Hour Outlook
        </span>
        {activeHour && (
          <span
            aria-live="polite"
            className="rounded-md bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-800"
          >
            {activeHour.timeIstLabel} • AQI {activeHour.naqi} ({activeHour.category}) • PM2.5{" "}
            {activeHour.pm25} µg/m³
          </span>
        )}
      </div>

      <div
        className="grid grid-cols-12 sm:grid-cols-24 gap-1 items-end h-20 rounded-xl border border-stone-200 bg-stone-50/70 px-2.5 pt-3 pb-2"
        role="group"
        aria-label="Hourly air quality forecast bars"
      >
        {hourly.slice(0, 24).map((point, index) => {
          const barStyle = getNaqiStyle(point.category);
          const heightPct = Math.max(14, Math.round((point.naqi / maxHourlyNaqi) * 100));
          const isSelected = safeIndex === index && selectedHourIndex !== null;

          return (
            <button
              key={point.timeIso}
              type="button"
              onMouseEnter={() => setSelectedHourIndex(index)}
              onFocus={() => setSelectedHourIndex(index)}
              onClick={() => setSelectedHourIndex(index)}
              aria-pressed={isSelected}
              aria-label={`${point.timeIstLabel}: AQI ${point.naqi}, ${point.category}, PM2.5 ${point.pm25} µg/m³`}
              className="flex flex-col items-center justify-end h-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 rounded-xs"
            >
              <div
                className={`w-full rounded-t transition-opacity ${barStyle.barClass} ${
                  isSelected
                    ? "opacity-100 ring-1 ring-stone-900"
                    : "opacity-80 hover:opacity-100"
                }`}
                style={{ height: `${heightPct}%` }}
              />
            </button>
          );
        })}
      </div>

      <div className="flex justify-between text-[11px] text-stone-600 px-1">
        <span>{hourly[0]?.timeIstLabel}</span>
        <span>{hourly[Math.floor(hourly.length / 2)]?.timeIstLabel}</span>
        <span>{hourly[hourly.length - 1]?.timeIstLabel}</span>
      </div>
    </div>
  );
}

