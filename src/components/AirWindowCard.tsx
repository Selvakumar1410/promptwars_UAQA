import type { LucideIcon } from "lucide-react";
import type { AirWindow } from "@/lib/types";

interface AirWindowCardProps {
  title: string;
  window: AirWindow;
  icon: LucideIcon;
}

/** Shared summary card for displaying a 3-hour air quality forecast window. */
export function AirWindowCard({ title, window, icon: Icon }: AirWindowCardProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50/60 p-3.5">
      <Icon className="h-4 w-4 shrink-0 text-stone-700 mt-0.5" aria-hidden="true" />
      <div>
        <div className="text-xs font-medium text-stone-600">{title}</div>
        <div className="text-sm font-semibold text-stone-900 mt-0.5">
          {window.startLabel} – {window.endLabel}
        </div>
        <div className="text-xs text-stone-600 mt-0.5">
          Avg AQI {window.avgNaqi} • PM2.5 {window.avgPm25} µg/m³
        </div>
      </div>
    </div>
  );
}

