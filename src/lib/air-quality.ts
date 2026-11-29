import dns from "node:dns";
import { z } from "zod";
import { POPULAR_INDIAN_CITIES } from "./cities";
import { calculateIndianNaqi } from "./naqi";
import type {
  AirQualitySnapshot,
  AirWindow,
  HourlyForecastPoint,
  IndianCity,
  PollutantReadings,
} from "./types";

try {
  dns.setDefaultResultOrder("ipv4first");
} catch {
  // Ignore if unsupported by the active runtime
}

const OPEN_METEO_GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const OPEN_METEO_AQI_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";

const openMeteoGeocodeSchema = z.object({
  results: z
    .array(
      z.object({
        name: z.string().optional(),
        admin1: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
      })
    )
    .optional(),
});

const openMeteoAqiSchema = z.object({
  current: z
    .object({
      time: z.string().optional(),
      pm10: z.number().nullable().optional(),
      pm2_5: z.number().nullable().optional(),
      carbon_monoxide: z.number().nullable().optional(),
      nitrogen_dioxide: z.number().nullable().optional(),
      sulphur_dioxide: z.number().nullable().optional(),
      ozone: z.number().nullable().optional(),
      european_aqi: z.number().nullable().optional(),
      us_aqi: z.number().nullable().optional(),
    })
    .optional(),
  hourly: z
    .object({
      time: z.array(z.string()).optional(),
      pm10: z.array(z.number().nullable()).optional(),
      pm2_5: z.array(z.number().nullable()).optional(),
    })
    .optional(),
});

type OpenMeteoAqiPayload = z.infer<typeof openMeteoAqiSchema>;

function roundReading(value: number | null | undefined, decimals = 1): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }
  return decimals === 0 ? Math.round(value) : Number(value.toFixed(decimals));
}

function extractCurrentReadings(
  raw: NonNullable<OpenMeteoAqiPayload["current"]>
): PollutantReadings {
  return {
    pm25: roundReading(raw.pm2_5),
    pm10: roundReading(raw.pm10),
    no2: roundReading(raw.nitrogen_dioxide),
    so2: roundReading(raw.sulphur_dioxide),
    coUgM3: roundReading(raw.carbon_monoxide),
    o3: roundReading(raw.ozone),
    europeanAqi: roundReading(raw.european_aqi, 0),
    usAqi: roundReading(raw.us_aqi, 0),
  };
}

function buildHourlyForecast(
  hourlyRaw: OpenMeteoAqiPayload["hourly"],
  currentTime?: string
): HourlyForecastPoint[] {
  const times = hourlyRaw?.time ?? [];
  const pm25Series = hourlyRaw?.pm2_5 ?? [];
  const pm10Series = hourlyRaw?.pm10 ?? [];

  const currentPrefix = currentTime?.slice(0, 13) ?? "";
  const matchedIndex = times.findIndex((t) => t.slice(0, 13) >= currentPrefix);
  const startIndex = matchedIndex >= 0 ? matchedIndex : 0;

  const points: HourlyForecastPoint[] = [];
  for (let i = startIndex; i < Math.min(times.length, startIndex + 24); i += 1) {
    const pm25 = roundReading(pm25Series[i]) ?? 0;
    const pm10 = roundReading(pm10Series[i]) ?? 0;
    const hourNaqi = calculateIndianNaqi({
      pm25,
      pm10,
      no2: null,
      so2: null,
      coUgM3: null,
      o3: null,
      europeanAqi: null,
      usAqi: null,
    });
    const { label, hour } = formatHourLabel(times[i]);
    points.push({
      timeIso: times[i],
      timeIstLabel: label,
      hourIst: hour,
      pm25,
      pm10,
      naqi: hourNaqi.index,
      category: hourNaqi.category,
    });
  }
  return points;
}

