"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { nanoid } from "nanoid";
import { verifyAdminSessionFromPage } from "@/lib/auth/admin-session";
import { createEntry, deleteEntry, slugExists } from "@/lib/db/entries";
import { getAdminPath, getEnv } from "@/lib/env";
import {
  buildExcerpt,
  entryInputSchema,
  slugifyTitle,
} from "@/lib/validation/entries";

export async function createEntryAction(formData: FormData): Promise<void> {
  const adminPath = await getAdminPath();

  if (!(await verifyAdminSessionFromPage())) {
    redirect(`/${adminPath}/login?next=/${adminPath}/new`);
  }

  const env = await getEnv();

  const title = String(formData.get("title") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  const contentMd = String(formData.get("contentMd") ?? "");
  const slug = slugInput || slugifyTitle(title);

  const parsed = entryInputSchema.safeParse({
    title,
    slug,
    excerpt,
    contentMd,
    status: "published",
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Validation failed";
    redirect(`/${adminPath}/new?error=${encodeURIComponent(message)}`);
  }

  if (await slugExists(env.DB, parsed.data.slug)) {
    redirect(
      `/${adminPath}/new?error=${encodeURIComponent("That slug already exists")}`,
    );
  }

  await createEntry(env.DB, {
    id: nanoid(),
    slug: parsed.data.slug,
    title: parsed.data.title,
    excerpt: parsed.data.excerpt || buildExcerpt(parsed.data.contentMd),
    contentMd: parsed.data.contentMd,
    status: "published",
    coverImageKey: null,
    now: new Date().toISOString(),
  });

  revalidatePath("/");
  revalidatePath(`/${adminPath}`);
  redirect(`/${adminPath}`);
}

export async function deleteEntryAction(formData: FormData): Promise<void> {
  const adminPath = await getAdminPath();

  if (!(await verifyAdminSessionFromPage())) {
    redirect(`/${adminPath}/login`);
  }

  const env = await getEnv();
  const id = String(formData.get("id") ?? "");
  if (id) {
    await deleteEntry(env.DB, id);
  }

  revalidatePath("/");
  revalidatePath(`/${adminPath}`);
  redirect(`/${adminPath}`);
}
