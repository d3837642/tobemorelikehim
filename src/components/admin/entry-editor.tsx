"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import { createEntryAction } from "@/lib/admin/entry-actions";
import { slugifyTitle } from "@/lib/validation/entries";

interface EntryEditorProps {
  error?: string | null;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Publishing…" : "Publish entry"}
    </Button>
  );
}

export function EntryEditor({ error }: EntryEditorProps) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [contentMd, setContentMd] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  return (
    <form action={createEntryAction} className="space-y-6">
      {error ? (
        <p className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          value={title}
          onChange={(e) => {
            const value = e.target.value;
            setTitle(value);
            if (!slugTouched) {
              setSlug(slugifyTitle(value));
            }
          }}
          required
          maxLength={200}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          name="slug"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
          required
          pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Content</Label>
        <Textarea
          id="content"
          name="contentMd"
          value={contentMd}
          onChange={(e) => setContentMd(e.target.value)}
          rows={18}
          placeholder="Write your entry…"
        />
      </div>

      <SubmitButton />
    </form>
  );
}
