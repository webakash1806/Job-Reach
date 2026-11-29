import type { MDXComponents } from "mdx/types";

// Element styles for blog posts (no typography plugin: the mapping below is the whole "prose" theme).
const components: MDXComponents = {
  h2: (p) => <h2 className="mt-12 scroll-mt-24 text-2xl font-semibold tracking-tight text-foreground" {...p} />,
  h3: (p) => <h3 className="mt-8 text-lg font-semibold tracking-tight text-foreground" {...p} />,
  p: (p) => <p className="mt-4 leading-7 text-foreground/85" {...p} />,
  ul: (p) => <ul className="mt-4 grid list-disc gap-2 pl-6 leading-7 text-foreground/85 marker:text-muted-foreground" {...p} />,
  ol: (p) => <ol className="mt-4 grid list-decimal gap-2 pl-6 leading-7 text-foreground/85 marker:text-muted-foreground" {...p} />,
  a: (p) => <a className="font-medium text-foreground underline underline-offset-4 hover:text-primary" {...p} />,
  strong: (p) => <strong className="font-semibold text-foreground" {...p} />,
  hr: () => <hr className="my-10 border-border" />,
  blockquote: (p) => <blockquote className="mt-6 rounded-r-lg border-l-4 border-primary/60 bg-muted/40 px-5 py-1 [&>p]:text-foreground/90" {...p} />,
  code: (p) => <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground" {...p} />,
  /** A sample email: subject line on top, body below, styled like a message. Usage: <Email subject="...">body</Email> */
  Email: ({ subject, children }: { subject: string; children: React.ReactNode }) => (
    <figure className="mt-6 overflow-hidden rounded-xl border bg-card shadow-sm">
      <figcaption className="border-b bg-muted/40 px-5 py-3 text-sm">
        <span className="text-muted-foreground">Subject: </span>
        <span className="font-medium text-foreground">{subject}</span>
      </figcaption>
      <div className="px-5 pb-5 [&>p:first-child]:mt-4 [&>p]:mt-3 [&>p]:leading-7">{children}</div>
    </figure>
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
