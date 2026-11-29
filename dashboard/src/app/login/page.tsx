"use client";
/* eslint-disable @next/next/no-html-link-for-pages -- the landing page at / needs a full page load: its kit scripts and start-up script run only on a fresh document */
/* eslint-disable @next/next/no-img-element -- 16px local brand SVGs, next/image adds nothing */

import { useState } from "react";
import { ArrowLeftIcon, ArrowUpRightIcon, EyeIcon, EyeOffIcon, Loader2Icon, LockKeyholeIcon, MailIcon, ShieldCheckIcon } from "lucide-react";
import { BUILT_BY } from "@/components/brand";
import { GoogleTagManager } from "@/components/gtm";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

// Where to ask for an account (WhatsApp only). Shown on purpose: sign-up is invite-only.
const WHATSAPP = {
  display: "+91 62072 34759",
  url: "https://wa.me/916207234759?text=" + encodeURIComponent("Hi, I would like a Job Outreach account."),
};
// WhatsApp logo from Simple Icons (CC0)
const WHATSAPP_PATH = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

// The home page's one action colour: blue gradient, light top edge, soft blue glow.
const BLUE =
  "bg-[linear-gradient(180deg,#5a86ff,#2d5cf0)] text-white border border-white/20 shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_8px_22px_-10px_rgb(45_92_240/0.85)]";

function Mark({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <rect x="3" y="10" width="18" height="4" rx="1" />
      <rect x="3" y="16" width="18" height="4" rx="1" />
    </svg>
  );
}

/** The tilted blue serif word from the home page hero ("your CV"). */
function Sticker({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-block -rotate-3 align-baseline", className)}>
      <span className={cn("inline-block rounded-[0.4em] px-[0.3em] pb-[0.1em] font-[family-name:var(--font-sticker)] font-normal italic leading-none tracking-normal", BLUE)}>
        {children}
      </span>
    </span>
  );
}

