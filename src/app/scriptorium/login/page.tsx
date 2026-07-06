import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";
import { PageHero } from "@/components/layout/page-hero";
import { verifyAdminSessionFromPage } from "@/lib/auth/admin-session";
import { getAdminPath } from "@/lib/env";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ error?: string; next?: string; username?: string; password?: string }>;
}

function LoginFormWrapper({
  adminPath,
  error,
  nextPath,
}: {
  adminPath: string;
  error?: string;
  nextPath: string;
}) {
  return <LoginForm adminPath={adminPath} nextPath={nextPath} error={error} />;
}

export default async function AdminLoginPage({ searchParams }: PageProps) {
  const adminPath = await getAdminPath();
  const { error, next, username, password } = await searchParams;

  // Strip credentials accidentally submitted via GET (mobile autofill / cached forms).
  if (username || password) {
    const params = new URLSearchParams();
    if (error) params.set("error", error);
    if (next && next.startsWith("/")) params.set("next", next);
    const query = params.toString();
    redirect(`/${adminPath}/login${query ? `?${query}` : ""}`);
  }

  if (await verifyAdminSessionFromPage()) {
    redirect(`/${adminPath}`);
  }

  const nextPath =
    next && next.startsWith("/") ? next : `/${adminPath}`;

  return (
    <div className="mx-auto max-w-md space-y-8">
      <PageHero
        centered
        title="Welcome back"
        lead="A quiet room for writing — just you and the words."
      />
      <div className="bubble-card p-6 sm:p-8">
        <Suspense fallback={<p className="text-center text-muted">Loading…</p>}>
          <LoginFormWrapper
            adminPath={adminPath}
            error={error}
            nextPath={nextPath}
          />
        </Suspense>
      </div>
    </div>
  );
}
