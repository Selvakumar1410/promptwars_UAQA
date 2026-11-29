import { GoogleGenAI, Type, type Schema } from "@google/genai";
import {
  buildFallbackChatReply,
  buildFallbackPlan,
  describePersona,
} from "./fallback-plan";
import type {
  AirQualitySnapshot,
  AssistantPlanResponse,
  ChatMessage,
  HouseholdProfile,
} from "./types";

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-3-flash-preview";

const MODEL_CANDIDATES = Array.from(
  new Set([
    DEFAULT_MODEL,
    "gemini-3-flash-preview",
    "gemini-3.1-flash-lite-preview",
    "gemini-flash-latest",
    "gemini-3.8-flash",
  ])
);

const PLAN_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    urgencyLevel: {
      type: Type.STRING,
      enum: ["low", "moderate", "high", "critical"],
    },
    dailyRoutines: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          period: { type: Type.STRING, enum: ["Morning", "Afternoon", "Evening"] },
          timeWindow: { type: Type.STRING },
          recommendation: { type: Type.STRING },
          whyThisTime: { type: Type.STRING },
          emissionSavedHint: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ["high", "medium", "low"] },
        },
        required: [
          "period",
          "timeWindow",
          "recommendation",
          "whyThisTime",
          "emissionSavedHint",
          "priority",
        ],
      },
    },
    indoorGuidance: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          action: { type: Type.STRING },
          reason: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ["immediate", "daily", "preventive"] },
          costLevel: { type: Type.STRING, enum: ["Zero cost", "Low cost", "Equipment"] },
        },
        required: ["title", "action", "reason", "priority", "costLevel"],
      },
    },
    sustainableAlternatives: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          currentHabit: { type: Type.STRING },
          suggestedAlternative: { type: Type.STRING },
          whyRecommended: { type: Type.STRING },
          directImpact: { type: Type.STRING },
          estimatedCo2SavedKgPerWeek: { type: Type.NUMBER },
          exposureReductionPercent: { type: Type.NUMBER },
        },
        required: [
          "currentHabit",
          "suggestedAlternative",
          "whyRecommended",
          "directImpact",
          "estimatedCo2SavedKgPerWeek",
          "exposureReductionPercent",
        ],
      },
    },
    maskAndHealthGuidance: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    "summary",
    "urgencyLevel",
    "dailyRoutines",
    "indoorGuidance",
    "sustainableAlternatives",
    "maskAndHealthGuidance",
  ],
};

function buildContextPrompt(
  airQuality: AirQualitySnapshot,
  profile: HouseholdProfile
): string {
  const hourlyPreview = airQuality.hourly
    .slice(0, 16)
    .map((h) => `${h.timeIstLabel}: NAQI ${h.naqi} (PM2.5 ${h.pm25} ug/m3)`)
    .join(" | ");

  return [
    `LOCATION: ${airQuality.locationLabel}, ${airQuality.stateLabel} (Lat ${airQuality.latitude}, Lon ${airQuality.longitude})`,
    `LIVE TIMESTAMP (IST): ${airQuality.fetchedAtIst}`,
    `DATA SOURCE: ${airQuality.sourceName}`,
    `CURRENT CPCB NAQI: ${airQuality.naqi.index} (${airQuality.naqi.category}), Dominant Pollutant: ${airQuality.naqi.dominantPollutant}`,
    `POLLUTANTS: PM2.5=${airQuality.current.pm25 ?? "N/A"} ug/m3, PM10=${airQuality.current.pm10 ?? "N/A"} ug/m3, NO2=${airQuality.current.no2 ?? "N/A"} ug/m3, O3=${airQuality.current.o3 ?? "N/A"} ug/m3, SO2=${airQuality.current.so2 ?? "N/A"} ug/m3, CO=${airQuality.current.coUgM3 ?? "N/A"} ug/m3`,
    `CLEANEST 3-HOUR WINDOW (next 24h): ${
      airQuality.cleanestWindow
        ? `${airQuality.cleanestWindow.startLabel} to ${airQuality.cleanestWindow.endLabel} (avg NAQI ${airQuality.cleanestWindow.avgNaqi}, PM2.5 ${airQuality.cleanestWindow.avgPm25} ug/m3)`
        : "Unavailable"
    }`,
    `PEAK SMOG 3-HOUR WINDOW (next 24h): ${
      airQuality.peakSmogWindow
        ? `${airQuality.peakSmogWindow.startLabel} to ${airQuality.peakSmogWindow.endLabel} (avg NAQI ${airQuality.peakSmogWindow.avgNaqi}, PM2.5 ${airQuality.peakSmogWindow.avgPm25} ug/m3)`
        : "Unavailable"
    }`,
    `HOURLY CURVE: ${hourlyPreview}`,
    `HOUSEHOLD PROFILE:`,
    `- Persona: ${describePersona(profile)}`,
    `- Household Size: ${profile.householdSize}`,
    `- Young Children at home: ${profile.hasYoungChildren ? "Yes" : "No"}`,
    `- Seniors or Asthma/Respiratory sensitivity: ${profile.hasSeniorsOrAsthma ? "Yes" : "No"}`,
    `- Commute Mode & One-way Distance: ${profile.commuteMode} (${profile.commuteDistanceKm} km)`,
    `- Has HEPA Air Purifier: ${profile.hasAirPurifier ? "Yes" : "No"}`,
    `- Cooking Fuel: ${profile.cookingFuel}`,
    `- Extra User Notes: ${profile.notes?.trim() || "None"}`,
  ].join("\n");
}

