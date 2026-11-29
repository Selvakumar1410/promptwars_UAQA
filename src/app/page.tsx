"use client";

import { useState } from "react";
import { Compass, SlidersHorizontal } from "lucide-react";
import { AiSpaceModal } from "@/components/AiSpaceModal";
import { BrandLogo } from "@/components/BrandLogo";
import { HouseholdDrawer } from "@/components/HouseholdDrawer";
import { LiveAqiPanel } from "@/components/LiveAqiPanel";
import { useAirQualityAssistant } from "@/hooks/useAirQualityAssistant";
import type { HouseholdPersona } from "@/lib/types";

const PERSONA_LABELS: Record<HouseholdPersona, string> = {
  family_kids: "Family & Kids",
  commuter: "Commuter",
  senior_care: "Senior Care",
  student_active: "Student",
};

/** Main application page rendering the live urban air quality homepage, household drawer, and AI Space. */
export default function HomePage() {
  const {
    selectedCity,
    profile,
    activePresetId,
    snapshot,
    isLoadingAqi,
    aqiError,
    plan,
    isGeneratingPlan,
    planError,
    selectCity,
    selectPreset,
    updateProfile,
    refreshAqi,
    refreshPlan,
  } = useAirQualityAssistant();

  const [isHouseholdOpen, setIsHouseholdOpen] = useState(false);
  const [isAiSpaceOpen, setIsAiSpaceOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5]">
      <header className="border-b border-stone-200/80 bg-white/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="h-8 w-8" />
            <span className="text-lg font-semibold tracking-tight text-stone-900">Aire</span>
          </div>

          <nav aria-label="Primary actions" className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsHouseholdOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-stone-600" aria-hidden="true" />
              <span>{PERSONA_LABELS[profile.persona]}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAiSpaceOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              <Compass className="h-3.5 w-3.5 text-stone-200" aria-hidden="true" />
              AI Space
            </button>
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex-1 mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <LiveAqiPanel
          selectedCity={selectedCity}
          onSelectCity={(city) => void selectCity(city)}
          activePresetId={activePresetId}
          onSelectPreset={(preset) => void selectPreset(preset)}
          snapshot={snapshot}
          isLoading={isLoadingAqi}
          error={aqiError}
          onRefresh={refreshAqi}
          onOpenAiSpace={() => setIsAiSpaceOpen(true)}
          hasPlanReady={Boolean(plan)}
        />
      </main>

      <footer className="mx-auto w-full max-w-4xl px-4 pb-6 sm:px-6 text-center">
        <p className="text-xs text-stone-600">
          Aire — Urban Air Quality Assistant for Indian households
        </p>
      </footer>

      <HouseholdDrawer
        isOpen={isHouseholdOpen}
        onClose={() => setIsHouseholdOpen(false)}
        profile={profile}
        onChange={updateProfile}
        onApplyAndRefresh={refreshPlan}
      />

      <AiSpaceModal
        isOpen={isAiSpaceOpen}
        onClose={() => setIsAiSpaceOpen(false)}
        airQuality={snapshot}
        profile={profile}
        plan={plan}
        isGenerating={isGeneratingPlan}
        error={planError}
        onRegenerate={refreshPlan}
      />
    </div>
  );
}
