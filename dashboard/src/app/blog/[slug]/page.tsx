/* eslint-disable @next/next/no-html-link-for-pages -- the home page needs a full page load: its kit scripts run only on a fresh document */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { BLUE, BUILT_BY } from "@/components/brand";
import { fmtDate, getPost, POSTS } from "@/content/blog/posts";
import { siteUrl } from "@/lib/site-url";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: `${post.title} | Job Outreach`,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    authors: [{ name: BUILT_BY.name, url: BUILT_BY.linkedin }],
    openGraph: { type: "article", title: post.title, description: post.description, publishedTime: post.date },
    twitter: { card: "summary", title: post.title, description: post.description },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { default: Body } = await import(`@/content/blog/${slug}.mdx`);
  const site = await siteUrl();
  const more = POSTS.filter((p) => p.slug !== slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Person", name: BUILT_BY.name, url: BUILT_BY.linkedin, sameAs: [BUILT_BY.github, BUILT_BY.linkedin] },
    publisher: { "@type": "Organization", name: "Job Outreach", url: site },
    mainEntityOfPage: `${site}/blog/${post.slug}`,
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 lg:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article className="mx-auto max-w-[68ch]">
        <Link href="/blog" className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon className="size-4" />
          All guides
        </Link>
        <header className="mt-6 grid gap-4 border-b pb-8">
          <span className="w-fit rounded-full border px-2 py-0.5 text-xs font-medium">{post.tag}</span>
          <h1 className="text-3xl font-semibold leading-tight tracking-tight md:text-4xl">{post.title}</h1>
          <p className="text-lg leading-relaxed text-muted-foreground">{post.description}</p>
          <p className="text-sm text-muted-foreground">
            By <a href={BUILT_BY.linkedin} target="_blank" rel="noopener" className="font-medium text-foreground hover:underline">{BUILT_BY.name}</a>
            {" · "}
            <time dateTime={post.date}>{fmtDate(post.date)}</time>
            {" · "}
            {post.minutes} min read
          </p>
        </header>

        <div className="pb-4">
          <Body />
        </div>

        <aside className="mt-12 rounded-xl border bg-card p-6">
          <p className="font-semibold">Send this kind of email without the busywork</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Job Outreach collects recruiter emails from LinkedIn hiring posts, sends your CV from your own Gmail at a human pace, and
            follows up in the same thread until someone replies. It is free and invite-only to keep it free of spam.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <a href="/" className={cn("inline-flex h-10 items-center rounded-lg px-4 font-medium transition-[filter,transform] hover:brightness-110 active:translate-y-px", BLUE)}>See how it works</a>
            <Link href="/login" className="inline-flex h-10 items-center rounded-lg border bg-background px-4 font-medium transition-colors hover:bg-muted active:translate-y-px">Request an account</Link>
          </div>
        </aside>
      </article>

      <section className="mx-auto mt-14 max-w-[68ch] border-t pt-10" aria-labelledby="more-h">
        <h2 id="more-h" className="text-lg font-semibold tracking-tight">More guides</h2>
        <ul className="mt-4 grid gap-3">
          {more.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="block rounded-lg border p-4 transition-colors hover:bg-muted/40">
                <span className="block font-medium">{p.title}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{p.minutes} min read</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
