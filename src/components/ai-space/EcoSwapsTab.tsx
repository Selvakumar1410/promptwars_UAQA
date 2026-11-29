import { ArrowRight } from "lucide-react";
import type { SustainableAlternative } from "@/lib/types";

interface EcoSwapsTabProps {
  alternatives: SustainableAlternative[];
}

/** Displays sustainable routine alternatives and their quantified emission and exposure impact. */
export function EcoSwapsTab({ alternatives }: EcoSwapsTabProps) {
  const totalCo2PerWeek = alternatives.reduce(
    (sum, item) => sum + item.estimatedCo2SavedKgPerWeek,
    0
  );

  return (
    <div className="space-y-3">
      {alternatives.length > 0 && (
        <div className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-stone-700 flex flex-wrap items-center justify-between gap-2">
          <span>Combined weekly carbon savings across these swaps</span>
          <strong className="text-sm font-semibold text-stone-900">
            ~{totalCo2PerWeek} kg CO₂ / week
          </strong>
        </div>
      )}

      {alternatives.map((alt) => (
        <article
          key={alt.suggestedAlternative}
          className="rounded-xl border border-stone-200 bg-white p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md bg-stone-100 px-2.5 py-1 text-stone-700 line-through">
              {alt.currentHabit}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-stone-600" aria-hidden="true" />
            <span className="rounded-md bg-stone-900 px-2.5 py-1 font-medium text-white">
              {alt.suggestedAlternative}
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 text-xs text-stone-700">
            <div className="rounded-lg bg-stone-50 p-2.5">
              <strong className="text-stone-900">Why recommended:</strong> {alt.whyRecommended}
            </div>
            <div className="rounded-lg bg-stone-50 p-2.5">
              <strong className="text-stone-900">Direct impact:</strong> {alt.directImpact}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-medium text-stone-800">
            <span className="rounded-full bg-stone-100 px-3 py-1">
              ~{alt.estimatedCo2SavedKgPerWeek} kg CO₂ saved / week
            </span>
            <span className="rounded-full bg-stone-100 px-3 py-1">
              ~{alt.exposureReductionPercent}% lower PM2.5 exposure
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}

