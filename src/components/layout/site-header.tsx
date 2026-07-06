import Link from "next/link";
import { ClosedBookIcon } from "@/components/icons/closed-book-icon";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 glass-panel">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link
          href="/"
          aria-label="Home"
          className="nav-pill inline-flex items-center justify-center p-2.5 text-accent transition hover:text-foreground"
        >
          <ClosedBookIcon className="h-6 w-6" />
        </Link>
        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link href="/search" className="nav-pill px-3 py-2 text-sm text-muted">
            Search
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
