import type { Metadata } from "next";
import { JournalScroll } from "@/components/journal/journal-scroll";
import { listPublishedEntriesFull } from "@/lib/db/entries";
import { getEnv } from "@/lib/env";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: SITE.name,
  description: SITE.description,
};

export default async function HomePage() {
  const env = await getEnv();
  const entries = await listPublishedEntriesFull(env.DB);

  return <JournalScroll entries={entries} />;
}
