"use client";

import { useCallback, useEffect, useState } from "react";
import { Wind, Zap } from "lucide-react";
import { ActionPlanView } from "@/components/ActionPlanView";
import { HouseholdProfileForm } from "@/components/HouseholdProfileForm";
import { LiveAqiPanel } from "@/components/LiveAqiPanel";
import { LocationSelector } from "@/components/LocationSelector";
import { UrbanAirChat } from "@/components/UrbanAirChat";
import { EVALUATOR_PRESETS } from "@/lib/cities";
import type {
  AirQualitySnapshot,
  AssistantPlanResponse,
  EvaluatorPreset,
  HouseholdProfile,
  IndianCity,
} from "@/lib/types";

const INITIAL_PRESET = EVALUATOR_PRESETS[0];

export default function HomePage() {
  const [selectedCity, setSelectedCity] = useState<IndianCity>(INITIAL_PRESET.city);
  const [profile, setProfile] = useState<HouseholdProfile>(INITIAL_PRESET.profile);
  const [activePresetId, setActivePresetId] = useState<string | null>(INITIAL_PRESET.id);

  const [snapshot, setSnapshot] = useState<AirQualitySnapshot | null>(null);
  const [isLoadingAqi, setIsLoadingAqi] = useState<boolean>(true);
  const [aqiError, setAqiError] = useState<string | null>(null);

  const [plan, setPlan] = useState<AssistantPlanResponse | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState<boolean>(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const loadAqiForCity = useCallback(async (city: IndianCity): Promise<AirQualitySnapshot | null> => {
    setIsLoadingAqi(true);
    setAqiError(null);
    try {
      const url = new URL("/api/aqi", window.location.origin);
      url.searchParams.set("lat", String(city.latitude));
      url.searchParams.set("lon", String(city.longitude));
      url.searchParams.set("city", city.name);
      url.searchParams.set("state", city.state);

      const res = await fetch(url.toString());
      const data = (await res.json()) as { snapshot?: AirQualitySnapshot; error?: string };
      if (!res.ok || !data.snapshot) {
        throw new Error(data.error ?? "Unable to fetch live air quality data");
      }
      setSnapshot(data.snapshot);
      return data.snapshot;
    } catch (err) {
      setAqiError(err instanceof Error ? err.message : "Failed to load live AQI");
      return null;
    } finally {
      setIsLoadingAqi(false);
    }
  }, []);

  const generatePlan = useCallback(
    async (airQuality: AirQualitySnapshot, household: HouseholdProfile) => {
      setIsGeneratingPlan(true);
      setPlanError(null);
      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ airQuality, profile: household }),
        });
        const data = (await res.json()) as { plan?: AssistantPlanResponse; error?: string };
        if (!res.ok || !data.plan) {
          throw new Error(data.error ?? "Failed to generate personalized plan");
        }
        setPlan(data.plan);
      } catch (err) {
        setPlanError(err instanceof Error ? err.message : "Failed to generate plan");
      } finally {
        setIsGeneratingPlan(false);
      }
    },
    []
  );

  // Initial live fetch on mount so the app immediately loads real data for New Delhi
  useEffect(() => {
    let active = true;
    async function init() {
      const initialSnapshot = await loadAqiForCity(INITIAL_PRESET.city);
      if (active && initialSnapshot) {
        await generatePlan(initialSnapshot, INITIAL_PRESET.profile);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [generatePlan, loadAqiForCity]);

  async function handleSelectCity(city: IndianCity) {
    setSelectedCity(city);
    setActivePresetId(null);
    const freshSnapshot = await loadAqiForCity(city);
    if (freshSnapshot) {
      await generatePlan(freshSnapshot, profile);
    }
  }

  async function handleSelectPreset(preset: EvaluatorPreset) {
    setSelectedCity(preset.city);
    setProfile(preset.profile);
    setActivePresetId(preset.id);
    const freshSnapshot = await loadAqiForCity(preset.city);
    if (freshSnapshot) {
      await generatePlan(freshSnapshot, preset.profile);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <Wind className="h-5 w-5 text-sky-300" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-950">
                  VayuMitra — Urban Air Quality Assistant
                </h1>
                <p className="text-xs text-slate-600">
                  Live India CPCB NAQI + GenAI routines, indoor air hacks &amp; sustainable swaps
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900">
              <Zap className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              Live Open-Meteo Data • Gemini Powered
            </div>
          </div>

          {/* One-Click Sample Scenarios for Families & Evaluators */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
              Quick Sample Profiles (1-Click City + Household Test Scenarios)
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {EVALUATOR_PRESETS.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => void handleSelectPreset(preset)}
                    className={`rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    <div className="text-xs font-semibold">{preset.title}</div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        active ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {preset.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Left Column: Location & Household Context */}
          <div className="space-y-6 lg:col-span-5">
            <LocationSelector
              selectedCity={selectedCity}
              onSelectCity={(city) => void handleSelectCity(city)}
              isLoadingAqi={isLoadingAqi}
            />

            <HouseholdProfileForm
              profile={profile}
              onChange={(next) => {
                setProfile(next);
                setActivePresetId(null);
              }}
              onGenerate={() => snapshot && void generatePlan(snapshot, profile)}
              isGenerating={isGeneratingPlan}
              canGenerate={Boolean(snapshot) && !isLoadingAqi}
            />
          </div>

          {/* Right Column: Live Telemetry, AI Plan & Follow-Up Copilot */}
          <div className="space-y-6 lg:col-span-7">
            <LiveAqiPanel
              snapshot={snapshot}
              isLoading={isLoadingAqi}
              error={aqiError}
              onRefresh={() => void loadAqiForCity(selectedCity)}
            />

            <ActionPlanView
              plan={plan}
              isGenerating={isGeneratingPlan}
              error={planError}
            />

            <UrbanAirChat airQuality={snapshot} profile={profile} />
          </div>
        </div>
      </main>
    </div>
  );
}

