/* v2 caches its own shell and the shared offline diagrams. */
const CACHE = "wa2-cache-2.1.0";
const SHELL = ["./", "./index.html", "./app.js?v=2.1.0", "./style.css?v=2.1.0", "./manifest.webmanifest",
  "../program.json", "../program-overrides.json", "../gym-overrides.json",
  "../technique.html?v=2","../technique.js?v=37", "../technique.css?v=37", "../icon-192.png", "../icon-512.png"];
async function fill(){
  const c = await caches.open(CACHE);
  await Promise.allSettled(SHELL.map(u => c.match(u).then(hit => hit || c.add(u))));
}
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(fill()); });
self.addEventListener("activate", e => e.waitUntil(Promise.all([
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("wa2-") && k !== CACHE).map(k => caches.delete(k)))),
  self.clients.claim()
])));
self.addEventListener("message", e => { if (e.data === "ensure-cache") e.waitUntil(fill()); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const networkFirst = req.mode === "navigate" || /\.(json|js|css|html|webmanifest)$/.test(url.pathname) || url.pathname.endsWith("/");
  if (networkFirst) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })
      .catch(() => caches.match(req, {ignoreSearch: req.mode === "navigate"}).then(hit => hit || caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })));
});
