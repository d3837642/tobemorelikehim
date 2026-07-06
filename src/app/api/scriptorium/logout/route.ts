import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  requireAdmin,
} from "@/lib/auth/admin-session";
import { getAdminPath } from "@/lib/env";
import { isSecureRequest, requestUrl } from "@/lib/request-origin";

export async function POST(request: Request) {
  const authError = await requireAdmin(request);
  if (authError) return authError;

  const adminPath = await getAdminPath();
  const response = NextResponse.redirect(
    requestUrl(request, `/${adminPath}/login`),
    303,
  );
  response.cookies.set(
    clearSessionCookie({ secure: isSecureRequest(request) }),
  );
  return response;
}
