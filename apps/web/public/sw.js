/* ProofGuard — service worker écrit à la main, sans dépendance.
 * - Pages : réseau d'abord, copie en cache, cache si hors ligne.
 * - Fichiers statiques versionnés (_next/static, polices, règles) : cache d'abord.
 * - N'intercepte jamais /api/ ni les requêtes vers d'autres domaines.
 */
const VERSION = "pg-v1";
const SHELL = ["/", "/verifier", "/verifier/lien", "/verifier/numero", "/en", "/en/check", "/en/check/link", "/en/check/number", "/rules/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => Promise.allSettled(SHELL.map((u) => cache.add(u)))).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

// La page transmet les ressources déjà chargées (JS, worker, polices) pour qu'elles soient disponibles hors ligne.
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "precache" || !Array.isArray(data.urls)) return;
  const urls = data.urls.filter((u) => typeof u === "string" && (u.startsWith("/") || u.startsWith(self.location.origin))).slice(0, 200);
  event.waitUntil(caches.open(VERSION).then((cache) => Promise.allSettled(urls.map((u) => cache.add(u)))));
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  const immutable = url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/rules/") || /\.(woff2|png|svg)$/.test(url.pathname);
  if (immutable) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(VERSION).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match(url.pathname.startsWith("/en") ? "/en/check" : "/verifier")),
        ),
    );
  }
});
