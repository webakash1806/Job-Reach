/* eslint-disable @next/next/no-html-link-for-pages -- the home page needs a full page load: its kit scripts run only on a fresh document */
import Link from "next/link";
import { BLUE, Mark } from "@/components/brand";
import { BuiltByBadge } from "@/components/built-by";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

/** Header shared by the public content pages (guides, privacy). */
export function PublicHeader() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <a href="/" className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
          <Mark />
          Job Outreach
        </a>
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/blog" className="rounded-lg px-2 py-1 text-muted-foreground transition-colors hover:text-foreground">Guides</Link>
          <Link href="/privacy" className="hidden rounded-lg px-2 py-1 text-muted-foreground transition-colors hover:text-foreground sm:block">Privacy</Link>
          <BuiltByBadge className="mx-1" />
          <ThemeToggle />
          <Link
            href="/login"
            className={cn("ml-1 inline-flex h-9 items-center rounded-lg px-3.5 font-medium transition-[filter,transform] hover:brightness-110 active:translate-y-px", BLUE)}
          >
            Sign in
          </Link>
        </nav>
      </div>
    </header>
  );
}
