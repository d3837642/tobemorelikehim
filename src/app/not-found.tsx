import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty-state space-y-6">
      <div className="mx-auto max-w-md space-y-4 text-center">
        <h1 className="hero-title">This page isn&apos;t here</h1>
        <span className="entry-ornament mx-auto" />
        <p className="hero-lead mx-auto">
          Perhaps it moved, or perhaps you arrived a little early.
        </p>
      </div>
      <Link
        href="/"
        className="btn-glow inline-flex rounded-full px-5 py-2.5 text-sm font-medium text-accent-foreground"
      >
        Return home
      </Link>
    </div>
  );
}
