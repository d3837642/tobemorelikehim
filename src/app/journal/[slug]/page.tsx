import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getEntryBySlug } from "@/lib/db/entries";
import { getEnv } from "@/lib/env";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const env = await getEnv();
  const entry = await getEntryBySlug(env.DB, slug);

  if (!entry) return { title: "Entry not found" };

  return {
    title: entry.title,
    description: entry.excerpt,
  };
}

export default async function JournalEntryPage({ params }: PageProps) {
  const { slug } = await params;
  const env = await getEnv();
  const entry = await getEntryBySlug(env.DB, slug);

  if (!entry) notFound();

  redirect(`/#${slug}`);
}
