// __BUILD_ID__ is replaced at build time, so every deployment gets a new cache name.
const CACHE = "el-__BUILD_ID__";
const SHELL = ["./", "./index.html", "./offline.html", "./manifest.json", "./logo.png", "./icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {})); }); // waits; the user chooses when to refresh
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("el-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("message", (e) => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", (e) => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return; // Firebase/imgbb requests are never touched
  if (r.mode === "navigate") { // network-first: new deployments are picked up; cache is only the offline fallback
    e.respondWith(fetch(r).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put("./index.html", cp)); return res; })
      .catch(() => caches.match("./index.html").then((m) => m || caches.match("./offline.html")))); return; }
  if (u.pathname.includes("/assets/")) { // hashed files never change: cache-first
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(r, cp)); return res; }))); return; }
  e.respondWith(fetch(r).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(r, cp)); return res; }).catch(() => caches.match(r)));
});
