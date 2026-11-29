"use client";

import { useCallback, useEffect, useState } from "react";
import { EVALUATOR_PRESETS } from "@/lib/cities";
import { getErrorMessage } from "@/lib/errors";
import type {
  AirQualitySnapshot,
  AssistantPlanResponse,
  EvaluatorPreset,
  HouseholdProfile,
  IndianCity,
} from "@/lib/types";

const INITIAL_PRESET = EVALUATOR_PRESETS[0];

/**
 * Coordinates live city AQI fetching, household profile state,
 * and personalized plan generation for the Aire homepage.
 */
export function useAirQualityAssistant() {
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
      setAqiError(getErrorMessage(err, "Failed to load live AQI"));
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
        setPlanError(getErrorMessage(err, "Failed to generate plan"));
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

  const selectCity = useCallback(
    async (city: IndianCity) => {
      setSelectedCity(city);
      setActivePresetId(null);
      const freshSnapshot = await loadAqiForCity(city);
      if (freshSnapshot) {
        await generatePlan(freshSnapshot, profile);
      }
    },
    [generatePlan, loadAqiForCity, profile]
  );

  const selectPreset = useCallback(
    async (preset: EvaluatorPreset) => {
      setSelectedCity(preset.city);
      setProfile(preset.profile);
      setActivePresetId(preset.id);
      const freshSnapshot = await loadAqiForCity(preset.city);
      if (freshSnapshot) {
        await generatePlan(freshSnapshot, preset.profile);
      }
    },
    [generatePlan, loadAqiForCity]
  );

  const updateProfile = useCallback((next: HouseholdProfile) => {
    setProfile(next);
    setActivePresetId(null);
  }, []);

  const refreshAqi = useCallback(() => {
    void loadAqiForCity(selectedCity);
  }, [loadAqiForCity, selectedCity]);

  const refreshPlan = useCallback(() => {
    if (snapshot) {
      void generatePlan(snapshot, profile);
    }
  }, [generatePlan, profile, snapshot]);

  return {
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
  };
}

