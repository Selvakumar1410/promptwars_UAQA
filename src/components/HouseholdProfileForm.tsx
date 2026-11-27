"use client";

import { Baby, Briefcase, HeartPulse, Home, Loader2, Sparkles, UserCheck } from "lucide-react";
import type {
  CommuteMode,
  CookingFuel,
  HouseholdPersona,
  HouseholdProfile,
} from "@/lib/types";

interface HouseholdProfileFormProps {
  profile: HouseholdProfile;
  onChange: (next: HouseholdProfile) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  canGenerate: boolean;
}

const PERSONA_OPTIONS: Array<{
  id: HouseholdPersona;
  label: string;
  hint: string;
  icon: typeof Home;
}> = [
  { id: "family_kids", label: "Family & Kids", hint: "School & play safety", icon: Baby },
  { id: "commuter", label: "Working Commuter", hint: "Peak traffic exposure", icon: Briefcase },
  { id: "senior_care", label: "Senior / Asthma Care", hint: "Low-threshold alert", icon: HeartPulse },
  { id: "student_active", label: "Student / Active", hint: "Sports & transit", icon: UserCheck },
];

export function HouseholdProfileForm({
  profile,
  onChange,
  onGenerate,
  isGenerating,
  canGenerate,
}: HouseholdProfileFormProps) {
  function updateField<K extends keyof HouseholdProfile>(key: K, value: HouseholdProfile[K]) {
    onChange({ ...profile, [key]: value });
  }

  return (
    <section
      aria-labelledby="profile-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
    >
      <div>
        <h2 id="profile-heading" className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <Home className="h-4 w-4 text-sky-600" aria-hidden="true" />
          Household &amp; Lifestyle Context
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Tailors recommendations to your commute, family vulnerability, and home setup.
        </p>
      </div>

      <fieldset>
        <legend className="text-xs font-semibold text-slate-700 mb-2">Primary Household Focus</legend>
        <div className="grid grid-cols-2 gap-2">
          {PERSONA_OPTIONS.map((option) => {
            const Icon = option.icon;
            const selected = profile.persona === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                onClick={() => updateField("persona", option.id)}
                className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  selected
                    ? "border-sky-600 bg-sky-50 text-sky-950"
                    : "border-slate-200 bg-slate-50/60 text-slate-800 hover:bg-slate-100"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 mt-0.5 ${selected ? "text-sky-700" : "text-slate-500"}`}
                  aria-hidden="true"
                />
                <div>
                  <div className="text-xs font-semibold">{option.label}</div>
                  <div className="text-[11px] text-slate-600">{option.hint}</div>
                </div>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="commute-mode" className="block text-xs font-semibold text-slate-700 mb-1">
            Daily Commute Mode
          </label>
          <select
            id="commute-mode"
            value={profile.commuteMode}
            onChange={(e) => updateField("commuteMode", e.target.value as CommuteMode)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
          >
            <option value="car_solo">Solo Car</option>
            <option value="two_wheeler">Two-Wheeler / Scooter</option>
            <option value="public_transit">Metro / Bus / E-Rickshaw</option>
            <option value="walk_cycle">Walking / Cycling</option>
            <option value="work_from_home">Work / Study from Home</option>
          </select>
        </div>

        <div>
          <label htmlFor="commute-distance" className="block text-xs font-semibold text-slate-700 mb-1">
            One-Way Commute (km)
          </label>
          <input
            id="commute-distance"
            type="number"
            min={0}
            max={200}
            value={profile.commuteDistanceKm}
            onChange={(e) =>
              updateField("commuteDistanceKm", Math.max(0, Math.min(200, Number(e.target.value) || 0)))
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
          />
        </div>

        <div>
          <label htmlFor="household-size" className="block text-xs font-semibold text-slate-700 mb-1">
            Household Members
          </label>
          <input
            id="household-size"
            type="number"
            min={1}
            max={20}
            value={profile.householdSize}
            onChange={(e) =>
              updateField("householdSize", Math.max(1, Math.min(20, Number(e.target.value) || 1)))
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
          />
        </div>

        <div>
          <label htmlFor="cooking-fuel" className="block text-xs font-semibold text-slate-700 mb-1">
            Primary Cooking Fuel
          </label>
          <select
            id="cooking-fuel"
            value={profile.cookingFuel}
            onChange={(e) => updateField("cookingFuel", e.target.value as CookingFuel)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
          >
            <option value="lpg_png">LPG / Piped Natural Gas</option>
            <option value="electric_induction">Electric / Induction</option>
            <option value="solid_biomass">Solid Fuel / Biomass</option>
          </select>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <label className="flex items-center gap-2.5 text-xs font-medium text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={profile.hasYoungChildren}
            onChange={(e) => updateField("hasYoungChildren", e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-600"
          />
          Young children (under 12) at home
        </label>
        <label className="flex items-center gap-2.5 text-xs font-medium text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={profile.hasSeniorsOrAsthma}
            onChange={(e) => updateField("hasSeniorsOrAsthma", e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-600"
          />
          Senior citizens or asthma / respiratory sensitivity
        </label>
        <label className="flex items-center gap-2.5 text-xs font-medium text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={profile.hasAirPurifier}
            onChange={(e) => updateField("hasAirPurifier", e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-600"
          />
          HEPA air purifier available indoors
        </label>
      </div>

      <div>
        <label htmlFor="household-notes" className="block text-xs font-semibold text-slate-700 mb-1">
          Routine Notes (optional)
        </label>
        <textarea
          id="household-notes"
          rows={2}
          maxLength={400}
          value={profile.notes ?? ""}
          onChange={(e) => updateField("notes", e.target.value)}
          placeholder="e.g., School bus at 7:30 AM, evening walk at 6 PM, ground-floor flat..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
        />
      </div>

      <button
        type="button"
        onClick={onGenerate}
        disabled={!canGenerate || isGenerating}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:opacity-50"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Generating Personalized Plan...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-sky-300" aria-hidden="true" />
            Generate Personalized Action Plan
          </>
        )}
      </button>
    </section>
  );
}

