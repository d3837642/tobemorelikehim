import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getEnv } from "@/lib/env";

export const SESSION_COOKIE = "tbmlh_session";

const SESSION_HOURS = 12;

function getSessionKey(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

export function getSessionFromRequest(request: Request): string | null {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));

  if (!match) return null;
  return decodeURIComponent(match.slice(SESSION_COOKIE.length + 1));
}

export async function createSessionToken(secret: string): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(getSessionKey(secret));
}

export async function verifySessionToken(
  token: string,
  secret: string,
): Promise<boolean> {
  try {
    await jwtVerify(token, getSessionKey(secret));
    return true;
  } catch {
    return false;
  }
}

async function verifyTokenWithEnv(token: string): Promise<boolean> {
  const env = await getEnv();
  if (!env.SESSION_SECRET) return false;
  return verifySessionToken(token, env.SESSION_SECRET);
}

/** Use in Server Components — Next.js strips Cookie from headers(). */
export async function verifyAdminSessionFromPage(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  return verifyTokenWithEnv(token);
}

export async function verifyAdminSession(request: Request): Promise<boolean> {
  const token = getSessionFromRequest(request);
  if (!token) return false;
  return verifyTokenWithEnv(token);
}

export async function requireAdmin(request: Request): Promise<Response | null> {
  const authenticated = await verifyAdminSession(request);
  if (!authenticated) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  return null;
}

export function sessionCookieOptions(
  maxAgeSeconds: number,
  options?: { secure?: boolean },
) {
  return {
    name: SESSION_COOKIE,
    httpOnly: true,
    secure: options?.secure ?? process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function clearSessionCookie(options?: { secure?: boolean }) {
  return {
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    secure: options?.secure ?? process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}

export async function verifyAdminCredentials(
  username: string,
  password: string,
): Promise<boolean> {
  const env = await getEnv();
  const expectedUsername = env.ADMIN_USERNAME?.trim();
  const passwordHash = env.ADMIN_PASSWORD_HASH?.trim().replace(/^"|"$/g, "");

  if (!expectedUsername || !passwordHash) return false;
  if (username.trim() !== expectedUsername) return false;

  const { verifyPassword } = await import("@/lib/auth/password");
  return verifyPassword(password, passwordHash);
}