/** Formats a Date instance into an India Standard Time (IST) display string. */
export function formatIstTimestamp(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

/** Extracts 12-hour IST label and 24-hour index from an ISO local timestamp string. */
export function formatHourLabel(isoLocalTime: string): { label: string; hour: number } {
  const match = isoLocalTime.match(/T(\d{2}):(\d{2})/);
  const hour24 = match ? Number.parseInt(match[1], 10) : 0;
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { label: `${hour12}:00 ${suffix}`, hour: hour24 };
}

/** Computes the cleanest and peak-smog 3-hour rolling windows across hourly data. */
export function computeRollingWindows(hourly: HourlyForecastPoint[]): {
  cleanestWindow: AirWindow | null;
  peakSmogWindow: AirWindow | null;
} {
  if (hourly.length < 3) {
    return { cleanestWindow: null, peakSmogWindow: null };
  }

  let cleanestWindow: AirWindow | null = null;
  let peakSmogWindow: AirWindow | null = null;

  for (let i = 0; i <= hourly.length - 3; i += 1) {
    const slice = hourly.slice(i, i + 3);
    const avgNaqi = Math.round(slice.reduce((sum, item) => sum + item.naqi, 0) / slice.length);
    const avgPm25 = Number(
      (slice.reduce((sum, item) => sum + item.pm25, 0) / slice.length).toFixed(1)
    );

    const candidate: AirWindow = {
      startLabel: slice[0].timeIstLabel,
      endLabel: slice[slice.length - 1].timeIstLabel,
      avgNaqi,
      avgPm25,
    };

    if (!cleanestWindow || candidate.avgNaqi < cleanestWindow.avgNaqi) {
      cleanestWindow = candidate;
    }
    if (!peakSmogWindow || candidate.avgNaqi > peakSmogWindow.avgNaqi) {
      peakSmogWindow = candidate;
    }
  }

  return { cleanestWindow, peakSmogWindow };
}

/** Searches Indian cities via Open-Meteo Geocoding with curated local fallback matching. */
export async function searchIndianCities(query: string): Promise<IndianCity[]> {
  const trimmed = query.trim();
  const localMatches = POPULAR_INDIAN_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(trimmed.toLowerCase()) ||
      c.state.toLowerCase().includes(trimmed.toLowerCase())
  );

  try {
    const url = new URL(OPEN_METEO_GEOCODE_URL);
    url.searchParams.set("name", trimmed);
    url.searchParams.set("count", "8");
    url.searchParams.set("language", "en");
    url.searchParams.set("format", "json");
    url.searchParams.set("countryCode", "IN");

    const response = await fetch(url.toString(), {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return localMatches;
    }

    const parsed = openMeteoGeocodeSchema.safeParse(await response.json());
    if (!parsed.success) {
      return localMatches;
    }

    const remote: IndianCity[] = [];
    for (const item of parsed.data.results ?? []) {
      if (item.name && typeof item.latitude === "number" && typeof item.longitude === "number") {
        remote.push({
          name: item.name,
          state: item.admin1 ?? "India",
          latitude: Number(item.latitude.toFixed(4)),
          longitude: Number(item.longitude.toFixed(4)),
        });
      }
    }

    if (remote.length === 0) {
      return localMatches;
    }

    const deduped = new Map<string, IndianCity>();
    for (const city of [...remote, ...localMatches]) {
      const key = `${city.name.toLowerCase()}-${city.state.toLowerCase()}`;
      if (!deduped.has(key)) {
        deduped.set(key, city);
      }
    }
    return Array.from(deduped.values()).slice(0, 8);
  } catch (error) {
    console.warn("[Aire] Geocoding lookup failed, using local city list:", error);
    return localMatches;
  }
}

/** Parses and validates an Open-Meteo payload into an AirQualitySnapshot with CPCB NAQI metrics. */
export function parseOpenMeteoAirQuality(
  rawPayload: unknown,
  meta: {
    latitude: number;
    longitude: number;
    locationLabel: string;
    stateLabel: string;
    now?: Date;
  }
): AirQualitySnapshot {
  const payload = openMeteoAqiSchema.parse(rawPayload);
  const now = meta.now ?? new Date();
  const currentRaw = payload.current ?? {};
  const current = extractCurrentReadings(currentRaw);
  const naqi = calculateIndianNaqi(current);
  const hourly = buildHourlyForecast(payload.hourly, currentRaw.time);
  const { cleanestWindow, peakSmogWindow } = computeRollingWindows(hourly);

  return {
    locationLabel: meta.locationLabel,
    stateLabel: meta.stateLabel,
    latitude: meta.latitude,
    longitude: meta.longitude,
    fetchedAtIso: now.toISOString(),
    fetchedAtIst: formatIstTimestamp(now),
    sourceName: "Open-Meteo Air Quality API (CAMS Global / ECMWF)",
    sourceUrl: "https://open-meteo.com/en/docs/air-quality-api",
    methodologyNote:
      "Pollutant concentrations fetched live and converted to India CPCB National AQI (NAQI) 0-500 scale.",
    current,
    naqi,
    hourly,
    cleanestWindow,
    peakSmogWindow,
  };
}

/** Fetches live air quality telemetry from Open-Meteo for the given coordinates. */
export async function fetchLiveAirQuality(params: {
  latitude: number;
  longitude: number;
  locationLabel: string;
  stateLabel: string;
}): Promise<AirQualitySnapshot> {
  const url = new URL(OPEN_METEO_AQI_URL);
  url.searchParams.set("latitude", String(params.latitude));
  url.searchParams.set("longitude", String(params.longitude));
  url.searchParams.set(
    "current",
    "pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,european_aqi,us_aqi"
  );
  url.searchParams.set("hourly", "pm10,pm2_5");
  url.searchParams.set("timezone", "Asia/Kolkata");
  url.searchParams.set("forecast_days", "2");

  const response = await fetch(url.toString(), {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Open-Meteo Air Quality API returned HTTP ${response.status}`);
  }

  const json: unknown = await response.json();
  const parsed = openMeteoAqiSchema.safeParse(json);
  if (!parsed.success || !parsed.data.current) {
    throw new Error("Open-Meteo Air Quality API returned invalid or empty readings");
  }

  return parseOpenMeteoAirQuality(parsed.data, params);
}
