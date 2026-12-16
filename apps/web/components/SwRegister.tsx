"use client";
import { useEffect } from "react";

/** Enregistre le service worker (hors développement) et lui transmet les ressources déjà chargées pour le hors-ligne. */
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then(async (reg) => {
        await navigator.serviceWorker.ready;
        const urls = performance
          .getEntriesByType("resource")
          .map((e) => e.name)
          .filter((u) => u.startsWith(location.origin) && /\/_next\/static\/|\/rules\/|\.woff2$/.test(u));
        (reg.active ?? navigator.serviceWorker.controller)?.postMessage({ type: "precache", urls: [...urls, location.pathname] });
      })
      .catch(() => {});
  }, []);
  return null;
}
