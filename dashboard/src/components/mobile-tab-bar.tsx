"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ContactIcon, HouseIcon, MailCheckIcon, MenuIcon, SendIcon } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const TABS = [
  { title: "Home", url: "/dashboard", icon: HouseIcon },
  { title: "Contacts", url: "/contacts", icon: ContactIcon },
  { title: "Campaigns", url: "/campaigns", icon: SendIcon },
  { title: "Sent", url: "/sent", icon: MailCheckIcon },
];

/**
 * Phone-only floating bar. The current page is a slim labelled pill; the rest are icons.
 * The menu button opens the full sidebar for everything else.
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const icon = "grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-[color,transform] hover:text-foreground active:scale-90";

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex h-12 items-center justify-between rounded-full bg-card/90 px-1 shadow-lg shadow-black/40 ring-1 ring-black/5 backdrop-blur-xl md:hidden dark:bg-black/85 dark:ring-white/[0.08]"
    >
      {TABS.map((t) => {
        const on = pathname === t.url || pathname.startsWith(t.url + "/");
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
  );
}