async function runWithModelCascade(
  apiKey: string,
  contents: string,
  config: { temperature: number; responseMimeType?: string; responseSchema?: Schema }
): Promise<{ text: string; modelUsed: string }> {
  const ai = new GoogleGenAI({ apiKey });
  let lastError: unknown;

  for (const modelName of MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents,
        config,
      });
      const text = response.text?.trim();
      if (text) {
        return { text, modelUsed: modelName };
      }
      lastError = new Error(`Empty output from ${modelName}`);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("All Gemini model candidates failed");
}

/**
 * Generates a structured, household-tailored urban air quality action plan
 * using Google Gemini with a safe deterministic fallback.
 */
export async function generatePersonalizedPlan(
  airQuality: AirQualitySnapshot,
  profile: HouseholdProfile
): Promise<AssistantPlanResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return buildFallbackPlan(
      airQuality,
      profile,
      "Live AI key is not configured; showing telemetry-grounded guidance."
    );
  }

  const prompt = [
    "You are Aire, an expert Indian urban air quality and public health assistant.",
    "Analyze the LIVE air quality data and household profile below, and generate practical, non-generic, scientifically accurate guidance tailored to Indian cities (winter smog, inversion, CPCB NAQI thresholds, Indian home layouts, metro/e-rickshaw/carpool options, LPG/PNG cooking, HEPA/DIY MERV-13).",
    "Rules:",
    "1. Never invent or alter the AQI/PM2.5 numbers—reference the exact numbers and windows provided.",
    "2. Explain WHY each recommendation is made and the DIRECT IMPACT of choices.",
    "3. Be scientifically honest: clearly state indoor plants alone cannot filter severe PM2.5; prioritize source control, timed ventilation, wet mopping, and filtration.",
    "4. Keep recommendations crisp, empathetic, and immediately actionable for this exact household.",
    "",
    buildContextPrompt(airQuality, profile),
  ].join("\n");

  try {
    const { text, modelUsed } = await runWithModelCascade(apiKey, prompt, {
      temperature: 0.35,
      responseMimeType: "application/json",
      responseSchema: PLAN_RESPONSE_SCHEMA,
    });

    const parsed = JSON.parse(text) as Omit<
      AssistantPlanResponse,
      "generatedBy" | "modelUsed" | "dataCitation"
    >;

    return {
      ...parsed,
      generatedBy: "gemini",
      modelUsed,
      dataCitation: `${airQuality.sourceName} • Fetched ${airQuality.fetchedAtIst} IST • CPCB NAQI ${airQuality.naqi.index}`,
    };
  } catch (error) {
    console.error("[Aire] Plan generation fell back to deterministic engine:", error);
    return buildFallbackPlan(
      airQuality,
      profile,
      "AI service is temporarily busy; showing telemetry-grounded safety guidance."
    );
  }
}

/**
 * Answers a user's follow-up air quality question grounded in live telemetry
 * and their household context.
 */
export async function answerFollowUpQuestion(params: {
  airQuality: AirQualitySnapshot;
  profile: HouseholdProfile;
  message: string;
  history: ChatMessage[];
}): Promise<{ reply: string; generatedBy: "gemini" | "fallback"; modelUsed: string }> {
  const { airQuality, profile, message, history } = params;
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return {
      generatedBy: "fallback",
      modelUsed: "deterministic-safety-engine",
      reply: buildFallbackChatReply(airQuality, profile, message),
    };
  }

  const historyTranscript = history
    .slice(-6)
    .map((item) => `${item.role === "user" ? "User" : "Assistant"}: ${item.content}`)
    .join("\n");

  const prompt = [
    "You are Aire, an Urban Air Quality Assistant for Indian households.",
    "Answer the user's question concisely (3–6 short bullet points or 2 tight paragraphs), grounded strictly in the live data and household context below.",
    "Always explain why and the direct health or emission impact of the choice.",
    "",
    buildContextPrompt(airQuality, profile),
    historyTranscript ? `\nRECENT CHAT:\n${historyTranscript}` : "",
    `\nUSER QUESTION: ${message}`,
  ].join("\n");

  try {
    const { text, modelUsed } = await runWithModelCascade(apiKey, prompt, {
      temperature: 0.4,
    });

    return {
      reply: text,
      generatedBy: "gemini",
      modelUsed,
    };
  } catch (error) {
    console.error("[Aire] Chat reply fell back to deterministic engine:", error);
    return {
      generatedBy: "fallback",
      modelUsed: "deterministic-safety-engine",
      reply: buildFallbackChatReply(airQuality, profile, message),
    };
  }
}
