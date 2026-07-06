import { redirect } from "next/navigation";
import { EntryEditor } from "@/components/admin/entry-editor";
import { verifyAdminSessionFromPage } from "@/lib/auth/admin-session";
import { getAdminPath } from "@/lib/env";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function NewEntryPage({ searchParams }: PageProps) {
  const adminPath = await getAdminPath();

  if (!(await verifyAdminSessionFromPage())) {
    redirect(`/${adminPath}/login?next=/${adminPath}/new`);
  }

  const { error } = await searchParams;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-bold">New entry</h1>
      </header>
      <EntryEditor error={error} />
    </div>
  );
}
