import type { JournalEntry } from "@/types/journal";

export function JournalScroll({ entries }: { entries: JournalEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="empty-state">
        <p className="font-serif text-2xl text-foreground">The page is quiet for now</p>
        <p className="mx-auto mt-3 max-w-sm leading-relaxed text-muted">
          When something worth sharing is ready, it will appear here like light through
          morning cloud.
        </p>
      </div>
    );
  }

  return (
    <div className="journal-feed">
      {entries.map((entry) => (
        <section key={entry.id} id={entry.slug} className="journal-page">
          <h2 className="journal-title">{entry.title}</h2>
          <div className="journal-text">{entry.contentMd}</div>
        </section>
      ))}
    </div>
  );
}
