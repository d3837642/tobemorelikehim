"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import { Badge } from "@/components/ui/form-controls";
import { Button } from "@/components/ui/button";
import { deleteEntryAction } from "@/lib/admin/entry-actions";
import { formatDate, formatRelative } from "@/lib/utils";
import type { JournalEntrySummary } from "@/types/journal";

function DeleteButton({ title }: { title: string }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="danger"
      size="sm"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(`Delete "${title}" permanently?`)) {
          e.preventDefault();
        }
      }}
    >
      {pending ? "Deleting…" : "Delete"}
    </Button>
  );
}

export function AdminEntryList({
  entries,
}: {
  entries: JournalEntrySummary[];
  adminPath: string;
}) {
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center">
        <p className="text-lg text-foreground">No entries yet</p>
        <p className="mt-2 text-muted">Create your first journal entry.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <article
          key={entry.id}
          className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-xl font-semibold">{entry.title}</h2>
              {entry.status !== "published" ? (
                <Badge tone="warning">{entry.status}</Badge>
              ) : null}
            </div>
            <p className="text-sm text-muted">
              Updated {formatRelative(entry.updatedAt)}
              {entry.publishedAt
                ? ` · Published ${formatDate(entry.publishedAt)}`
                : ""}
            </p>
            {entry.status === "published" ? (
              <Link
                href={`/#${entry.slug}`}
                className="text-sm text-accent hover:underline"
              >
                View on site →
              </Link>
            ) : null}
          </div>
          <form action={deleteEntryAction}>
            <input type="hidden" name="id" value={entry.id} />
            <DeleteButton title={entry.title} />
          </form>
        </article>
      ))}
    </div>
  );
}
