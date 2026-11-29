import type {
  AirQualitySnapshot,
  AssistantPlanResponse,
  HouseholdProfile,
} from "./types";

/** Maps a household persona key to a human-readable description for prompts and fallbacks. */
export function describePersona(profile: HouseholdProfile): string {
  const personaMap: Record<HouseholdProfile["persona"], string> = {
    family_kids: "Family with children",
    commuter: "Daily working commuter",
    senior_care: "Household caring for senior citizens / respiratory-sensitive members",
    student_active: "Student / active outdoor schedule",
  };
  return personaMap[profile.persona];
}

function formatCleanWindow(airQuality: AirQualitySnapshot): string {
  return airQuality.cleanestWindow
    ? `${airQuality.cleanestWindow.startLabel}–${airQuality.cleanestWindow.endLabel} (avg NAQI ${airQuality.cleanestWindow.avgNaqi})`
    : "mid-afternoon (1:00 PM–4:00 PM)";
}

function formatPeakWindow(airQuality: AirQualitySnapshot): string {
  return airQuality.peakSmogWindow
    ? `${airQuality.peakSmogWindow.startLabel}–${airQuality.peakSmogWindow.endLabel} (avg NAQI ${airQuality.peakSmogWindow.avgNaqi})`
    : "early morning & late evening";
}

/**
 * Generates a deterministic, telemetry-grounded plan when the live Gemini API
 * is unconfigured or temporarily unreachable.
 */
