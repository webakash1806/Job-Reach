"use client";

import { useEffect } from "react";
import { refreshSession } from "@/lib/api";

// The access token lives 15 minutes (ACCESS_TTL_SEC). Renewing it every 10 means a page change
// never meets an expired token, so it never has to wait on the server's renewal redirect.
const RENEW_EVERY_MS = 10 * 60_000;
const CHUNK_ERROR = /ChunkLoadError|Loading chunk [\w-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed/i;

/**
 * Keeps an open app (a tab, or the installed PWA) working without manual refreshes:
 * - renews the sign-in token before it expires, and right away when the app comes back
 *   to the foreground after a while (phones pause timers in the background);
 * - after a new version is deployed, the old page asks for code files that no longer exist;
 *   when that happens it reloads once to pick up the new version.
 */
export function SessionKeeper() {
  useEffect(() => {
    let last = Date.now();
    const renew = () => {
      last = Date.now();
      refreshSession();
    };
    const timer = setInterval(renew, RENEW_EVERY_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - last > RENEW_EVERY_MS) renew();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);

    // ponytail: one reload per minute at most, so a truly broken build cannot loop
    const reloadOnce = (msg: string) => {
      if (!CHUNK_ERROR.test(msg)) return;
      const at = Number(sessionStorage.getItem("jo.chunkReload") || 0);
      if (Date.now() - at < 60_000) return;
      sessionStorage.setItem("jo.chunkReload", String(Date.now()));
      window.location.reload();
    };
    const onError = (e: ErrorEvent) => reloadOnce(`${e.message} ${e.error?.name ?? ""}`);
    const onRejection = (e: PromiseRejectionEvent) => reloadOnce(`${e.reason?.message ?? e.reason} ${e.reason?.name ?? ""}`);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
