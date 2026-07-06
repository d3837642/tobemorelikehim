import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="empty-state space-y-6">
      <div className="mx-auto max-w-md space-y-4 text-center">
        <h1 className="hero-title">You&apos;re between signals</h1>
        <span className="entry-ornament mx-auto" />
        <p className="hero-lead mx-auto">
          Cached pages may still be here. Reconnect when you can, and the latest
          entries will meet you again.
        </p>
      </div>
      <Link
        href="/"
        className="btn-glow inline-flex rounded-full px-5 py-2.5 text-sm font-medium text-accent-foreground"
      >
        Go home
      </Link>
    </div>
  );
}