export function buildFallbackPlan(
  airQuality: AirQualitySnapshot,
  profile: HouseholdProfile,
  reason: string
): AssistantPlanResponse {
  const index = airQuality.naqi.index;
  const urgencyLevel: AssistantPlanResponse["urgencyLevel"] =
    index > 300 ? "critical" : index > 200 ? "high" : index > 100 ? "moderate" : "low";

  const cleanText = formatCleanWindow(airQuality);
  const peakText = formatPeakWindow(airQuality);
  const vulnerable = profile.hasYoungChildren || profile.hasSeniorsOrAsthma;

  return {
    generatedBy: "fallback",
    modelUsed: "deterministic-safety-engine",
    fallbackReason: reason,
    summary: `In ${airQuality.locationLabel}, live CPCB NAQI is ${index} (${airQuality.naqi.category}, led by ${airQuality.naqi.dominantPollutant}). ${
      vulnerable
        ? "Because your household includes vulnerable members, keep outdoor exertion minimal outside the cleanest afternoon window and focus on sealing and filtering indoor air."
        : "Schedule essential outdoor errands in the lowest-smog window and shift travel away from solo combustion vehicles."
    }`,
    urgencyLevel,
    dailyRoutines: [
      {
        period: "Morning",
        timeWindow: "6:00 AM – 10:30 AM",
        recommendation:
          index > 200
            ? "Skip early-morning outdoor walks or playground visits; keep school or office commutes enclosed with windows closed and AC on recirculate."
            : "Wear a snug mask for morning transit and avoid high-traffic arterial roads.",
        whyThisTime: `Winter thermal inversion traps PM2.5 close to the ground in the morning; peak smog hits around ${peakText}.`,
        emissionSavedHint: "Combining school and work drop-offs avoids an extra cold-start vehicle trip.",
        priority: "high",
      },
      {
        period: "Afternoon",
        timeWindow: cleanText,
        recommendation:
          index > 300
            ? "Even in the cleanest window, limit outdoor errands to essential trips with an N95 mask; air out briefly for 10 minutes only if cooking smoke builds up."
            : "Use this cleanest 3-hour window for short outdoor errands, controlled cross-ventilation, or light outdoor time.",
        whyThisTime:
          "Afternoon boundary-layer mixing is highest, dispersing trapped surface particulate matter.",
        emissionSavedHint: "Batch errands into a single loop to cut stop-and-go tailpipe emissions.",
        priority: "medium",
      },
      {
        period: "Evening",
        timeWindow: "5:30 PM – 10:00 PM",
        recommendation: vulnerable
          ? "Move children's play and senior evening walks indoors; seal under-door gaps with damp draft stoppers."
          : "Avoid outdoor jogging near traffic after sunset and finish errands before 6:00 PM.",
        whyThisTime:
          "Cooling evening temperatures shrink the mixing layer, causing PM2.5 and NO2 from evening rush hour to spike.",
        emissionSavedHint: "Shifting one evening errand to daytime or consolidating deliveries reduces peak idling.",
        priority: "high",
      },
    ],
    indoorGuidance: [
      {
        title: profile.hasAirPurifier
          ? "Optimize HEPA Purifier Placement & Recirculation"
          : "DIY Low-Cost Indoor Filtration & Door Sealing",
        action: profile.hasAirPurifier
          ? "Run the HEPA purifier in the main bedroom or living room with doors closed on high for 45 minutes before sleep, then medium overnight."
          : "Seal under-door gaps with damp draft stoppers, replace dry sweeping with wet mopping twice daily, and consider a box-fan + MERV-13 filter.",
        reason: `Outdoor PM2.5 is ${airQuality.current.pm25 ?? "elevated"} ug/m3; blocking infiltration and preventing dust re-suspension cuts indoor exposure significantly.`,
        priority: "immediate",
        costLevel: profile.hasAirPurifier ? "Zero cost" : "Low cost",
      },
      {
        title: "Kitchen Exhaust & Zero-Smoke Cooking Habits",
        action: `Run a chimney or exhaust fan 5 minutes before cooking on ${profile.cookingFuel.replace("_", "/")}, cover pots with lids, and skip incense or candles on high-AQI days.`,
        reason:
          "Indoor combustion and frying spike ultrafine particles (PM2.5) 3–5x indoors when windows stay closed during winter smog.",
        priority: "daily",
        costLevel: "Zero cost",
      },
      {
        title: "Balanced Role of Indoor Plants",
        action:
          "Keep low-maintenance plants (Areca Palm, Snake Plant) wiped free of dust for indoor comfort while relying on sealing, wet mopping, and filtration for PM2.5.",
        reason:
          "Houseplants do not meaningfully remove room-scale PM2.5 during severe smog; reliable protection comes from source control and HEPA filtration.",
        priority: "preventive",
        costLevel: "Low cost",
      },
    ],
    sustainableAlternatives: [
      {
        currentHabit:
          profile.commuteMode === "car_solo"
            ? `Solo car commute (${profile.commuteDistanceKm} km each way)`
            : profile.commuteMode === "two_wheeler"
              ? `Open two-wheeler commute (${profile.commuteDistanceKm} km each way)`
              : "Separate daily shopping and commute trips",
        suggestedAlternative:
          profile.commuteMode === "car_solo"
            ? "Switch 3 days/week to Metro/bus or a 3-person carpool + last-mile e-rickshaw"
            : profile.commuteMode === "two_wheeler"
              ? "Shift to Metro/AC bus on Poor+ AQI days and wear a certified N95 under helmet on short rides"
              : "Chain grocery, school, and pharmacy stops into one consolidated low-traffic loop",
        whyRecommended:
          "Cuts community tailpipe PM2.5/NOx emissions while reducing your personal respiratory dose along congested corridors.",
        directImpact:
          "Lowers per-person commute emissions by ~60–75% and reduces exposure to roadside exhaust plumes.",
        estimatedCo2SavedKgPerWeek:
          profile.commuteDistanceKm > 0
            ? Math.max(4, Math.round(profile.commuteDistanceKm * 1.1))
            : 6,
        exposureReductionPercent: profile.commuteMode === "two_wheeler" ? 55 : 40,
      },
      {
        currentHabit: "Unplanned outdoor ventilation & dry dusting",
        suggestedAlternative: `Ventilate strictly during ${cleanText} for 10–15 minutes and switch to damp microfiber wiping`,
        whyRecommended:
          "Opening windows during peak smog pulls outdoor PM2.5 indoors, while dry brooming re-aerosolizes settled heavy dust.",
        directImpact:
          "Keeps indoor PM2.5 substantially lower without additional electricity consumption.",
        estimatedCo2SavedKgPerWeek: 2,
        exposureReductionPercent: 35,
      },
    ],
    maskAndHealthGuidance: [
      index > 200
        ? "Wear a well-fitted N95/FFP2 mask (avoid loose cloth/surgical masks) for any outdoor stay over 10 minutes."
        : "Keep an N95 mask handy near heavy traffic junctions or construction zones.",
      vulnerable
        ? "Keep prescribed inhalers/spacers accessible and watch children or seniors for wheezing, dry cough, or eye irritation."
        : "Stay hydrated and rinse face and nasal passages with clean water or saline after commuting in traffic.",
    ],
    dataCitation: `${airQuality.sourceName} • Fetched ${airQuality.fetchedAtIst} IST • CPCB NAQI ${airQuality.naqi.index}`,
  };
}

/**
 * Generates a grounded fallback chat reply when the live Gemini API is
 * unavailable or unconfigured.
 */
export function buildFallbackChatReply(
  airQuality: AirQualitySnapshot,
  profile: HouseholdProfile,
  message: string
): string {
  const clean = formatCleanWindow(airQuality);
  const peak = formatPeakWindow(airQuality);
  return `Live readings for ${airQuality.locationLabel} show CPCB NAQI ${airQuality.naqi.index} (${airQuality.naqi.category}, PM2.5 ${airQuality.current.pm25 ?? "N/A"} ug/m3 as of ${airQuality.fetchedAtIst}). For your household (${describePersona(profile)}) regarding "${message}": schedule essential outdoor tasks in the cleanest window (${clean}), avoid exertion during peak smog (${peak}), wear a snug N95 in traffic, and run kitchen exhausts with damp mopping indoors.`;
}

