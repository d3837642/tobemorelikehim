import { buildSitemap } from "@/lib/feeds";

export const dynamic = "force-dynamic";

export async function GET() {
  const sitemap = await buildSitemap();

  return new Response(sitemap, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
