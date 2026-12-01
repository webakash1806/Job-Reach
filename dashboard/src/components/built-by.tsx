import { ArrowUpRightIcon } from "lucide-react";
import { BUILT_BY } from "@/components/brand";
import { cn } from "@/lib/utils";

// GitHub mark from Simple Icons (CC0). LinkedIn uses the kit's own local logo file:
// no icon CDN, so public pages make no extra third-party requests (see /privacy).
// The landing kit's unlayered CSS styles ".grid", ".group" and "footer p" globally, which beats Tailwind's
// layered utilities, so this card sticks to flex, a named group and divs to look the same on every page.
const GITHUB_PATH = "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";

function ProfileLink({ href, label, handle, icon }: { href: string; label: string; handle: string; icon: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="group/link flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border bg-background px-3 py-2.5 transition-colors hover:border-foreground/25 hover:bg-muted/60 active:translate-y-px"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-card">{icon}</span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block text-sm font-medium text-foreground">{label}</span>
        <span className="block truncate text-xs text-muted-foreground">{handle}</span>
      </span>
      <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-foreground" />
    </a>
  );
}

/** "Built by" card for public footers: a named person behind the tool, before anyone adds an app password. */
export function BuiltByCard({ className }: { className?: string }) {
  const handle = (url: string) => "@" + url.replace(/\/+$/, "").split("/").pop();
  return (
    <div className={cn("flex w-full max-w-sm flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground shadow-sm", className)}>
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background" aria-hidden="true">
          {BUILT_BY.name.slice(0, 1)}
        </span>
        <div className="leading-tight">
          <div className="text-xs text-muted-foreground">Built and maintained by</div>
          <div className="text-base font-semibold text-foreground">{BUILT_BY.name}</div>
        </div>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <ProfileLink
          href={BUILT_BY.github}
          label="GitHub"
          handle={handle(BUILT_BY.github)}
          icon={
            <svg viewBox="0 0 24 24" className="size-4 fill-current text-foreground" aria-hidden="true">
              <path d={GITHUB_PATH} />
            </svg>
          }
        />
        <ProfileLink
          href={BUILT_BY.linkedin}
          label="LinkedIn"
          handle={handle(BUILT_BY.linkedin)}
          // eslint-disable-next-line @next/next/no-img-element -- 16px local SVG, next/image adds nothing
          icon={<img src="/assets/icons/linkedin.svg" alt="" width={16} height={16} className="size-4" />}
        />
      </div>
    </div>
  );
}

/** Small "Built by Akash" pill for page headers; on narrow screens only the avatar shows (the label stays for screen readers). */
export function BuiltByBadge({ className }: { className?: string }) {
  return (
    <a
      href={BUILT_BY.linkedin}
      target="_blank"
      rel="noopener"
      aria-label={`Built by ${BUILT_BY.name}, on LinkedIn`}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-2 rounded-full border bg-background/60 pr-1 pl-1 text-xs text-muted-foreground no-underline transition-colors hover:border-[#3b6cf6]/50 hover:text-foreground sm:pr-3",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-6 items-center justify-center rounded-full bg-linear-to-b from-[#5a86ff] to-[#2d5cf0] text-[11px] font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/.3)]"
      >
        {BUILT_BY.name.slice(0, 1)}
      </span>
      <span className="hidden whitespace-nowrap sm:inline">
        Built by <span className="font-medium text-foreground">{BUILT_BY.name}</span>
      </span>
    </a>
  );
}
