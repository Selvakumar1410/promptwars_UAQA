"use client";

import { useEffect, useState } from "react";
import { Loader2, LocateFixed, MapPin, Search } from "lucide-react";
import { POPULAR_INDIAN_CITIES } from "@/lib/cities";
import type { IndianCity } from "@/lib/types";

interface LocationSelectorProps {
  selectedCity: IndianCity;
  onSelectCity: (city: IndianCity) => void;
  isLoadingAqi: boolean;
}

export function LocationSelector({
  selectedCity,
  onSelectCity,
  isLoadingAqi,
}: LocationSelectorProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<IndianCity[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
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
          setIsOpen(true);
        }
      } catch {
        // Ignore aborted requests
      } finally {
        setIsSearching(false);
      }
    }, 260);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const visibleResults = query.trim().length < 2 ? [] : results;

  function handlePickCity(city: IndianCity) {
    onSelectCity(city);
    setQuery("");
    setResults([]);
    setIsOpen(false);
    setGeoError(null);
  }

  function handleUseGps() {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("Browser geolocation is unavailable; search or pick a city above.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        onSelectCity({
          name: "My Current Location",
          state: "India (GPS)",
          latitude: Number(position.coords.latitude.toFixed(4)),
          longitude: Number(position.coords.longitude.toFixed(4)),
        });
      },
      () => {
        setIsLocating(false);
        setGeoError("Location permission denied. Choose any Indian city below.");
      },
      { timeout: 8000 }
    );
  }

  return (
    <section
      aria-labelledby="location-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="location-heading"
            className="text-base font-semibold text-slate-900 flex items-center gap-2"
          >
            <MapPin className="h-4 w-4 text-sky-600" aria-hidden="true" />
            Indian Location &amp; Live Station Coordinates
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Active:{" "}
            <span className="font-semibold text-slate-800">
              {selectedCity.name}, {selectedCity.state}
            </span>{" "}
            ({selectedCity.latitude.toFixed(2)}°N, {selectedCity.longitude.toFixed(2)}°E)
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseGps}
          disabled={isLocating || isLoadingAqi}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:opacity-50"
        >
          {isLocating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
          )}
          Use My GPS
        </button>
      </div>

      <div className="relative mt-4">
        <label htmlFor="indian-city-search" className="sr-only">
          Search any Indian city or town
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="indian-city-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => visibleResults.length > 0 && setIsOpen(true)}
            placeholder="Search any Indian city or town (e.g., Kanpur, Chandigarh, Surat, Varanasi)..."
            aria-autocomplete="list"
            aria-controls="city-search-results"
            className="w-full rounded-xl border border-slate-300 bg-slate-50/60 py-2.5 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-sky-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600/20"
          />
          {isSearching && (
            <Loader2
              className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-sky-600"
              aria-label="Searching Indian cities"
            />
          )}
        </div>

        {isOpen && visibleResults.length > 0 && (
          <ul
            id="city-search-results"
            role="listbox"
            aria-label="Matching Indian cities"
            className="absolute z-20 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
          >
            {visibleResults.map((city) => (
              <li key={`${city.name}-${city.latitude}-${city.longitude}`}>
                <button
                  type="button"
                  role="option"
                  aria-selected={city.name === selectedCity.name}
                  onClick={() => handlePickCity(city)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-800 hover:bg-sky-50 focus-visible:bg-sky-50 focus-visible:outline-none"
                >
                  <span className="font-medium">{city.name}</span>
                  <span className="text-xs text-slate-500">{city.state}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {geoError && (
        <p role="alert" className="mt-2 text-xs text-amber-800 bg-amber-50 rounded-lg px-2.5 py-1.5">
          {geoError}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Popular Indian cities">
        {POPULAR_INDIAN_CITIES.slice(0, 8).map((city) => {
          const active =
            city.name === selectedCity.name &&
            Math.abs(city.latitude - selectedCity.latitude) < 0.05;
          return (
            <button
              key={city.name}
              type="button"
              onClick={() => handlePickCity(city)}
              aria-pressed={active}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                active
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {city.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}

