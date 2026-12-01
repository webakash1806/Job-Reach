"use client";

import { useEffect } from "react";

/**
 * Loads now, then again every `everyMs` while the page is visible.
 * Hidden page (locked phone, app in the background): no timer, no requests.
 * Back in view or back online: loads straight away and restarts the timer.
 * `background` is true for every load after the first, so callers can fail quietly
 * on a dropped connection and keep the last good data on screen.
 * `load` must be stable (useCallback), or the timer restarts on every render.
 */
export function useAutoRefresh(load: (o: { background: boolean }) => unknown, everyMs: number) {
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = () => {
      clearInterval(timer);
      timer = setInterval(() => load({ background: true }), everyMs);
    };
    const wake = () => {
      if (document.visibilityState !== "visible") return clearInterval(timer);
      load({ background: true });
      start();
    };
    load({ background: false });
    if (document.visibilityState === "visible") start();
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
  }, [load, everyMs]);
}
