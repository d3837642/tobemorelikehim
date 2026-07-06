export type EntryStatus = "draft" | "published";

export interface JournalEntry {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentMd: string;
  status: EntryStatus;
  coverImageKey: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface JournalEntrySummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  status: EntryStatus;
  coverImageKey: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface MediaAsset {
  id: string;
  entryId: string | null;
  r2Key: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface SearchResult {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string | null;
  snippet: string;
}
