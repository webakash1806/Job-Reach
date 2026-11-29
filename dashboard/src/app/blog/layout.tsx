/* eslint-disable @next/next/no-html-link-for-pages -- the home page needs a full page load: its kit scripts run only on a fresh document */
import Link from "next/link";
import { BuiltByCard } from "@/components/built-by";
import { GoogleTagManager } from "@/components/gtm";
import { PublicHeader } from "@/components/public-header";

// Same shell as /privacy: shared header, content, footer with the built-by card.
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <GoogleTagManager />
      <PublicHeader />

      <div className="flex-1">{children}</div>

      <footer className="border-t">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 md:grid-cols-[1fr_auto] md:items-center">
          <div className="grid gap-2">
            <p className="font-medium">Job Outreach</p>
            <p className="max-w-[52ch] text-sm text-muted-foreground">
              Find recruiter emails in LinkedIn hiring posts and send your CV from your own Gmail, on a schedule, with follow-ups that
              stop when someone replies. Free, invite-only.
            </p>
            <div className="flex gap-4 text-sm">
              <a href="/" className="underline underline-offset-4">Home</a>
              <Link href="/privacy" className="underline underline-offset-4">Privacy and security</Link>
            </div>
          </div>
          <BuiltByCard />
        </div>
      </footer>
    </div>
  );
}
