import { NextRequest, NextResponse } from "next/server";
import { fetchLiveAirQuality } from "@/lib/air-quality";
import { aqiQuerySchema } from "@/lib/validation";

/** GET /api/aqi — Fetches live Open-Meteo readings and computes India CPCB NAQI. */
export async function GET(request: NextRequest) {
  const params = {
    lat: request.nextUrl.searchParams.get("lat"),
    lon: request.nextUrl.searchParams.get("lon"),
    city: request.nextUrl.searchParams.get("city") ?? "Selected Location",
    state: request.nextUrl.searchParams.get("state") ?? "India",
  };

  const parsed = aqiQuerySchema.safeParse(params);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid coordinates" },
      { status: 400 }
    );
  }

  try {
    const snapshot = await fetchLiveAirQuality({
      latitude: parsed.data.lat,
      longitude: parsed.data.lon,
      locationLabel: parsed.data.city,
      stateLabel: parsed.data.state,
    });
    return NextResponse.json({ snapshot });
  } catch (error) {
    console.error("[Aire] Live AQI fetch failed:", error);
    return NextResponse.json(
      { error: "Live air quality data source is temporarily unavailable." },
      { status: 502 }
    );
  }
}
