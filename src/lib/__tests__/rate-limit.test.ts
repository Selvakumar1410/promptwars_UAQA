import { afterEach, describe, expect, it } from "vitest";
import { checkRateLimit, extractClientKey, resetRateLimiter } from "../rate-limit";

afterEach(() => {
  resetRateLimiter();
});

describe("rate-limit utility", () => {
  it("allows requests within quota and blocks once exceeded", () => {
    const first = checkRateLimit("assistant:1.2.3.4", { maxRequests: 2, windowMs: 60_000, nowMs: 1000 });
    const second = checkRateLimit("assistant:1.2.3.4", { maxRequests: 2, windowMs: 60_000, nowMs: 2000 });
    const blocked = checkRateLimit("assistant:1.2.3.4", { maxRequests: 2, windowMs: 60_000, nowMs: 3000 });

    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("resets quota after window elapses", () => {
    checkRateLimit("chat:1.2.3.4", { maxRequests: 1, windowMs: 10_000, nowMs: 1000 });
    const afterWindow = checkRateLimit("chat:1.2.3.4", {
      maxRequests: 1,
      windowMs: 10_000,
      nowMs: 12_000,
    });
    expect(afterWindow.allowed).toBe(true);
  });

  it("extracts normalized client key from forwarded headers", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" });
    expect(extractClientKey(headers, "chat")).toBe("chat:203.0.113.5");
  });
});

