import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { POSTS } from "@/content/blog/posts";

export const metadata: Metadata = {
  title: "Job search email guides | Job Outreach",
  description:
    "Practical guides for emailing recruiters: cold emails that get replies, follow-ups, staying out of spam, and setting up Gmail for sending.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndex() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 lg:py-16">
      <div className="grid max-w-2xl gap-3">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Guides for emailing recruiters</h1>
        <p className="leading-relaxed text-muted-foreground">
          What to write, when to follow up, and how to make sure your application actually reaches the inbox. Written from running
          real job search campaigns, not from a content calendar.
        </p>
      </div>

      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {POSTS.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/blog/${p.slug}`}
              className="group/post flex h-full flex-col gap-3 rounded-xl border bg-card p-5 transition-colors hover:border-foreground/25 hover:bg-muted/40"
            >
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="rounded-full border px-2 py-0.5 font-medium text-foreground">{p.tag}</span>
                {p.minutes} min read
              </span>
              <span className="text-lg font-semibold leading-snug tracking-tight">{p.title}</span>
              <span className="flex-1 text-sm leading-relaxed text-muted-foreground">{p.description}</span>
              <span className="flex items-center gap-1 text-sm font-medium">
                Read guide
                <ArrowRightIcon className="size-4 transition-transform group-hover/post:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
