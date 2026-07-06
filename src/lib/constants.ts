export const ADMIN_PATH = process.env.ADMIN_PATH ?? "scriptorium";

export const SITE = {
  name: process.env.SITE_NAME ?? "To Be More Like Him",
  description:
    process.env.SITE_DESCRIPTION ??
    "A personal journal of faith, reflection, and growth.",
  url: process.env.SITE_URL ?? "http://localhost:8788",
} as const;

export const ANALYTICS_ENABLED =
  (process.env.ENABLE_ANALYTICS ?? "true").toLowerCase() === "true";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const CSRF_COOKIE = "tbmlh_csrf";
export const CSRF_HEADER = "x-csrf-token";

export const RATE_LIMITS = {
  login: { max: 5, windowMs: 900_000 },
  adminMutations: { max: 30, windowMs: 60_000 },
  search: { max: 60, windowMs: 60_000 },
  analytics: { max: 120, windowMs: 60_000 },
} as const;

export const DATA_RETENTION = {
  csrfHours: 2,
  rateLimitHours: 24,
} as const;
