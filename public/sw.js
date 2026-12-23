// Keeps one small page of emergency numbers and guides on the device, and shows
// it when a page can't be loaded. Nothing else is stored or changed.
const CACHE = "emergency-v1";
const PAGE = "/offline";
const REFRESH_AFTER = 24 * 60 * 60 * 1000;
const SLOW = 6000;

async function save() {
  const response = await fetch(PAGE, { cache: "no-store" });
  if (!response.ok) throw new Error(`${PAGE} answered ${response.status}`);
  const cache = await caches.open(CACHE);
  const headers = new Headers(response.headers);
  headers.set("x-saved-at", String(Date.now()));
  await cache.put(PAGE, new Response(await response.blob(), { headers }));
}

async function refreshIfOld() {
  const saved = await caches.match(PAGE);
  const age = Date.now() - Number(saved?.headers.get("x-saved-at") ?? 0);
  if (age > REFRESH_AFTER) await save();
}

async function load(request) {
  // People open the disaster pages when the network is at its worst, so those
  // also fall back when the site is slow or failing, not only when it's gone.
  const urgent = new URL(request.url).pathname.startsWith("/disaster");
  try {
    const response = await fetch(
      request,
      urgent ? { signal: AbortSignal.timeout(SLOW) } : undefined,
    );
    if (urgent && response.status >= 500) throw new Error("Server error");
    return response;
  } catch (error) {
    const saved = await caches.match(PAGE);
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(save().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith("emergency-") && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate" || event.request.method !== "GET") {
    return;
  }
  event.respondWith(load(event.request));
  event.waitUntil(refreshIfOld().catch(() => {}));
});
