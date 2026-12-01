"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import {
  ArrowRightIcon,
  BellIcon,
  BriefcaseIcon,
  CheckIcon,
  FlameIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  NotebookPenIcon,
  InboxIcon,
  MailIcon,
  MegaphoneIcon,
  MessageSquareReplyIcon,
  RefreshCwIcon,
} from "lucide-react";
import { EmptyState, StatusBadge } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { api, fmtRelative } from "@/lib/api";
import { useAutoRefresh } from "@/lib/use-auto-refresh";
import { shareTicks, shortCount } from "@/lib/ticks";
import { cn } from "@/lib/utils";

type Stats = {
  total: number;
  new: number;
  sent: number;
  replied: number;
  bounced: number;
  stages: Record<Stage, number>;
  unstaged: number;
  applications: Application[];
  queued: number;
  failedToday: number;
  sentToday: number;
  days: { day: string; sent: number }[];
  history: { date: string; sent: number }[];
  recent: { _id: string; email: string; name?: string; keyword?: string; createdAt: string; status: string }[];
  imap: { enabled: boolean; lastCheck?: string; error?: string };
};
type Stage = "applied" | "interview" | "offer" | "rejected";
type Application = { _id: string; email: string; name?: string; company?: string; stage?: string; status: string; replySnippet?: string; notes?: string; updatedAt: string };
type Campaign = { _id: string; name: string; status: "running" | "paused" | "done" | "cancelled"; total: number; counts: Record<string, number>; nextAt: string | null };
type Me = { name: string; email: string; smtp: { hasPassword: boolean }; imap: { enabled: boolean } };
type Extra = { me: Me; campaigns: Campaign[]; templates: number; resumes: number };

const chartConfig = { sent: { label: "Sent", color: "var(--primary)" } } satisfies ChartConfig;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}
const initials = (name?: string, email?: string) =>
  (name || email || "?").replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");

/** "in 3 min" / "now" for the next send */
function until(d?: string | null) {
  if (!d) return null;
  const min = Math.round((new Date(d).getTime() - Date.now()) / 60000);
  if (min <= 0) return "now";
  if (min < 60) return `in ${min} min`;
  const h = Math.round(min / 60);
  return h < 24 ? `in ${h} h` : `in ${Math.round(h / 24)} d`;
}

