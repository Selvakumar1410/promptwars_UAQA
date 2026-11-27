"use client";

import { useCallback, useEffect, useState } from "react";
import { Compass, SlidersHorizontal } from "lucide-react";
import { AiSpaceModal } from "@/components/AiSpaceModal";
import { BrandLogo } from "@/components/BrandLogo";
import { HouseholdDrawer } from "@/components/HouseholdDrawer";
import { LiveAqiPanel } from "@/components/LiveAqiPanel";
import { EVALUATOR_PRESETS } from "@/lib/cities";
import type {
  AirQualitySnapshot,
  AssistantPlanResponse,
  EvaluatorPreset,
  HouseholdPersona,
  HouseholdProfile,
  IndianCity,
} from "@/lib/types";

const INITIAL_PRESET = EVALUATOR_PRESETS[0];

const PERSONA_LABELS: Record<HouseholdPersona, string> = {
  family_kids: "Family & Kids",
  commuter: "Commuter",
  senior_care: "Senior Care",
  student_active: "Student",
};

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

  const [isHouseholdOpen, setIsHouseholdOpen] = useState(false);
  const [isAiSpaceOpen, setIsAiSpaceOpen] = useState(false);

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
    <div className="min-h-screen flex flex-col bg-[#F7F7F5]">
      {/* Minimalist Consumer App Navigation Bar */}
      <header className="border-b border-stone-200/80 bg-white/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="h-8 w-8" />
            <span className="text-lg font-semibold tracking-tight text-stone-900">Aire</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsHouseholdOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-800"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-stone-500" aria-hidden="true" />
              <span>{PERSONA_LABELS[profile.persona]}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAiSpaceOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              <Compass className="h-3.5 w-3.5 text-stone-300" aria-hidden="true" />
              AI Space
            </button>
          </div>
        </div>
      </header>

      {/* Main Homepage Centerpiece */}
      <main id="main-content" className="flex-1 mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <LiveAqiPanel
          selectedCity={selectedCity}
          onSelectCity={(city) => void handleSelectCity(city)}
          activePresetId={activePresetId}
          onSelectPreset={(preset) => void handleSelectPreset(preset)}
          snapshot={snapshot}
          isLoading={isLoadingAqi}
          error={aqiError}
          onRefresh={() => void loadAqiForCity(selectedCity)}
          onOpenAiSpace={() => setIsAiSpaceOpen(true)}
          hasPlanReady={Boolean(plan)}
        />
      </main>

      {/* Subtle Lower Footer */}
      <footer className="mx-auto w-full max-w-4xl px-4 pb-6 sm:px-6 text-center">
        <p className="text-xs text-stone-500">
          Aire — Urban Air Quality Assistant for Indian households
        </p>
      </footer>

      {/* Slide-over Household & Lifestyle Menu */}
      <HouseholdDrawer
        isOpen={isHouseholdOpen}
        onClose={() => setIsHouseholdOpen(false)}
        profile={profile}
        onChange={(next) => {
          setProfile(next);
          setActivePresetId(null);
        }}
        onApplyAndRefresh={() => {
          if (snapshot) {
            void generatePlan(snapshot, profile);
          }
        }}
      />

      {/* Pop-up AI Space Modal */}
      <AiSpaceModal
        isOpen={isAiSpaceOpen}
        onClose={() => setIsAiSpaceOpen(false)}
        airQuality={snapshot}
        profile={profile}
        plan={plan}
        isGenerating={isGeneratingPlan}
        error={planError}
        onRegenerate={() => {
          if (snapshot) {
            void generatePlan(snapshot, profile);
          }
        }}
      />
    </div>
  );
}