/** Floating chip like the ones under the hero headline. */
function Chip({ children, className, blue }: { children: React.ReactNode; className?: string; blue?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium shadow-[0_10px_30px_-12px_rgb(0_0_0/0.6)]",
        blue ? BLUE : "border border-white/15 bg-zinc-100 text-zinc-900",
        className
      )}
    >
      {children}
    </span>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/api/auth/login", { method: "POST", json: { email, password } });
      // go back to the page that asked for sign-in (same-site paths only)
      const next = new URLSearchParams(window.location.search).get("next") || "";
      const safe = next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") && !next.startsWith("/api/auth/");
      window.location.href = safe ? next : "/dashboard";
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-[100dvh] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <GoogleTagManager />

      {/* form side */}
      <section className="flex flex-col px-5 py-6 sm:px-10 sm:py-8">
        <div className="flex items-center justify-between">
          <a href="/" className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
            <Mark />
            Job Outreach
          </a>
          <a href="/" className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeftIcon className="size-4" />
            Home
          </a>
        </div>

        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
          <h1 className="text-[40px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-5xl">
            Welcome <Sticker className="ml-0.5 text-[1.05em]">back</Sticker>
          </h1>
          <p className="mt-4 text-[15px] text-muted-foreground">Sign in with the account your admin created for you.</p>

          <form onSubmit={submit} className="mt-8 grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" required className="h-11 rounded-lg" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" required className="h-11 rounded-lg pr-11" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground">
                  {show ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                </button>
              </div>
            </div>
            {error && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className={cn(
                "inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium transition-[filter,transform] hover:brightness-110 active:translate-y-px disabled:opacity-70",
                BLUE
              )}
            >
              {loading && <Loader2Icon className="size-4 animate-spin" />}
              Sign in
            </button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <LockKeyholeIcon className="size-3.5" />
              Your password is never stored, only a one-way bcrypt hash.
            </p>
          </form>

          {/* how to get an account, and why there is no open sign-up */}
          <div className="mt-8 rounded-xl border bg-card p-5">
            <p className="font-medium">Don&apos;t have an account?</p>
            <p className="mt-1 text-sm text-muted-foreground">Message on WhatsApp and an account will be set up for you. Messages only, no calls.</p>
            <a
              href={WHATSAPP.url}
              target="_blank"
              rel="noopener"
              className="group/wa mt-4 flex items-center gap-3 rounded-lg border bg-background px-3 py-2.5 transition-colors hover:border-[#25D366]/50 hover:bg-[#25D366]/[0.06]"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-[#25D366] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]">
                <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                  <path d={WHATSAPP_PATH} />
                </svg>
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-xs text-muted-foreground">WhatsApp</span>
                <span className="block font-medium tabular-nums tracking-wide">{WHATSAPP.display}</span>
              </span>
              <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover/wa:-translate-y-0.5 group-hover/wa:translate-x-0.5" />
            </a>
            <div className="mt-4 flex gap-2.5 border-t pt-4 text-sm text-muted-foreground">
              <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-foreground" />
              <p>
                <span className="font-medium text-foreground">Why accounts are invite-only.</span> Every account can send real emails in bulk.
                Open sign-up would let spammers misuse it, which gets sending addresses blocked and hurts delivery for every genuine job
                seeker using it. A quick check before each account keeps it free and trusted.
              </p>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Free to use. <a href="/privacy" className="underline underline-offset-4 hover:text-foreground">How your data is kept safe</a>. Built by {BUILT_BY.name} (
          <a href={BUILT_BY.github} target="_blank" rel="noopener" className="underline underline-offset-4 hover:text-foreground">GitHub</a>,{" "}
          <a href={BUILT_BY.linkedin} target="_blank" rel="noopener" className="underline underline-offset-4 hover:text-foreground">LinkedIn</a>)
        </p>
      </section>

      {/* brand side: a small version of the home page hero */}
      <aside className="relative hidden overflow-hidden border-l border-white/10 bg-[#0a0a0a] text-zinc-50 lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-12 lg:py-14">
        {/* the hero's grid and blue light */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(75%_65%_at_50%_40%,black,transparent)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(55%_60%_at_50%_100%,rgb(45_92_240/0.35),transparent_70%)]" />

        <div className="relative flex w-full max-w-lg flex-col items-center text-center">
          <h2 className="text-[clamp(56px,7vw,96px)] font-semibold uppercase leading-[0.9] tracking-[-0.05em]">Send</h2>
          <Sticker className="-mt-2 text-[clamp(40px,4.6vw,62px)]">your CV</Sticker>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Chip blue className="-rotate-3">
              <MailIcon className="size-4" />7 replies
            </Chip>
            <Chip className="rotate-2">
              <img src="/assets/icons/linkedin.svg" alt="" width={16} height={16} className="size-4" />
              142 recruiters found
            </Chip>
            <Chip className="-rotate-1">
              <img src="/assets/icons/gmail.svg" alt="" width={16} height={16} className="size-4" />
              Sent from your Gmail
            </Chip>
          </div>

          {/* a campaign card, the way the dashboard shows it */}
          <div className="mt-10 w-full max-w-sm rounded-2xl border border-white/10 bg-zinc-900/80 p-4 text-left shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)] backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-white text-zinc-900">
                  <Mark className="size-4" />
                </span>
                <span className="leading-tight">
                  <span className="block text-sm font-medium">React roles</span>
                  <span className="block text-xs text-zinc-400">Campaign, day 2</span>
                </span>
              </div>
              <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs">
                <span className="size-1.5 animate-pulse rounded-full bg-[#5a86ff]" />
                Sending
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {[
                ["Queued", "142", false],
                ["Sent", "86", false],
                ["Replied", "7", true],
              ].map(([k, v, hot]) => (
                <div key={k as string} className={cn("rounded-xl px-3 py-2.5", hot ? BLUE : "border border-white/10 bg-white/[0.03]")}>
                  <div className={cn("text-xs", hot ? "text-white/80" : "text-zinc-400")}>{k}</div>
                  <div className="mt-1 text-2xl font-semibold tabular-nums">{v}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-zinc-400">No reply in 3 days? The follow-up goes out in the same thread.</p>
          </div>
        </div>
      </aside>
    </main>
  );
}
