"use client";

import { useEffect, useState } from "react";
import type { IndianCity } from "@/lib/types";

/**
 * Manages debounced Indian city geocoding search and browser GPS coordinate lookup.
 */
export function useCitySearch(onSelectCity: (city: IndianCity) => void) {
  const [isSearchingMode, setIsSearchingMode] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<IndianCity[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/cities?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { cities: IndianCity[] };
          setResults(data.cities);
        }
      } catch (error) {
        if (!(error instanceof Error && error.name === "AbortError")) {
          console.warn("[Aire] City search request failed:", error);
        }
      } finally {
        setIsSearching(false);
      }
    }, 240);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const visibleResults = query.trim().length < 2 ? [] : results;

  function selectCityFromSearch(city: IndianCity) {
    onSelectCity(city);
    setQuery("");
    setResults([]);
    setIsSearchingMode(false);
    setGeoError(null);
  }

  function requestGpsLocation() {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("Location access is unavailable in this browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        onSelectCity({
          name: "Current Location",
          state: "India",
          latitude: Number(position.coords.latitude.toFixed(4)),
          longitude: Number(position.coords.longitude.toFixed(4)),
        });
        setIsSearchingMode(false);
      },
      () => {
        setIsLocating(false);
        setGeoError("Location permission denied. Pick a city below.");
      },
      { timeout: 8000 }
    );
  }

  return {
    isSearchingMode,
    setIsSearchingMode,
    query,
    setQuery,
    visibleResults,
    isSearching,
    geoError,
    isLocating,
    selectCityFromSearch,
    requestGpsLocation,
  };
}

