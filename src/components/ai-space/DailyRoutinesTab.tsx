import type { RoutineSlot } from "@/lib/types";

interface DailyRoutinesTabProps {
  routines: RoutineSlot[];
}

/** Displays justified Morning, Afternoon, and Evening low-emission routine guidance. */
export function DailyRoutinesTab({ routines }: DailyRoutinesTabProps) {
  return (
    <div className="space-y-3">
      {routines.map((slot) => (
        <article
          key={`${slot.period}-${slot.timeWindow}`}
          className="rounded-xl border border-stone-200 bg-white p-4 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-stone-900">
              {slot.period} •{" "}
              <span className="font-normal text-stone-600">{slot.timeWindow}</span>
            </span>
            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700 capitalize">
              {slot.priority}
            </span>
          </div>
          <p className="text-sm text-stone-900">{slot.recommendation}</p>
          <div className="grid gap-2 sm:grid-cols-2 text-xs text-stone-700 pt-1">
            <div className="rounded-lg bg-stone-50 p-2.5">
              <strong className="text-stone-900">Why this time:</strong> {slot.whyThisTime}
            </div>
            <div className="rounded-lg bg-stone-50 p-2.5">
              <strong className="text-stone-900">Emission impact:</strong> {slot.emissionSavedHint}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

