import { NextResponse } from "next/server";
import {
  createSessionToken,
  sessionCookieOptions,
  verifyAdminCredentials,
} from "@/lib/auth/admin-session";
import { getAdminPath, getEnv } from "@/lib/env";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import {
  isSecureRequest,
  requestUrl,
} from "@/lib/request-origin";
import { loginInputSchema } from "@/lib/validation/auth";

const SESSION_SECONDS = 12 * 60 * 60;

function loginRedirectUrl(
  request: Request,
  adminPath: string,
  params: { error?: string; next?: string },
): URL {
  const url = requestUrl(request, `/${adminPath}/login`);
  if (params.error) url.searchParams.set("error", params.error);
  if (params.next) url.searchParams.set("next", params.next);
  return url;
}

export async function POST(request: Request) {
  const env = await getEnv();
  const adminPath = await getAdminPath();
  const acceptsJson = request.headers.get("accept")?.includes("application/json");

  const limit = await checkRateLimit(env.DB, "login", request);
  if (!limit.allowed) {
    if (acceptsJson) return rateLimitResponse(limit.remaining);
    return NextResponse.redirect(
      loginRedirectUrl(request, adminPath, { error: "rate" }),
      303,
    );
  }

  if (!env.SESSION_SECRET || !env.ADMIN_USERNAME || !env.ADMIN_PASSWORD_HASH) {
    return NextResponse.redirect(
      loginRedirectUrl(request, adminPath, { error: "config" }),
      303,
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  let username = "";
  let password = "";
  let next = `/${adminPath}`;

  if (contentType.includes("application/json")) {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = loginInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    username = parsed.data.username;
    password = parsed.data.password;
  } else {
    const form = await request.formData();
    username = String(form.get("username") ?? "");
    password = String(form.get("password") ?? "");
    const nextField = form.get("next");
    if (typeof nextField === "string" && nextField.startsWith("/")) {
      next = nextField;
    }
  }

  const valid = await verifyAdminCredentials(username, password);
  if (!valid) {
    return NextResponse.redirect(
      loginRedirectUrl(request, adminPath, {
        error: "invalid",
        next,
      }),
      303,
    );
  }

  const token = await createSessionToken(env.SESSION_SECRET);
  const response = NextResponse.redirect(requestUrl(request, next), 303);
  response.cookies.set({
    ...sessionCookieOptions(SESSION_SECONDS, {
      secure: isSecureRequest(request),
    }),
    value: token,
  });

  return response;
}
