import { NextResponse } from "next/server";
import { z } from "zod";
import { ANALYTICS_ENABLED } from "@/lib/constants";
import { recordPageView } from "@/lib/db/entries";
import { getAdminPath, getEnv } from "@/lib/env";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

const bodySchema = z.object({
  path: z.string().min(1).max(200).regex(/^\//),
});

export async function POST(request: Request) {
  if (!ANALYTICS_ENABLED) {
    return NextResponse.json({ ok: true });
  }

  const env = await getEnv();
  const limit = await checkRateLimit(env.DB, "analytics", request);
  if (!limit.allowed) return rateLimitResponse(limit.remaining);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const adminPath = await getAdminPath();
  if (
    parsed.data.path.startsWith(`/${adminPath}`) ||
    parsed.data.path.startsWith(`/api/${adminPath}`)
  ) {
    return NextResponse.json({ ok: true });
  }

  const viewDate = new Date().toISOString().slice(0, 10);
  await recordPageView(env.DB, parsed.data.path, viewDate);

  return NextResponse.json({ ok: true });
}
