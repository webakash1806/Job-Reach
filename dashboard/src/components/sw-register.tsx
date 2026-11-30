"use client";

import { useEffect } from "react";

/** Registers the service worker in production builds only (in dev it would serve stale pages). */
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
