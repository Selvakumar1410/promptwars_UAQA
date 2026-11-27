"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Home,
  Leaf,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { AssistantPlanResponse } from "@/lib/types";

interface ActionPlanViewProps {
  plan: AssistantPlanResponse | null;
  isGenerating: boolean;
  error: string | null;
}

type PlanTab = "routines" | "indoor" | "alternatives";

export function ActionPlanView({ plan, isGenerating, error }: ActionPlanViewProps) {
  const [activeTab, setActiveTab] = useState<PlanTab>("routines");

  if (error) {
    return (
      <section
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
      >
        {error}
      </section>
    );
  }

  if (isGenerating) {
    return (
      <section
        aria-live="polite"
        aria-busy="true"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Sparkles className="h-4 w-4 animate-pulse text-sky-600" aria-hidden="true" />
          Analyzing live CPCB NAQI + hourly smog curve for your household...
        </div>
        <div className="animate-pulse space-y-3">
          <div className="h-20 rounded-xl bg-slate-100" />
          <div className="h-32 rounded-xl bg-slate-100" />
          <div className="h-32 rounded-xl bg-slate-100" />
        </div>
      </section>
    );
  }

  if (!plan) {
    return (
      <section className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-8 text-center">
        <Sparkles className="mx-auto h-7 w-7 text-sky-600" aria-hidden="true" />
        <h2 className="mt-2 text-base font-semibold text-slate-900">
          Ready to Build Your Household Smog Plan
        </h2>
        <p className="mt-1 text-sm text-slate-600 max-w-lg mx-auto">
          Pick an Indian city or preset scenario, adjust your household context, and generate
          justified morning-to-evening routines, indoor air hacks, and low-emission swaps.
        </p>
      </section>
    );
  }

  const urgencyBadge: Record<AssistantPlanResponse["urgencyLevel"], string> = {
    low: "bg-emerald-100 text-emerald-900 border-emerald-300",
    moderate: "bg-amber-100 text-amber-900 border-amber-300",
    high: "bg-orange-100 text-orange-900 border-orange-300",
    critical: "bg-red-100 text-red-950 border-red-300",
  };

  return (
    <section
      aria-labelledby="plan-heading"
      aria-live="polite"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5"
    >
      {/* Header & Grounding Metadata */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="plan-heading" className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-600" aria-hidden="true" />
            Personalized Action Plan
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${urgencyBadge[plan.urgencyLevel]}`}
            >
              {plan.urgencyLevel} Alert
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {plan.generatedBy === "gemini" ? `Gemini (${plan.modelUsed})` : "Grounded Fallback Engine"}
            </span>
          </div>
        </div>

        {plan.fallbackReason && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{plan.fallbackReason}</span>
          </div>
        )}

        <p className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm leading-relaxed text-slate-800">
          {plan.summary}
        </p>
        <p className="text-[11px] text-slate-500">Grounded on: {plan.dataCitation}</p>
      </div>

      {/* Accessible Section Tabs */}
      <div role="tablist" aria-label="Action plan modules" className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "routines"}
          onClick={() => setActiveTab("routines")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
            activeTab === "routines"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
          Daily Routines ({plan.dailyRoutines.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "indoor"}
          onClick={() => setActiveTab("indoor")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
            activeTab === "indoor"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <Home className="h-3.5 w-3.5" aria-hidden="true" />
          Indoor Air Hacks ({plan.indoorGuidance.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "alternatives"}
          onClick={() => setActiveTab("alternatives")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
            activeTab === "alternatives"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
          Sustainable Swaps &amp; Impact ({plan.sustainableAlternatives.length})
        </button>
      </div>

      {/* Tab Panel: Daily Routines */}
      {activeTab === "routines" && (
        <div role="tabpanel" className="space-y-3">
          {plan.dailyRoutines.map((slot) => (
            <article
              key={`${slot.period}-${slot.timeWindow}`}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                    {slot.period}
                  </span>
                  <span className="text-xs font-medium text-slate-600">{slot.timeWindow}</span>
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-sky-700">
                  {slot.priority} priority
                </span>
              </div>

              <p className="text-sm font-medium text-slate-900">{slot.recommendation}</p>

              <div className="grid gap-2 sm:grid-cols-2 pt-1 text-xs">
                <div className="rounded-lg bg-white border border-slate-200 p-2.5 text-slate-700">
                  <strong className="text-slate-900">Why this timing:</strong> {slot.whyThisTime}
                </div>
                <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-2.5 text-emerald-950">
                  <strong>Low-emission bonus:</strong> {slot.emissionSavedHint}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Tab Panel: Indoor Air Quality */}
      {activeTab === "indoor" && (
        <div role="tabpanel" className="space-y-3">
          {plan.indoorGuidance.map((hack) => (
            <article
              key={hack.title}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">{hack.title}</h3>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-sky-900">
                    {hack.costLevel}
                  </span>
                  <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-800 uppercase">
                    {hack.priority}
                  </span>
                </div>
              </div>
              <p className="text-sm text-slate-800">{hack.action}</p>
              <p className="text-xs text-slate-600 bg-white rounded-lg border border-slate-200 p-2.5">
                <strong className="text-slate-800">Why it works:</strong> {hack.reason}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Tab Panel: Sustainable Alternatives & Direct Impact */}
      {activeTab === "alternatives" && (
        <div role="tabpanel" className="space-y-3">
          {plan.sustainableAlternatives.map((alt) => (
            <article
              key={alt.suggestedAlternative}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 line-through">
                  {alt.currentHabit}
                </span>
                <ArrowRight className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-950">
                  {alt.suggestedAlternative}
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 text-xs">
                <div className="rounded-lg bg-white border border-slate-200 p-2.5 text-slate-700">
                  <strong className="text-slate-900">Why recommended:</strong> {alt.whyRecommended}
                </div>
                <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-2.5 text-emerald-950">
                  <strong>Direct impact:</strong> {alt.directImpact}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-emerald-900">
                  <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                  ~{alt.estimatedCo2SavedKgPerWeek} kg CO₂ saved / week
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-sky-900">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  ~{alt.exposureReductionPercent}% personal PM2.5 exposure drop
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Mask & Health Precautions Footer */}
      {plan.maskAndHealthGuidance.length > 0 && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-sky-900 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Mask &amp; Respiratory Safeguards
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-800">
            {plan.maskAndHealthGuidance.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sky-700 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

