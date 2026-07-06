import type { JournalEntry, JournalEntrySummary } from "@/types/journal";

interface EntryRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_md: string;
  status: "draft" | "published";
  cover_image_key: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

function mapRow(row: EntryRow): JournalEntry {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    contentMd: row.content_md,
    status: row.status,
    coverImageKey: row.cover_image_key,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

function mapSummary(row: Omit<EntryRow, "content_md">): JournalEntrySummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    status: row.status,
    coverImageKey: row.cover_image_key,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

export async function listPublishedEntriesFull(
  db: D1Database,
): Promise<JournalEntry[]> {
  const { results } = await db
    .prepare(
      `SELECT * FROM entries
       WHERE status = 'published'
       ORDER BY published_at ASC`,
    )
    .all<EntryRow>();

  return (results ?? []).map(mapRow);
}

export async function listPublishedEntries(
  db: D1Database,
  limit = 50,
  offset = 0,
): Promise<JournalEntrySummary[]> {
  const { results } = await db
    .prepare(
      `SELECT id, slug, title, excerpt, status, cover_image_key,
              created_at, updated_at, published_at
       FROM entries
       WHERE status = 'published'
       ORDER BY published_at DESC
       LIMIT ? OFFSET ?`,
    )
    .bind(limit, offset)
    .all<EntryRow>();

  return (results ?? []).map(mapSummary);
}

export async function listAllEntries(
  db: D1Database,
): Promise<JournalEntrySummary[]> {
  const { results } = await db
    .prepare(
      `SELECT id, slug, title, excerpt, status, cover_image_key,
              created_at, updated_at, published_at
       FROM entries
       ORDER BY updated_at DESC`,
    )
    .all<EntryRow>();

  return (results ?? []).map(mapSummary);
}

export async function getEntryBySlug(
  db: D1Database,
  slug: string,
  includeDrafts = false,
): Promise<JournalEntry | null> {
  const query = includeDrafts
    ? `SELECT * FROM entries WHERE slug = ? LIMIT 1`
    : `SELECT * FROM entries WHERE slug = ? AND status = 'published' LIMIT 1`;

  const row = await db.prepare(query).bind(slug).first<EntryRow>();
  return row ? mapRow(row) : null;
}

export async function getEntryById(
  db: D1Database,
  id: string,
): Promise<JournalEntry | null> {
  const row = await db
    .prepare(`SELECT * FROM entries WHERE id = ? LIMIT 1`)
    .bind(id)
    .first<EntryRow>();

  return row ? mapRow(row) : null;
}

export async function slugExists(
  db: D1Database,
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const query = excludeId
    ? `SELECT 1 FROM entries WHERE slug = ? AND id != ? LIMIT 1`
    : `SELECT 1 FROM entries WHERE slug = ? LIMIT 1`;

  const row = excludeId
    ? await db.prepare(query).bind(slug, excludeId).first()
    : await db.prepare(query).bind(slug).first();

  return row !== null;
}

export async function createEntry(
  db: D1Database,
  entry: {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    contentMd: string;
    status: "draft" | "published";
    coverImageKey?: string | null;
    now: string;
  },
): Promise<JournalEntry> {
  const publishedAt = entry.status === "published" ? entry.now : null;

  await db
    .prepare(
      `INSERT INTO entries
       (id, slug, title, excerpt, content_md, status, cover_image_key,
        created_at, updated_at, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      entry.id,
      entry.slug,
      entry.title,
      entry.excerpt,
      entry.contentMd,
      entry.status,
      entry.coverImageKey ?? null,
      entry.now,
      entry.now,
      publishedAt,
    )
    .run();

  const created = await getEntryById(db, entry.id);
  if (!created) throw new Error("Failed to create entry");
  return created;
}

export async function deleteEntry(db: D1Database, id: string): Promise<boolean> {
  const result = await db
    .prepare(`DELETE FROM entries WHERE id = ?`)
    .bind(id)
    .run();

  return (result.meta.changes ?? 0) > 0;
}

export async function searchPublishedEntries(
  db: D1Database,
  query: string,
  limit = 20,
): Promise<
  Array<{
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    publishedAt: string | null;
    snippet: string;
  }>
> {
  const sanitized = query.trim();
  if (!sanitized) return [];

  const ftsQuery = sanitized
    .split(/\s+/)
    .filter(Boolean)
    .map((term) => `"${term.replace(/"/g, '""')}"*`)
    .join(" ");

  const { results } = await db
    .prepare(
      `SELECT e.id, e.slug, e.title, e.excerpt, e.published_at,
              snippet(entries_fts, 2, '<mark>', '</mark>', '…', 24) AS snippet
       FROM entries_fts fts
       JOIN entries e ON e.rowid = fts.rowid
       WHERE entries_fts MATCH ? AND e.status = 'published'
       ORDER BY rank
       LIMIT ?`,
    )
    .bind(ftsQuery, limit)
    .all<{
      id: string;
      slug: string;
      title: string;
      excerpt: string;
      published_at: string | null;
      snippet: string;
    }>();

  return (results ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    publishedAt: row.published_at,
    snippet: row.snippet,
  }));
}

export async function getAllPublishedSlugs(
  db: D1Database,
): Promise<Array<{ slug: string; updatedAt: string }>> {
  const { results } = await db
    .prepare(
      `SELECT slug, updated_at FROM entries
       WHERE status = 'published'
       ORDER BY published_at DESC`,
    )
    .all<{ slug: string; updated_at: string }>();

  return (results ?? []).map((r) => ({
    slug: r.slug,
    updatedAt: r.updated_at,
  }));
}

export async function recordPageView(
  db: D1Database,
  path: string,
  viewDate: string,
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO page_views (path, view_date, view_count)
       VALUES (?, ?, 1)
       ON CONFLICT(path, view_date)
       DO UPDATE SET view_count = view_count + 1`,
    )
    .bind(path, viewDate)
    .run();
}

export async function getAggregatePageViews(
  db: D1Database,
  days = 30,
): Promise<Array<{ path: string; viewDate: string; viewCount: number }>> {
  const { results } = await db
    .prepare(
      `SELECT path, view_date, view_count
       FROM page_views
       WHERE view_date >= date('now', ?)
       ORDER BY view_date DESC, view_count DESC`,
    )
    .bind(`-${days} days`)
    .all<{ path: string; view_date: string; view_count: number }>();

  return (results ?? []).map((r) => ({
    path: r.path,
    viewDate: r.view_date,
    viewCount: r.view_count,
  }));
}

export async function purgeExpiredRateLimits(db: D1Database): Promise<void> {
  await db
    .prepare(
      `DELETE FROM rate_limits
       WHERE window_start < datetime('now', '-24 hours')`,
    )
    .run();
}

export async function incrementRateLimit(
  db: D1Database,
  bucketKey: string,
  windowStart: string,
  max: number,
): Promise<{ allowed: boolean; remaining: number }> {
  await db
    .prepare(
      `INSERT INTO rate_limits (bucket_key, window_start, request_count)
       VALUES (?, ?, 1)
       ON CONFLICT(bucket_key, window_start)
       DO UPDATE SET request_count = request_count + 1`,
    )
    .bind(bucketKey, windowStart)
    .run();

  const row = await db
    .prepare(
      `SELECT request_count FROM rate_limits
       WHERE bucket_key = ? AND window_start = ? LIMIT 1`,
    )
    .bind(bucketKey, windowStart)
    .first<{ request_count: number }>();

  const count = row?.request_count ?? 1;
  return {
    allowed: count <= max,
    remaining: Math.max(0, max - count),
  };
}
