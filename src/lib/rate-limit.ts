/**
 * Lightweight in-memory sliding-window rate limiter to protect server-side
 * AI endpoints from excessive burst traffic.
 */

interface RateBucket {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const MAX_BUCKETS = 2000;
const buckets = new Map<string, RateBucket>();

/**
 * Extracts a normalized client identifier from request headers without
 * trusting arbitrary unvalidated header length.
 */
export function extractClientKey(headers: Headers, scope: string): string {
  const forwardedFor = headers.get("x-forwarded-for");
  const realIp = headers.get("x-real-ip");
  const rawIp = forwardedFor?.split(",")[0]?.trim() || realIp?.trim() || "local";
  return `${scope}:${rawIp.slice(0, 64)}`;
}

/**
 * Checks whether a key is within the allowed request quota for a time window.
 */
export function checkRateLimit(
  key: string,
  options: { maxRequests?: number; windowMs?: number; nowMs?: number } = {}
): RateLimitResult {
  const maxRequests = options.maxRequests ?? 20;
  const windowMs = options.windowMs ?? 60_000;
  const nowMs = options.nowMs ?? Date.now();
  const windowStart = nowMs - windowMs;

  if (buckets.size >= MAX_BUCKETS && !buckets.has(key)) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey) {
      buckets.delete(oldestKey);
    }
  }

  const bucket = buckets.get(key) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((ts) => ts > windowStart);

  if (recent.length >= maxRequests) {
    const oldestInWindow = recent[0] ?? nowMs;
    const retryAfterMs = Math.max(1000, windowMs - (nowMs - oldestInWindow));
    buckets.set(key, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  recent.push(nowMs);
  buckets.set(key, { timestamps: recent });

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}

/** Resets all in-memory buckets (used in unit tests). */
export function resetRateLimiter(): void {
  buckets.clear();
}

