import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminEntryList } from "@/components/admin/admin-entry-list";
import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import { verifyAdminSessionFromPage } from "@/lib/auth/admin-session";
import { listAllEntries, getAggregatePageViews } from "@/lib/db/entries";
import { getAdminPath, getEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function ScriptoriumDashboard() {
  const adminPath = await getAdminPath();

  if (!(await verifyAdminSessionFromPage())) {
    redirect(`/${adminPath}/login?next=/${adminPath}`);
  }

  const env = await getEnv();
  const entries = await listAllEntries(env.DB);
  const views = await getAggregatePageViews(env.DB, 7);

  const totalViews = views.reduce((sum, row) => sum + row.viewCount, 0);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <h1 className="hero-title text-3xl sm:text-4xl">Scriptorium</h1>
          <p className="text-muted">Manage journal entries</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AdminLogoutButton adminPath={adminPath} />
          <Link
            href={`/${adminPath}/new`}
            className="inline-flex rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground"
          >
            New entry
          </Link>
        </div>
      </header>

      <section className="bubble-card p-5">
        <h2 className="text-sm font-medium text-muted">Aggregate views (7 days)</h2>
        <p className="mt-1 text-2xl font-semibold">{totalViews}</p>
        <p className="mt-1 text-xs text-muted">
          Counts only — no individual visitor data is stored.
        </p>
      </section>

      <AdminEntryList entries={entries} adminPath={adminPath} />
    </div>
  );
}
