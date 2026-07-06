import { NextResponse } from "next/server";
import { searchPublishedEntries } from "@/lib/db/entries";
import { getEnv } from "@/lib/env";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { searchQuerySchema } from "@/lib/validation/entries";

export async function GET(request: Request) {
  const env = await getEnv();
  const limit = await checkRateLimit(env.DB, "search", request);
  if (!limit.allowed) return rateLimitResponse(limit.remaining);

  const { searchParams } = new URL(request.url);
  const parsed = searchQuerySchema.safeParse({ q: searchParams.get("q") ?? "" });

  if (!parsed.success) {
    return NextResponse.json({ results: [] });
  }

  const results = await searchPublishedEntries(env.DB, parsed.data.q);

  return NextResponse.json(
    { results },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    },
  );
}
