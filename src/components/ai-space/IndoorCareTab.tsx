import { CheckCircle2, ShieldCheck } from "lucide-react";
import type { IndoorHack } from "@/lib/types";

interface IndoorCareTabProps {
  indoorGuidance: IndoorHack[];
  maskAndHealthGuidance: string[];
}

/** Displays indoor air quality interventions along with mask and health safeguards. */
export function IndoorCareTab({
  indoorGuidance,
  maskAndHealthGuidance,
}: IndoorCareTabProps) {
  return (
    <div className="space-y-3">
      {indoorGuidance.map((hack) => (
        <article
          key={hack.title}
          className="rounded-xl border border-stone-200 bg-white p-4 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-stone-900">{hack.title}</h3>
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-700">
              {hack.costLevel}
            </span>
          </div>
          <p className="text-sm text-stone-800">{hack.action}</p>
          <p className="rounded-lg bg-stone-50 p-2.5 text-xs text-stone-700">
            <strong className="text-stone-900">Why it helps:</strong> {hack.reason}
          </p>
        </article>
      ))}

      {maskAndHealthGuidance.length > 0 && (
        <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 space-y-2">
          <h3 className="text-xs font-semibold text-stone-900 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-stone-700" aria-hidden="true" />
            Mask &amp; Health Precautions
          </h3>
          <ul className="space-y-1.5 text-xs text-stone-800">
            {maskAndHealthGuidance.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-stone-600 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

