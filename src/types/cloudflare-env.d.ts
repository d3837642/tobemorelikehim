/// <reference types="@cloudflare/workers-types" />

// Used by Wrangler type generation (`npm run cf-typegen`).
export interface CloudflareEnv {
  DB: D1Database;
  SITE_URL: string;
  SITE_NAME: string;
  SITE_DESCRIPTION: string;
  ADMIN_PATH: string;
  ENABLE_ANALYTICS: string;
  ADMIN_USERNAME: string;
  ADMIN_PASSWORD_HASH: string;
  SESSION_SECRET: string;
}

export {};
