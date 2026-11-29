import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { Mark } from "@/components/brand";
import { BuiltByCard } from "@/components/built-by";
import { GoogleTagManager } from "@/components/gtm";
import { ThemeToggle } from "@/components/theme-toggle";
import { ACCESS_TTL_SEC } from "@/lib/session";
import {
  ABSOLUTE_TTL_DAYS,
  IMAP_CHECK_MINUTES,
  REFRESH_TTL_DAYS,
  SESSION_CLEANUP_DAYS,
  UNCONTACTED_RETENTION_DAYS,
} from "@/lib/policy";

export const metadata: Metadata = {
  title: "Privacy and security | Job Outreach",
  description:
    "Where Job Outreach keeps your passwords and keys, what the extension collects, how long data is kept, and exactly what the inbox check reads.",
};

const UPDATED = "29 November 2026";

const SECTIONS = [
  ["secrets", "Passwords and keys"],
  ["extension", "What the extension collects"],
  ["retention", "How long data is kept"],
  ["inbox", "What the inbox check reads"],
  ["sharing", "Who else sees data"],
  ["controls", "Your controls"],
] as const;

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 border-t pt-10 text-xl font-semibold tracking-tight">
      {children}
    </h2>
  );
}

/** Label / value rows that stack on phones instead of a wide table. */
function Rows({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y rounded-lg border">
      {rows.map(([k, v]) => (
        <div key={k} className="grid gap-1 p-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
          <dt className="text-sm font-medium">{k}</dt>
          <dd className="text-sm text-muted-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const Code = ({ children }: { children: React.ReactNode }) => (
  <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground">{children}</code>
);

export default function PrivacyPage() {
  return (
    <div className="min-h-[100dvh] bg-background">
      <GoogleTagManager />
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
          <Link href="/" className="flex items-center gap-2 font-medium tracking-tight">
            <Mark />
            Job Outreach
          </Link>
          <div className="flex items-center gap-1">
            <Link href="/" className="flex items-center gap-1.5 px-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeftIcon className="size-4" />
              Home
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-10 lg:grid-cols-[1fr_13rem] lg:py-14">
        <main className="grid min-w-0 gap-6 [&_p]:max-w-[68ch] [&_p]:leading-relaxed">
          <div className="grid gap-3">
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Privacy and security</h1>
            <p className="text-muted-foreground">
              Job Outreach asks for an email app password and reads LinkedIn posts in your browser. This page says exactly where those secrets
              are kept, what is collected, how long it stays, and what the inbox check can and cannot see. Last updated {UPDATED}.
            </p>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              ["App passwords are encrypted", "AES-256-GCM. The key is a server secret, never stored in the database."],
              ["The inbox check reads 3 header lines", "Only replies to emails this app sent count. No subjects, no bodies."],
              [`Unused emails go after ${UNCONTACTED_RETENTION_DAYS} days`, "Collected addresses you never emailed are deleted automatically."],
              ["Nothing is sold or shared", "No ads. Mail goes from your own account, through your own provider."],
            ].map(([t, d]) => (
              <li key={t} className="rounded-lg border p-4">
                <p className="text-sm font-medium">{t}</p>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </li>
            ))}
          </ul>

          <H2 id="secrets">Passwords and keys</H2>
          <p>
            The encryption key is an environment secret on the server (<Code>ENCRYPTION_KEY</Code>), set when the app is deployed. It is not in
            the database, the code or the GitHub repository, and it is not a managed cloud KMS. A copy of the database alone cannot be
            decrypted; someone who controls the server itself could.
          </p>
          <Rows
            rows={[
              ["Email app password (SMTP and IMAP)", <>Encrypted with AES-256-GCM before it is saved, with a fresh random IV each time. Decrypted in memory only when an email is sent or the inbox is checked. Never shown again in the dashboard.</>],
              ["Your sign-in password", <>Stored only as a bcrypt hash. It cannot be turned back into the password, by anyone, including the admin.</>],
              ["Sign-in sessions", <>A {Math.round(ACCESS_TTL_SEC / 60)}-minute token signed with a second server secret (<Code>JWT_SECRET</Code>), plus a refresh token that is replaced on every use. The database keeps only a SHA-256 hash of it. Reusing an old refresh token ends that session.</>],
              ["Extension API key", <>Stored as is, because the dashboard must recognise it. It can only add contacts to your account. Regenerate it in Settings and the old key stops working.</>],
              ["Your CV files", <>Kept in the app&apos;s MongoDB database and only downloadable by you, signed in. On MongoDB Atlas, storage is encrypted at rest by Atlas.</>],
              ["In transit", <>The dashboard is served over HTTPS. Connections to MongoDB Atlas use TLS, and so do connections to your mail provider when it supports it (Gmail always does).</>],
            ]}
          />

          <H2 id="extension">What the extension collects</H2>
          <p>
            The extension only runs on LinkedIn post search results in your own signed-in browser, at a human scrolling pace. From a post that
            contains an email address it keeps:
          </p>
          <Rows
            rows={[
              ["Saved", <>The email addresses written in the post, the poster&apos;s name and headline company, the post link, your search keyword, and the first 600 characters of the post text so you can see the context later.</>],
              ["Not read", <>Your LinkedIn messages, profile, connections, cookies or password, and any site other than linkedin.com. Posts mentioning words you chose to skip are passed over without saving anything.</>],
              ["Stored where", <>Sent to your dashboard with your API key. A local copy stays in the extension&apos;s own browser storage until you press Clear list.</>],
            ]}
          />

          <H2 id="retention">How long data is kept</H2>
          <Rows
            rows={[
              ["Collected emails you never emailed", <>Deleted automatically {UNCONTACTED_RETENTION_DAYS} days after they were collected.</>],
              ["People you emailed", <>Kept until you delete them. This record is what stops anyone getting the same email twice.</>],
              ["Sent list", <>A record of each email sent (address, subject, time) is kept for your history, also after you delete the contact. It is removed with your account.</>],
              ["CVs, templates, campaigns", "Kept until you delete them."],
              ["Sign-in sessions", <>End after {REFRESH_TTL_DAYS} days without use and after {ABSOLUTE_TTL_DAYS} days at most. Records are removed {SESSION_CLEANUP_DAYS} days later. Signing a device out works immediately.</>],
              ["Emails in your inbox", "Never copied or stored. See the next section."],
              ["Your account", "When the admin deletes an account, its contacts, history, CVs, templates, campaigns and sessions are deleted with it."],
            ]}
          />

          <H2 id="inbox">What the inbox check reads</H2>
          <p>
            Reply detection is off until you switch it on in Settings. When it is on, the worker connects to your mailbox every{" "}
            {IMAP_CHECK_MINUTES} minutes and:
          </p>
          <ul className="grid gap-2 text-muted-foreground [&>li]:max-w-[68ch] [&>li]:pl-5 [&>li]:-indent-5">
            <li>• opens only the Inbox, read-only, so nothing is marked as read, moved or deleted;</li>
            <li>• looks only at messages that arrived since its last check (14 days back on the first check);</li>
            <li>
              • downloads three header lines per message: <Code>From</Code>, <Code>In-Reply-To</Code> and <Code>References</Code>. It never
              downloads subjects, message bodies or attachments;
            </li>
            <li>
              • counts a message only when those headers point at an email this app sent for one of your campaigns. Everything else is skipped
              and forgotten;
            </li>
            <li>• saves one thing for a match: that contact is marked Replied (or Bounced for a delivery failure), and their follow-ups stop.</li>
          </ul>
          <p className="text-sm text-muted-foreground">
            Because it only follows campaign threads, a recruiter who writes to you in a brand-new email is not detected. Mark them Replied
            yourself on the Contacts page. The Test connection button in Settings only reads the message count.
          </p>

          <H2 id="sharing">Who else sees data</H2>
          <Rows
            rows={[
              ["Your email provider", "Emails are sent through the SMTP account you add, from your own address, exactly as if you sent them yourself."],
              ["The database host", "Data is stored in the app's MongoDB database (MongoDB Atlas)."],
              ["Google Tag Manager", "Counts visits on the public home, sign-in and this page only. It is never loaded inside the dashboard, so contacts, emails and record ids are not sent to Google."],
              ["Anyone else", "Nobody. There are no ads, no data sales and no other third-party services."],
            ]}
          />

          <H2 id="controls">Your controls</H2>
          <ul className="grid gap-2 text-muted-foreground [&>li]:max-w-[68ch] [&>li]:pl-5 [&>li]:-indent-5">
            <li>• Delete any contact, CV, template or finished campaign from the dashboard.</li>
            <li>• Turn reply detection off in Settings, Reply detection. The worker stops connecting to your inbox.</li>
            <li>• See every signed-in device in Settings, Security, and sign out any of them, or all.</li>
            <li>• Revoke the app password in your Google account at any time. The app can then no longer send or check mail.</li>
            <li>• Regenerate the extension API key in Settings, or ask the admin to delete your account and everything in it.</li>
          </ul>
        </main>

        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24 grid gap-1 text-sm">
            <p className="mb-1 font-medium">On this page</p>
            {SECTIONS.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="py-1 text-muted-foreground hover:text-foreground">
                {label}
              </a>
            ))}
          </nav>
        </aside>
      </div>

      <footer className="border-t">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 md:grid-cols-[1fr_auto] md:items-center">
          <div className="grid gap-2">
            <p className="font-medium">Questions about your data?</p>
            <p className="max-w-[52ch] text-sm text-muted-foreground">
              Ask the admin who made your account, or message the developer on LinkedIn. The source code is public on GitHub, so every
              statement on this page can be checked.
            </p>
            <Link href="/login" className="w-fit text-sm underline underline-offset-4">Sign in</Link>
          </div>
          <BuiltByCard />
        </div>
      </footer>
    </div>
  );
}
