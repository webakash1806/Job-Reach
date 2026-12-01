"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ContactIcon, HouseIcon, MailCheckIcon, MenuIcon, SendIcon, SettingsIcon } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const TABS = [
  { title: "Home", url: "/dashboard", icon: HouseIcon },
  { title: "Contacts", url: "/contacts", icon: ContactIcon },
  { title: "Campaigns", url: "/campaigns", icon: SendIcon },
  { title: "Sent", url: "/sent", icon: MailCheckIcon },
];

// Apple-style glass for the bar and the settings button: see-through, heavy blur with richer colour,
// a soft top-to-bottom sheen, a bright top edge and a faint rim, floating on a shadow
const glass =
  "bg-white/35 dark:bg-black/15 bg-[linear-gradient(180deg,rgb(255_255_255/0.16),rgb(255_255_255/0.04)_55%,rgb(255_255_255/0.07))] backdrop-blur-lg backdrop-saturate-[1.8] ring-1 ring-white/20 dark:ring-white/[0.14] shadow-[inset_0_1px_0_rgb(255_255_255/0.35),inset_0_-1px_0_rgb(255_255_255/0.06),0_12px_32px_-10px_rgb(0_0_0/0.65)]";
const isOn = (pathname: string, url: string) => pathname === url || pathname.startsWith(url + "/");

/**
 * Phone-only floating bar. The current page is a slim labelled pill; the rest are icons.
 * The menu button opens the full sidebar. Settings sits in its own round button to the right
 * and stays an icon (it turns blue on the settings page instead of growing a label).
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const icon = "grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-[color,transform] hover:text-foreground active:scale-90";
  const settingsOn = isOn(pathname, "/settings");

  return (
    <div className="fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2 md:hidden">
      <nav aria-label="Main" className={cn("flex h-12 min-w-0 flex-1 items-center justify-between rounded-full px-1", glass)}>
        {TABS.map((t) => {
          const on = isOn(pathname, t.url);
          return (
            <Link
              key={t.url}
              href={t.url}
              aria-label={t.title}
              aria-current={on ? "page" : undefined}
              className={cn(
                on
                  ? "brand-fill flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-transform active:scale-95"
                  : icon,
              )}
            >
              <t.icon className="size-4" />
              {on && t.title}
            </Link>
          );
        })}
        <button type="button" aria-label="Menu" onClick={() => setOpenMobile(true)} className={icon}>
          <MenuIcon className="size-4" />
        </button>
      </nav>
      <Link
        href="/settings"
        aria-label="Settings"
        aria-current={settingsOn ? "page" : undefined}
        className={cn(
          "grid size-12 shrink-0 place-items-center rounded-full transition-[color,transform] active:scale-90",
          glass,
          settingsOn ? "text-primary" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <SettingsIcon className="size-[18px]" />
      </Link>
    </div>
  );
}
