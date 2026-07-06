import { getCloudflareContext } from "@opennextjs/cloudflare";
import { SITE } from "@/lib/constants";

export interface AppEnv {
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

export async function getEnv(): Promise<AppEnv> {
  const { env } = await getCloudflareContext({ async: true });
  return env as unknown as AppEnv;
}

export async function getSiteUrl(): Promise<string> {
  const env = await getEnv();
  return env.SITE_URL || SITE.url;
}

export async function getAdminPath(): Promise<string> {
  const env = await getEnv();
  return env.ADMIN_PATH || "scriptorium";
}

export function adminRoute(path = ""): string {
  const base = process.env.ADMIN_PATH ?? "scriptorium";
  return `/${base}${path ? `/${path.replace(/^\//, "")}` : ""}`;
}

export async function adminRouteAsync(path = ""): Promise<string> {
  const base = await getAdminPath();
  return `/${base}${path ? `/${path.replace(/^\//, "")}` : ""}`;
}
