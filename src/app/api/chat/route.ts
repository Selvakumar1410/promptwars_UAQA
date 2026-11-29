import { NextRequest, NextResponse } from "next/server";
import { formatIstTimestamp } from "@/lib/air-quality";
import { answerFollowUpQuestion } from "@/lib/gemini-assistant";
import { checkRateLimit, extractClientKey } from "@/lib/rate-limit";
import { chatRequestSchema } from "@/lib/validation";

/** POST /api/chat — Answers follow-up air quality questions grounded in live telemetry. */
export async function POST(request: NextRequest) {
  const limit = checkRateLimit(extractClientKey(request.headers, "chat"), {
    maxRequests: 30,
    windowMs: 60_000,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many chat requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body" }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid chat request",
      },
      { status: 400 }
    );
  }

  const result = await answerFollowUpQuestion({
    airQuality: parsed.data.airQuality,
    profile: parsed.data.profile,
    message: parsed.data.message,
    history: parsed.data.history,
  });

  return NextResponse.json({
    ...result,
    timestampIst: formatIstTimestamp(new Date()),
  });
}
