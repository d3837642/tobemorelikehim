import { buildRssFeed } from "@/lib/feeds";
import { listPublishedEntries } from "@/lib/db/entries";
import { getEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const env = await getEnv();
  const entries = await listPublishedEntries(env.DB, 50);
  const feed = await buildRssFeed(entries);

  return new Response(feed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
