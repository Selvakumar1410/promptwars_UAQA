import { NextRequest, NextResponse } from "next/server";
import { generatePersonalizedPlan } from "@/lib/gemini-assistant";
import { checkRateLimit, extractClientKey } from "@/lib/rate-limit";
import { assistantRequestSchema } from "@/lib/validation";

/** POST /api/assistant — Builds a personalized plan grounded in live AQI telemetry. */
export async function POST(request: NextRequest) {
  const limit = checkRateLimit(extractClientKey(request.headers, "assistant"), {
    maxRequests: 25,
    windowMs: 60_000,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many plan requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body" }, { status: 400 });
  }

  const parsed = assistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid profile or air quality payload",
        details: parsed.error.issues.map((issue) => issue.message),
      },
      { status: 400 }
    );
  }

  const plan = await generatePersonalizedPlan(parsed.data.airQuality, parsed.data.profile);
  return NextResponse.json({ plan });
}
