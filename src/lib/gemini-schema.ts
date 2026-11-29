import { Type, type Schema } from "@google/genai";
import { z } from "zod";

/** Gemini structured response schema enforcing all three Challenge 6 advisory pillars. */
export const PLAN_RESPONSE_SCHEMA: Schema = {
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

/** Runtime Zod schema validating parsed JSON from Gemini before returning to callers. */
export const geminiPlanOutputSchema = z.object({
  summary: z.string().min(1),
  urgencyLevel: z.enum(["low", "moderate", "high", "critical"]),
  dailyRoutines: z
    .array(
      z.object({
        period: z.enum(["Morning", "Afternoon", "Evening"]),
        timeWindow: z.string(),
        recommendation: z.string(),
        whyThisTime: z.string(),
        emissionSavedHint: z.string(),
        priority: z.enum(["high", "medium", "low"]),
      })
    )
    .min(1),
  indoorGuidance: z
    .array(
      z.object({
        title: z.string(),
        action: z.string(),
        reason: z.string(),
        priority: z.enum(["immediate", "daily", "preventive"]),
        costLevel: z.enum(["Zero cost", "Low cost", "Equipment"]),
      })
    )
    .min(1),
  sustainableAlternatives: z
    .array(
      z.object({
        currentHabit: z.string(),
        suggestedAlternative: z.string(),
        whyRecommended: z.string(),
        directImpact: z.string(),
        estimatedCo2SavedKgPerWeek: z.number(),
        exposureReductionPercent: z.number(),
      })
    )
    .min(1),
  maskAndHealthGuidance: z.array(z.string()),
});

