import type { NaqiCategory } from "./types";

export interface CategoryStyle {
  badgeClass: string;
  barClass: string;
  borderClass: string;
  surfaceClass: string;
  textClass: string;
  rangeLabel: string;
}

const CATEGORY_STYLES: Record<NaqiCategory, CategoryStyle> = {
  Good: {
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
    barClass: "bg-emerald-500",
    borderClass: "border-emerald-200",
    surfaceClass: "bg-emerald-50/80",
    textClass: "text-emerald-800",
    rangeLabel: "0–50",
  },
  Satisfactory: {
    badgeClass: "bg-teal-100 text-teal-900 border-teal-300",
    barClass: "bg-teal-500",
    borderClass: "border-teal-200",
    surfaceClass: "bg-teal-50/80",
    textClass: "text-teal-800",
    rangeLabel: "51–100",
  },
  Moderate: {
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    barClass: "bg-amber-500",
    borderClass: "border-amber-200",
    surfaceClass: "bg-amber-50/80",
    textClass: "text-amber-900",
    rangeLabel: "101–200",
  },
  Poor: {
    badgeClass: "bg-orange-100 text-orange-900 border-orange-300",
    barClass: "bg-orange-500",
    borderClass: "border-orange-200",
    surfaceClass: "bg-orange-50/80",
    textClass: "text-orange-900",
    rangeLabel: "201–300",
  },
  "Very Poor": {
    badgeClass: "bg-rose-100 text-rose-900 border-rose-300",
    barClass: "bg-rose-600",
    borderClass: "border-rose-200",
    surfaceClass: "bg-rose-50/80",
    textClass: "text-rose-900",
    rangeLabel: "301–400",
  },
  Severe: {
    badgeClass: "bg-red-200 text-red-950 border-red-400",
    barClass: "bg-red-700",
    borderClass: "border-red-300",
    surfaceClass: "bg-red-50",
    textClass: "text-red-950",
    rangeLabel: "401–500",
  },
};

export function getNaqiStyle(category: NaqiCategory): CategoryStyle {
  return CATEGORY_STYLES[category];
}

