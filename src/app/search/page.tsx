import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { SearchForm } from "@/components/search/search-form";

export const metadata: Metadata = {
  title: "Search",
  description: "Search journal entries",
};

interface PageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: PageProps) {
  const { q = "" } = await searchParams;

  return (
    <div className="space-y-8">
      <PageHero
        title="Search the journal"
        lead="Find a phrase, a season, or a thought you remember half-waking."
      />
      <SearchForm initialQuery={q} />
    </div>
  );
}
