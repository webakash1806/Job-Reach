// The blog's post list. Add a post: write <slug>.mdx next to this file and add its entry here (newest first).
export type Post = { slug: string; title: string; description: string; date: string; minutes: number; tag: string };

export const POSTS: Post[] = [
  {
    slug: "cold-email-to-recruiter",
    title: "How to write a cold email to a recruiter that gets a reply",
    description:
      "A recruiter reads your email in about ten seconds. Here is what to put in the subject, the first line and the ask, with three full examples you can adapt.",
    date: "2026-11-29",
    minutes: 8,
    tag: "Writing",
  },
  {
    slug: "follow-up-email-after-no-reply",
    title: "How to follow up on a job application email when nobody replies",
    description:
      "When to send a follow-up, how many to send, why it should be a reply in the same thread, and short templates that add something instead of just bumping.",
    date: "2026-11-29",
    minutes: 7,
    tag: "Follow-ups",
  },
  {
    slug: "job-emails-spam-folder",
    title: "How to keep your job application emails out of the spam folder",
    description:
      "Why application emails land in spam, and the habits that keep them in the inbox: sending limits, pacing, authentication, attachments and wording.",
    date: "2026-11-29",
    minutes: 9,
    tag: "Deliverability",
  },
  {
    slug: "gmail-app-password-smtp",
    title: "Gmail app passwords: how to send email from an app with Gmail SMTP",
    description:
      "Step by step: turn on 2-Step Verification, create an app password, and connect Gmail SMTP and IMAP. Plus fixes for the errors people hit most.",
    date: "2026-11-29",
    minutes: 6,
    tag: "Setup",
  },
  {
    slug: "email-recruiter-or-apply-online",
    title: "Email the recruiter or click Apply? When a direct email works better",
    description:
      "Job portals and direct emails both work, for different roles. How to tell which one a job wants, how to find posts that ask for email, and what to send.",
    date: "2026-11-29",
    minutes: 7,
    tag: "Strategy",
  },
];

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug);

export const fmtDate = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
