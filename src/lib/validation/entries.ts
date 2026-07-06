import { z } from "zod";

export const slugSchema = z
  .string()
  .min(1, "Slug is required")
  .max(120)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must be lowercase letters, numbers, and hyphens",
  );

export const entryInputSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  slug: slugSchema,
  excerpt: z.string().max(500).optional().default(""),
  contentMd: z.string().max(100_000).optional().default(""),
  status: z.enum(["draft", "published"]),
  coverImageKey: z.string().max(500).nullable().optional(),
});

export type EntryInput = z.infer<typeof entryInputSchema>;

export const searchQuerySchema = z.object({
  q: z.string().min(1).max(100),
});

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

export function buildExcerpt(contentMd: string, maxLength = 200): string {
  const plain = contentMd
    .replace(/^#+\s+/gm, "")
    .replace(/[*_`>#-]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trim()}…`;
}
