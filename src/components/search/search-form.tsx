"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import type { SearchResult } from "@/types/journal";

export function SearchForm({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(Boolean(initialQuery));
  const [searched, setSearched] = useState(Boolean(initialQuery));

  useEffect(() => {
    if (!initialQuery) return;

    const controller = new AbortController();

    fetch(`/api/search?q=${encodeURIComponent(initialQuery)}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        const payload = data as { results?: SearchResult[] };
        setResults(payload.results ?? []);
        setSearched(true);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [initialQuery]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    window.history.replaceState(null, "", `/search?q=${encodeURIComponent(trimmed)}`);
    setLoading(true);
    setSearched(true);

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
      const data = (await response.json()) as { results?: SearchResult[] };
      setResults(data.results ?? []);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bubble-card flex flex-col gap-3 p-3 sm:flex-row"
      >
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search journal entries…"
          aria-label="Search journal entries"
          className="border-0 bg-transparent shadow-none focus:ring-0"
        />
        <Button type="submit" className="shrink-0 sm:px-6">
          Search
        </Button>
      </form>

      {loading ? <p className="text-muted">Searching…</p> : null}

      {!loading && searched && results.length === 0 ? (
        <p className="text-muted">Nothing matched — try a simpler phrase.</p>
      ) : null}

      <div className="space-y-4">
        {results.map((result) => (
          <article key={result.id} className="bubble-card p-5 sm:p-6">
            <Link href={`/#${result.slug}`} className="block space-y-2">
              <h2 className="font-serif text-xl font-semibold text-foreground transition hover:text-accent">
                {result.title}
              </h2>
              <p
                className="text-sm leading-relaxed text-muted [&_mark]:rounded [&_mark]:bg-accent-soft [&_mark]:px-1"
                dangerouslySetInnerHTML={{ __html: result.snippet }}
              />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
