import { createHash } from "node:crypto";
import { RATE_LIMITS } from "@/lib/constants";
import {
  incrementRateLimit,
  purgeExpiredRateLimits,
} from "@/lib/db/entries";

type RateLimitKind = keyof typeof RATE_LIMITS;

function getWindowStart(windowMs: number): string {
  const bucket = Math.floor(Date.now() / windowMs);
  return new Date(bucket * windowMs).toISOString();
}

function hashKey(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 32);
}

export async function checkRateLimit(
  db: D1Database,
  kind: RateLimitKind,
  request: Request,
): Promise<{ allowed: boolean; remaining: number }> {
  const config = RATE_LIMITS[kind];

  // Local dev has no CF-Connecting-IP; every client shares "unknown" and hits the cap quickly.
  if (process.env.NODE_ENV === "development" && kind === "login") {
    return { allowed: true, remaining: config.max };
  }

  await purgeExpiredRateLimits(db);
  const windowStart = getWindowStart(config.windowMs);

  const ip =
    request.headers.get("CF-Connecting-IP") ??
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ??
    "unknown";

  const bucketKey = hashKey(`${kind}:${ip}`);
  return incrementRateLimit(db, bucketKey, windowStart, config.max);
}

export async function checkRateLimitByIp(
  db: D1Database,
  kind: RateLimitKind,
  ip: string,
): Promise<{ allowed: boolean; remaining: number }> {
  const config = RATE_LIMITS[kind];

  if (process.env.NODE_ENV === "development" && kind === "login") {
    return { allowed: true, remaining: config.max };
  }

  await purgeExpiredRateLimits(db);
  const windowStart = getWindowStart(config.windowMs);
  const bucketKey = hashKey(`${kind}:${ip}`);
  return incrementRateLimit(db, bucketKey, windowStart, config.max);
}

export function rateLimitResponse(remaining: number): Response {
  return new Response(JSON.stringify({ error: "Too many requests" }), {
    status: 429,
    headers: {
      "Content-Type": "application/json",
      "Retry-After": "60",
      "X-RateLimit-Remaining": String(remaining),
    },
  });
}