/** The replies waiting for a stage and the live applications (the stage counts sit in the blue header). */
function Applications({ s }: { s: Stats }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BriefcaseIcon className="size-4 text-muted-foreground" />
          Applications
        </CardTitle>
        <CardDescription>{s.applications.length ? "Replies and jobs in progress" : "Jobs at interview or offer show up here"}</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/contacts">All <ArrowRightIcon /></Link>
          </Button>
        </CardAction>
      </CardHeader>
      {/* minmax(0,1fr): long notes truncate instead of widening the card on phones */}
      <CardContent className="grid grid-cols-[minmax(0,1fr)] gap-5">
        {s.unstaged > 0 && (
          <Link href="/contacts?status=replied" className={cn("flex min-h-11 items-center gap-3 rounded-xl bg-amber-500/10 px-3 py-2 text-sm", tap)}>
            <MessageSquareReplyIcon className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span className="flex-1">
              <span className="font-medium">{s.unstaged} {s.unstaged === 1 ? "reply needs" : "replies need"} a stage.</span>{" "}
              <span className="text-muted-foreground">Mark them Interview, Offer or Rejected.</span>
            </span>
            <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        )}

        {s.applications.length > 0 && (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">
            {s.applications.map((a) => {
              // a reply still at Applied needs the user to move it on
              const st = a.status === "replied" && (!a.stage || a.stage === "applied") ? undefined : stageMeta(a.stage);
              return (
                <li key={a._id}>
                  <Link href={`/contacts?q=${encodeURIComponent(a.email)}`} className="flex min-h-14 items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-accent/50 active:bg-accent">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-background/60 text-xs font-semibold">{initials(a.name, a.email)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {a.name || a.email}
                        {a.company && <span className="font-normal text-muted-foreground"> · {a.company}</span>}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {a.notes ? <NotebookPenIcon className="size-3 shrink-0" /> : null}
                        <span className="truncate">{a.notes || (a.replySnippet ? `“${a.replySnippet}”` : fmtRelative(a.updatedAt))}</span>
                      </p>
                    </div>
                    <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium", st ? st.chip : "border-amber-500/40 text-amber-600 dark:text-amber-400")}>
                      {st ? st.label : "Set stage"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

const STAGES: { key: Stage; label: string; bar: string; chip: string }[] = [
  { key: "applied", label: "Applied", bar: "bg-foreground/35", chip: "border-border text-muted-foreground" },
  { key: "interview", label: "Interview", bar: "bg-primary", chip: "border-primary/40 bg-primary/10 text-primary" },
  { key: "offer", label: "Offer", bar: "bg-emerald-500", chip: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  { key: "rejected", label: "Rejected", bar: "bg-rose-500/70", chip: "border-rose-500/30 text-rose-600 dark:text-rose-400" },
];
const stageMeta = (k?: string) => STAGES.find((x) => x.key === k);

// one press/hover feel for every tappable card on this page
const tap = "transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-foreground/20 active:translate-y-0 active:scale-[0.98]";

const CAMPAIGN_STATE: Record<Campaign["status"], { label: string; dot: string }> = {
  running: { label: "Sending", dot: "bg-emerald-500 animate-pulse" },
  paused: { label: "Paused", dot: "bg-amber-500" },
  done: { label: "Done", dot: "bg-muted-foreground" },
  cancelled: { label: "Cancelled", dot: "bg-destructive" },
};

/** A slim segmented arc: one tick per step, the filled ones in the brand colour. */
function Gauge({ value, of, label }: { value: number; of: number; label: string }) {
  const N = 32;
  const filled = of ? Math.round(Math.min(value / of, 1) * N) : 0;
  return (
    <div className="relative mx-auto mt-3 w-full max-w-[250px]">
      <svg viewBox="0 0 200 108" className="w-full" aria-hidden="true">
        {Array.from({ length: N }, (_, i) => {
          const a = Math.PI + (i / (N - 1)) * Math.PI; // left to right over the top
          const [c, sn] = [Math.cos(a), Math.sin(a)];
          return (
            <line
              key={i}
              x1={100 + c * 76}
              y1={102 + sn * 76}
              x2={100 + c * 94}
              y2={102 + sn * 94}
              strokeWidth={5}
              strokeLinecap="round"
              className={cn("transition-[stroke] duration-500", i < filled ? "stroke-primary" : "stroke-foreground/[0.07]")}
              style={{ transitionDelay: `${i * 20}ms` }}
            />
          );
        })}
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <p className="leading-none">
          <span className="text-[34px] font-normal tracking-tight tabular-nums">{value}</span>
          <span className="ml-1 text-xs text-muted-foreground tabular-nums">/ {of}</span>
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

// panels carry their own fill on the darker page, no border (the phone style)
const panel = "rounded-2xl bg-muted/50 p-4 dark:bg-card";

function GaugeCard({ icon: Icon, title, desc, value, of, label, trio }: { icon: React.ElementType; title: string; desc: string; value: number; of: number; label: string; trio: [string, number][] }) {
  return (
    <section className={panel}>
      <p className="flex items-center gap-1.5 text-sm font-medium">
        <Icon className="size-3.5 text-primary" />
        {title}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
      <Gauge value={value} of={of} label={label} />
      <div className="mt-5 grid grid-cols-3 gap-2">
        {trio.map(([k, v]) => (
          <div key={k} className="text-center">
            <p className="text-lg leading-tight font-normal tabular-nums">{v}</p>
            <p className="text-[11px] text-muted-foreground">{k}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const PHONE_TABS = [
  { id: "apps", label: "Applications" },
  { id: "outreach", label: "Outreach" },
  { id: "campaigns", label: "Campaigns" },
  { id: "recent", label: "Recent" },
] as const;

const SWAP_MS = 3200;
/**
 * Every day in the strip swaps on one shared beat. Each one sets its start from the wall clock
 * when it appears, so a day that redraws (new week, a reload) joins in step with the others.
 */
function useSwapDelays() {
  const [t] = useState(() => Date.now() % SWAP_MS);
  return { first: { animationDelay: `-${t}ms` }, second: { animationDelay: `-${(t + SWAP_MS / 2) % SWAP_MS}ms` } };
}
const SWAP = "motion-safe:animate-[swap_3.2s_ease-in-out_infinite]";

/** One day: its ring (filled to its share of the busiest day) and its count take turns. With reduced motion, just the count. */
function DayRing({ n, pct, light }: { n: number; pct: number; light?: boolean }) {
  const r = 11, c = 2 * Math.PI * r;
  const d = useSwapDelays();
  return (
    <span className="relative grid size-7 place-items-center">
      <span className={cn("absolute inset-0", SWAP, "motion-reduce:hidden")} style={d.first} aria-hidden="true">
        <svg viewBox="0 0 28 28" className="size-7 -rotate-90">
          <circle cx="14" cy="14" r={r} className={cn("fill-none", light ? "stroke-[#2d5cf0]/20" : "stroke-white/20")} strokeWidth="2.5" />
          {pct > 0 && (
            <circle
              cx="14"
              cy="14"
              r={r}
              className={cn("fill-none motion-safe:animate-[ring-fill_.9s_ease-out_both]", light ? "stroke-[#2d5cf0]" : "stroke-white")}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - pct)}
              style={{ "--ring-c": c } as React.CSSProperties}
            />
          )}
        </svg>
      </span>
      <span className={cn("absolute inset-0 grid place-items-center text-sm tabular-nums opacity-0 motion-reduce:opacity-100", light && "font-semibold", SWAP)} style={d.second}>
        {shortCount(n)}
      </span>
    </span>
  );
}

/** The busiest day: a flickering flame and its count take turns, on the same beat as the rings. */
function FlameSwap({ n }: { n: number }) {
  const d = useSwapDelays();
  return (
    <span className="relative grid size-7 place-items-center">
      <span className={cn("grid place-items-center", SWAP, "motion-reduce:hidden")} style={d.first} aria-hidden="true">
        <FlameIcon className="size-6 origin-bottom fill-orange-400 text-orange-500 motion-safe:animate-[flicker_.7s_ease-in-out_infinite]" />
      </span>
      <span className={cn("absolute inset-0 grid place-items-center text-sm font-semibold tabular-nums opacity-0 motion-reduce:opacity-100", SWAP)} style={d.second}>
        {shortCount(n)}
      </span>
    </span>
  );
}

// stage colours that read on the blue header
const STAGE_ON_BLUE: Record<Stage, string> = { applied: "bg-amber-300", interview: "bg-cyan-300", offer: "bg-emerald-400", rejected: "bg-rose-400" };

/**
 * Where every tracked job stands, on the blue header: the total, a straight row of slim ticks
 * coloured stage by stage in proportion to each count, and each stage's count below.
 */
function StageSummary({ s }: { s: Stats }) {
  const N = 40;
  const ticks = shareTicks(STAGES.map((st) => s.stages[st.key]), N);
  const colours = STAGES.flatMap((st, i) => Array<string>(ticks[i]).fill(STAGE_ON_BLUE[st.key]));

  return (
    <section className="mt-3 @4xl:mt-0" aria-label="Applications">
      <div className="flex items-center justify-between">
        <p className="text-xs text-white/70">Applications</p>
        <Link href="/contacts" className="-mr-1 flex min-h-8 items-center gap-0.5 px-1 text-xs text-white/75 transition-colors hover:text-white">
          All <ChevronRightIcon className="size-3.5" />
        </Link>
      </div>
      <div className="mt-1 flex h-8 items-stretch justify-between gap-[3px]" role="img" aria-label={STAGES.map((st) => `${st.label} ${s.stages[st.key]}`).join(", ")}>
        {Array.from({ length: N }, (_, i) => (
          <span
            key={i}
            className={cn("w-full max-w-1.5 rounded-full transition-colors duration-500", colours[i] ?? "bg-black/20", colours[i] && "motion-safe:animate-[tick-shimmer_2.4s_ease-in-out_infinite]")}
            // one wave sweeps left to right: each tick starts a little after the one before
            style={{ transitionDelay: `${i * 15}ms`, animationDelay: `${i * 40}ms` }}
          />
        ))}
      </div>
      {/* the four stages as boxes, each opening its list */}
      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {STAGES.map((st) => (
          <Link
            key={st.key}
            href={`/contacts?stage=${st.key}`}
            className="min-w-0 rounded-xl bg-black/20 px-1 py-2.5 text-center transition-[background-color,transform] hover:bg-black/25 active:scale-95"
          >
            <span className="block text-xl leading-none font-semibold tabular-nums">{shortCount(s.stages[st.key])}</span>
            <span className="mt-1.5 flex items-center justify-center gap-1 text-[11px] tracking-tight text-white/75">
              <span className={cn("size-1.5 shrink-0 rounded-full", STAGE_ON_BLUE[st.key])} />
              <span className="truncate">{st.label}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * Emails sent each day, on the blue header: seven days with today in the fifth slot,
 * arrows step a week at a time through the history.
 */
function WeekStrip({ history }: { history: { date: string; sent: number }[] }) {
  const [back, setBack] = useState(0); // weeks before this one
  const maxBack = Math.max(0, Math.floor((history.length - 5) / 7));
  const sent = new Map(history.map((h) => [h.date, h.sent]));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() + i - 4 - 7 * back);
    return d;
  });
  const counts = days.map((d) => (d > today ? 0 : sent.get(ymd(d)) ?? 0));
  const top = Math.max(...counts); // the busiest day in view gets the flame
  const max = Math.max(1, top);
  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(undefined, o);
  const title = back === 0
    ? `Today, ${fmt(today, { day: "numeric", month: "long", year: "numeric" })}`
    : `${fmt(days[0], { day: "numeric", month: "short" })} – ${fmt(days[6], { day: "numeric", month: "short" })}`;
  const arrow = "grid size-11 @4xl:size-8 place-items-center rounded-full text-white/75 transition-[color,transform] hover:text-white active:scale-90 disabled:opacity-30";

  return (
    <section className="mt-1 @4xl:mt-0 @4xl:flex @4xl:flex-col" aria-label="Emails sent each day">
      <div className="flex items-center justify-between">
        <button type="button" className={arrow} onClick={() => setBack(back + 1)} disabled={back >= maxBack} aria-label="Previous week">
          <ChevronLeftIcon className="size-4" />
        </button>
        <p className="text-sm font-medium">{title}</p>
        <button type="button" className={arrow} onClick={() => setBack(back - 1)} disabled={back === 0} aria-label="Next week">
          <ChevronRightIcon className="size-4" />
        </button>
      </div>
      {/* on wide screens the day grid stretches to the Applications column's height */}
      <div className="grid grid-cols-7 gap-1 rounded-2xl bg-black/20 p-1.5 @4xl:flex-1 @4xl:content-center">
        {days.map((d) => {
          const isToday = d.getTime() === today.getTime();
          const future = d > today;
          const n = sent.get(ymd(d)) ?? 0;
          return (
            <div
              key={ymd(d)}
              aria-label={future ? undefined : `${fmt(d, { weekday: "long" })}: ${n} sent`}
              className={cn("mx-auto flex w-10 flex-col items-center gap-0.5 rounded-full py-2", isToday && "bg-white text-[#2d5cf0] shadow-md shadow-black/20")}
            >
              {/* the date, then the day's three-letter name, then its ring or flame */}
              <span className={cn("text-sm leading-none font-semibold tabular-nums", !isToday && (future ? "text-white/60" : "text-white"))}>{d.getDate()}</span>
              <span className={cn("mb-0.5 text-[11px]", isToday ? "font-medium" : "text-white/65")}>{fmt(d, { weekday: "short" }).slice(0, 3)}</span>
              {future ? (
                <span className="size-7 rounded-full border-[2.5px] border-white/10" aria-hidden="true" />
              ) : n > 0 && n === top ? (
                <FlameSwap n={n} />
              ) : (
                <DayRing n={n} pct={n / max} light={isToday} />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

const PILL = {
  green: "border-emerald-500/50 text-emerald-600 dark:text-emerald-400",
  amber: "border-amber-500/50 text-amber-600 dark:text-amber-400",
  blue: "border-primary/50 text-primary",
  rose: "border-rose-500/50 text-rose-600 dark:text-rose-400",
  muted: "border-foreground/15 text-muted-foreground",
} as const;

/** A friendly smiley for the greeting: no person, so it suits anyone. */
function Avatar() {
  return (
    <svg viewBox="0 0 64 64" className="size-13 shrink-0 drop-shadow-md" aria-hidden="true">
      <defs>
        <radialGradient id="smiley" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset=".55" stopColor="#fcd34d" />
          <stop offset="1" stopColor="#f59e0b" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#smiley)" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
      {/* eyes with a little shine */}
      <ellipse cx="23" cy="27" rx="3.2" ry="4" fill="#3f2a14" />
      <ellipse cx="41" cy="27" rx="3.2" ry="4" fill="#3f2a14" />
      <circle cx="24.2" cy="25.4" r="1.1" fill="#fff" />
      <circle cx="42.2" cy="25.4" r="1.1" fill="#fff" />
      {/* cheeks and smile */}
      <ellipse cx="17" cy="36" rx="4.5" ry="3" fill="#fb7185" opacity=".45" />
      <ellipse cx="47" cy="36" rx="4.5" ry="3" fill="#fb7185" opacity=".45" />
      <path d="M22 38q10 10 20 0" fill="none" stroke="#3f2a14" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** The phone home: greeting and the week of sends, tabs, one gauge, a to-do list, and the reply check. */
function MobileHome({ s, name, replyRate, setupCard, chartCard, campaignsCard, recentCard }: { s: Stats | null; name?: string; replyRate: number; setupCard: React.ReactNode; chartCard: React.ReactNode; campaignsCard: React.ReactNode; recentCard: React.ReactNode }) {
  const [tab, setTab] = useState<(typeof PHONE_TABS)[number]["id"]>("apps");
  if (!s) return <><Skeleton className="h-12 rounded-2xl" /><Skeleton className="h-32 rounded-2xl" /><Skeleton className="h-80 rounded-2xl" /></>;

  const inProgress = s.stages.applied + s.stages.interview + s.stages.offer;
  const todo: { label: string; value: number; unit: string; href: string; pill: string; tone: keyof typeof PILL }[] = [
    { label: "Replies to sort", value: s.unstaged, unit: s.unstaged === 1 ? "reply" : "replies", href: "/contacts?status=replied", ...(s.unstaged ? { pill: "Review", tone: "amber" } : { pill: "All sorted", tone: "green" }) },
    { label: "Scheduled to send", value: s.queued, unit: s.queued === 1 ? "email" : "emails", href: "/sent", ...(s.queued ? { pill: "Sending", tone: "blue" } : { pill: "Idle", tone: "muted" }) },
    { label: "Failed today", value: s.failedToday, unit: s.failedToday === 1 ? "email" : "emails", href: "/sent", ...(s.failedToday ? { pill: "Retry", tone: "rose" } : { pill: "All good", tone: "green" }) },
  ];
  const first = name?.split(" ")[0];
  const hello = { "Good morning": "Morning", "Good afternoon": "Afternoon", "Good evening": "Evening" }[greeting()];
  const imap = !s.imap.enabled ? { label: "Off", dot: "bg-muted-foreground/60", text: "text-muted-foreground" }
    : s.imap.error ? { label: "Error", dot: "bg-destructive", text: "text-destructive" }
    : { label: "Active", dot: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400" };

  return (
    <>
      {/* greeting and the week of sends: one blue block, flush with the top and sides, rounded at the bottom */}
      <div
        className="brand-fill -mx-2.5 -mt-4 rounded-b-3xl !border-0 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 text-white @lg:mx-0 @lg:mt-0 @lg:rounded-3xl @lg:px-6 @lg:pt-5 @lg:pb-5"
        // the button's colours, but deeper at the top and no top highlight: this block meets the screen's top edge
        style={{ backgroundImage: "linear-gradient(to bottom, #2453e8, #4a78fb)", boxShadow: "0 12px 28px -14px rgb(45 92 240 / 0.7)" }}
      >
      <header className="flex items-center gap-3">
        <Avatar />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl leading-tight font-semibold tracking-tight @lg:text-3xl">{hello}{first ? `, ${first}` : ""}!</h1>
          {/* each part stays whole; on the narrowest phones the second part drops to its own line */}
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[13px] text-white/75">
            <span className="flex items-center gap-1 whitespace-nowrap">
              <MailIcon className="size-3" />
              {s.sentToday} sent today
            </span>
            <span aria-hidden="true" className="max-[359px]:hidden">•</span>
            <span className="flex items-center gap-1 whitespace-nowrap">
              <BriefcaseIcon className="size-3" />
              {inProgress} in progress
            </span>
          </p>
        </div>
        <Link href="/contacts?status=replied" aria-label={s.unstaged ? `${s.unstaged} replies need a stage` : "Replies"} className="relative grid size-11 shrink-0 place-items-center transition-transform active:scale-90">
          <BellIcon className="size-5" />
          {s.unstaged > 0 && <span className="absolute top-1.5 right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-semibold text-white ring-2 ring-[#4a78fb]">{s.unstaged}</span>}
        </Link>
      </header>

      {/* wide screens: Applications and the week side by side, equal width and height */}
      <div className="@4xl:mt-5 @4xl:grid @4xl:grid-cols-2 @4xl:gap-8">
        <StageSummary s={s} />
        <WeekStrip history={s.history} />
      </div>
      </div>

      {/* phones: setup sits above the tabs; wide screens: in the side column */}
      {setupCard && <div className="@4xl:hidden">{setupCard}</div>}

      <div className="grid gap-3 @4xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] @4xl:items-start @4xl:gap-4">
      <div className="flex min-w-0 flex-col gap-3">

      {/* tabs */}
      <div role="tablist" aria-label="Dashboard view" className="-mx-2.5 flex gap-1 overflow-x-auto px-2.5 [scrollbar-width:none] @lg:mx-0 @lg:px-0 [&::-webkit-scrollbar]:hidden">
        {PHONE_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "h-8 shrink-0 rounded-full border px-3.5 text-[13px] transition-[color,border-color,transform] active:scale-95",
              tab === t.id ? "border-foreground/25 text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "apps" && (
        <>
          <GaugeCard
            icon={MessageSquareReplyIcon}
            title="Replies"
            desc="Recruiters who wrote back, out of everyone you emailed."
            value={s.replied}
            of={s.sent}
            label={`${replyRate}% reply rate`}
            trio={[["Interview", s.stages.interview], ["Offer", s.stages.offer], ["Rejected", s.stages.rejected]]}
          />
          <Applications s={s} />
        </>
      )}
      {tab === "outreach" && (
        <>
          <GaugeCard
            icon={MailIcon}
            title="Outreach"
            desc="How many of the emails you collected you have written to."
            value={s.sent}
            of={s.total}
            label="Emailed"
            trio={[["Today", s.sentToday], ["In queue", s.queued], ["Bounced", s.bounced]]}
          />
          {chartCard}
        </>
      )}
      {tab === "campaigns" && campaignsCard}
      {tab === "recent" && recentCard}
      </div>

      {/* side column */}
      <div className="flex min-w-0 flex-col gap-3">
      {setupCard && <div className="hidden @container @4xl:block">{setupCard}</div>}

      {/* what needs the user today */}
      <section className={panel}>
        <p className="text-sm font-medium">To do</p>
        <p className="mt-0.5 text-xs text-muted-foreground">What needs you today.</p>
        <ul className="mt-1 grid">
          {todo.map((t) => (
            <li key={t.label}>
              <Link href={t.href} className="flex min-h-14 items-end justify-between gap-3 py-2 transition-opacity active:opacity-70">
                <span>
                  <span className="block text-xs text-muted-foreground">{t.label}</span>
                  <span className="text-xl leading-tight tabular-nums">{t.value}</span>
                  <span className="ml-1 text-xs text-muted-foreground">{t.unit}</span>
                </span>
                <span className={cn("mb-1 shrink-0 rounded-full border px-3 py-0.5 text-xs", PILL[t.tone])}>{t.pill}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* reply check */}
      <Link href="/settings?tab=imap" className={cn(panel, "grid gap-2", tap)}>
        <p className="flex items-center gap-2 text-sm">
          Reply check
          <span className={cn("size-1.5 rounded-full", imap.dot)} />
          <span className={imap.text}>{imap.label}</span>
        </p>
        <p className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="truncate">{s.imap.error ? s.imap.error : s.imap.lastCheck ? `Last checked ${fmtRelative(s.imap.lastCheck)}` : s.imap.enabled ? "First check soon" : "Turn it on to see replies here"}</span>
          <RefreshCwIcon className="size-4 shrink-0" />
        </p>
      </Link>
      </div>
      </div>
    </>
  );
}

export default function DashboardPage() {
  const [s, setS] = useState<Stats | null>(null);
  const [x, setX] = useState<Extra | null>(null);
  const [err, setErr] = useState("");

  // A failed background refresh (phone asleep, connection dropped) keeps the last data and stays quiet;
  // the next success clears any error. Only a failed first load shows the message.
  const load = useCallback(({ background }: { background: boolean }) => {
    api<Stats>(`/api/stats?tz=${new Date().getTimezoneOffset()}`)
      .then((d) => {
        setS(d);
        setErr("");
      })
      .catch((e) => !background && setErr(e.message));
    Promise.all([
      api<Me>("/api/settings"),
      api<{ campaigns: Campaign[] }>("/api/campaigns"),
      api<{ templates: unknown[] }>("/api/templates"),
      api<{ resumes: unknown[] }>("/api/resumes"),
    ])
      .then(([me, c, t, r]) => setX({ me, campaigns: c.campaigns, templates: t.templates.length, resumes: r.resumes.length }))
      .catch(() => {});
  }, []);
  useAutoRefresh(load, 30000);

  const replyRate = s && s.sent ? Math.round((s.replied / s.sent) * 1000) / 10 : 0;
  const active = x?.campaigns.filter((c) => c.status === "running" || c.status === "paused") ?? [];

  // what is left to set up; the card hides once every step is done
  const steps = x && s
    ? [
        { done: x.me.smtp.hasPassword, label: "Connect your email", href: "/settings" },
        { done: x.me.imap.enabled, label: "Turn on reply detection", href: "/settings?tab=imap" },
        { done: x.resumes > 0, label: "Upload your CV", href: "/resumes" },
        { done: x.templates > 0, label: "Write a message", href: "/templates" },
        { done: s.total > 0, label: "Collect emails on LinkedIn", href: "/extension" },
        { done: x.campaigns.length > 0, label: "Start a campaign", href: "/campaigns/new" },
      ]
    : [];
  const doneSteps = steps.filter((st) => st.done).length;


  // cards shown on both the phone and the wide layout
  const setupCard = steps.length > 0 && doneSteps < steps.length && (
        <Card className="gap-4 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base">Finish setting up</CardTitle>
            <CardDescription>{doneSteps} of {steps.length} done. Each step links to where you do it.</CardDescription>
            <div className="mt-2 h-1.5 max-w-xs overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${(doneSteps / steps.length) * 100}%` }} />
            </div>
          </CardHeader>
          {/* phones: one swipeable row, unfinished steps first; wider: a grid */}
          <CardContent className="flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 [scrollbar-width:none] @2xl:grid @2xl:grid-cols-3 @2xl:overflow-visible [&::-webkit-scrollbar]:hidden">
            {[...steps].sort((a, b) => Number(a.done) - Number(b.done)).map((st) => (
              <Link
                key={st.label}
                href={st.href}
                className={cn(
                  "group flex min-h-11 min-w-[72%] shrink-0 snap-start items-center gap-3 rounded-lg bg-background/60 px-3 py-2.5 text-sm transition-colors hover:bg-accent/40 active:scale-[0.98] @2xl:min-w-0",
                  st.done && "text-muted-foreground",
                )}
              >
                <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border", st.done ? "border-primary bg-primary text-primary-foreground" : "border-dashed border-muted-foreground/50")}>
                  {st.done && <CheckIcon className="size-3" />}
                </span>
                <span className={cn("flex-1", st.done && "line-through decoration-muted-foreground/40")}>{st.label}</span>
                {!st.done && <ArrowRightIcon className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />}
              </Link>
            ))}
          </CardContent>
        </Card>
      );
  const chartCard = (
        <Card>
          <CardHeader>
            <CardTitle>Emails sent</CardTitle>
            <CardDescription>Last 14 days</CardDescription>
            {s && (
              <CardAction className="text-right">
                <p className="text-2xl font-semibold tabular-nums">{s.days.reduce((a, d) => a + d.sent, 0)}</p>
                <p className="text-xs text-muted-foreground">in 14 days</p>
              </CardAction>
            )}
          </CardHeader>
          <CardContent>
            {s ? (
              <ChartContainer config={chartConfig} className="h-44 w-full md:h-56">
                <AreaChart data={s.days} margin={{ left: 4, right: 4, top: 8 }}>
                  <defs>
                    <linearGradient id="sentFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-sent)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--color-sent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
                  <ChartTooltip cursor={{ strokeDasharray: "3 3" }} content={<ChartTooltipContent />} />
                  <Area dataKey="sent" type="monotone" stroke="var(--color-sent)" strokeWidth={2} fill="url(#sentFill)" dot={false} activeDot={{ r: 4 }} />
                </AreaChart>
              </ChartContainer>
            ) : (
              <Skeleton className="h-56 w-full" />
            )}
          </CardContent>
        </Card>
  );
  const campaignsCard = (
        <Card>
          <CardHeader>
            <CardTitle>Active campaigns</CardTitle>
            <CardDescription>{active.length ? `${active.length} sending or paused` : "Nothing running right now"}</CardDescription>
            <CardAction>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/campaigns">All <ArrowRightIcon /></Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {!x ? (
              <div className="grid gap-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
            ) : active.length === 0 ? (
              <EmptyState icon={MegaphoneIcon} title="No active campaigns">
                <Link href="/campaigns/new" className="underline underline-offset-4">Start one</Link> to send to the emails you collected.
              </EmptyState>
            ) : (
              <ul className="grid gap-2">
                {active.map((c) => {
                  const sent = (c.counts.sent ?? 0) + (c.counts.replied ?? 0);
                  const total = Math.max(c.total, sent + (c.counts.pending ?? 0) + (c.counts.sending ?? 0) + (c.counts.failed ?? 0));
                  const pct = total ? Math.round((sent / total) * 100) : 0;
                  const st = CAMPAIGN_STATE[c.status];
                  return (
                    <li key={c._id}>
                      <Link href={`/campaigns/${c._id}`} className="grid gap-2 rounded-lg bg-background/60 p-3 transition-colors hover:bg-accent/40">
                        <div className="flex items-center justify-between gap-3">
                          <span className="truncate font-medium">{c.name}</span>
                          <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                            <span className={cn("size-1.5 rounded-full", st.dot)} />
                            {st.label}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                          <span>{sent} of {total} sent</span>
                          <span>{c.status === "running" && c.nextAt ? `Next ${until(c.nextAt)}` : c.counts.failed ? `${c.counts.failed} failed` : `${pct}%`}</span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
  );
  const recentCard = (
        <Card>
          <CardHeader>
            <CardTitle>Recently collected</CardTitle>
            <CardDescription>From the Chrome extension</CardDescription>
            <CardAction>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/contacts">All <ArrowRightIcon /></Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {!s ? (
              <div className="grid gap-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>
            ) : s.recent.length === 0 ? (
              <EmptyState icon={InboxIcon} title="No emails collected yet">
                <Link href="/extension" className="underline underline-offset-4">Install the Chrome extension</Link> and press Start on LinkedIn.
              </EmptyState>
            ) : (
              <ul className="grid @3xl:grid-cols-2 @3xl:gap-x-8">
                {s.recent.map((c) => (
                  <li key={c._id} className="flex items-center gap-3 border-b py-2.5 text-sm last:border-0">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-background/60 text-[11px] font-semibold">{initials(c.name, c.email)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{c.name || c.email}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {c.keyword || "manual"} · {fmtRelative(c.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={c.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
  );

  return (
    <>
      {err && <p className="text-sm text-destructive">{err}</p>}

      {/* one design at every width: an app-style home that spreads into two columns on wide screens */}
      <div className="flex flex-col gap-3 @lg:gap-4 [&_[data-slot=card]]:rounded-2xl [&_[data-slot=card]]:bg-muted/50 dark:[&_[data-slot=card]]:bg-card [&_[data-slot=card]]:ring-0 [&_[data-slot=card-title]]:text-sm">
        <MobileHome s={s} name={x?.me.name} replyRate={replyRate} setupCard={setupCard} chartCard={chartCard} campaignsCard={campaignsCard} recentCard={recentCard} />
      </div>
    </>
  );
}
