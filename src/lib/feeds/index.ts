import { SITE } from "@/lib/constants";
import { getAllPublishedSlugs } from "@/lib/db/entries";
import { getEnv, getSiteUrl } from "@/lib/env";
import { escapeXml } from "@/lib/utils";
import type { JournalEntrySummary } from "@/types/journal";

export async function buildRssFeed(
  entries: JournalEntrySummary[],
): Promise<string> {
  const siteUrl = await getSiteUrl();
  const env = await getEnv();
  const siteName = env.SITE_NAME || SITE.name;
  const description = env.SITE_DESCRIPTION || SITE.description;

  const items = entries
    .map((entry) => {
      const link = `${siteUrl}/journal/${entry.slug}`;
      return `<item>
  <title>${escapeXml(entry.title)}</title>
  <link>${escapeXml(link)}</link>
  <guid isPermaLink="true">${escapeXml(link)}</guid>
  <description>${escapeXml(entry.excerpt)}</description>
  <pubDate>${entry.publishedAt ? new Date(entry.publishedAt).toUTCString() : new Date(entry.updatedAt).toUTCString()}</pubDate>
</item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteName)}</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>${escapeXml(description)}</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(`${siteUrl}/feed.xml`)}" rel="self" type="application/rss+xml"/>
    ${items}
  </channel>
</rss>`;
}

export async function buildSitemap(): Promise<string> {
  const siteUrl = await getSiteUrl();
  const env = await getEnv();
  const slugs = await getAllPublishedSlugs(env.DB);

  const staticPages = ["", "/search", "/offline"].map((path) => {
    const loc = `${siteUrl}${path}`;
    return `<url>
  <loc>${escapeXml(loc)}</loc>
  <changefreq>weekly</changefreq>
  <priority>${path === "" ? "1.0" : "0.6"}</priority>
</url>`;
  });

  const entryPages = slugs.map(({ slug, updatedAt }) => {
    const loc = `${siteUrl}/journal/${slug}`;
    return `<url>
  <loc>${escapeXml(loc)}</loc>
  <lastmod>${updatedAt.slice(0, 10)}</lastmod>
  <changefreq>monthly</changefreq>
  <priority>0.8</priority>
</url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticPages, ...entryPages].join("\n")}
</urlset>`;
}
