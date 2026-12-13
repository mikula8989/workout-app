const CACHE = "workout-app-v37-technique";
const SHELL = ["./","./technique.html","./index.html","./manifest.json","./icon-192.png","./icon-512.png",
  "./program.json","./program-overrides.json","./gym-overrides.json","./style.css?v=36",
  "./technique.css?v=37","./technique.js?v=37","./app.js?v=37","./adaptive.js?v=26",
  "./v25-runtime.js?v=37","./voice-cues.js?v=33","./gym-journal.js?v=37",
  "./home-ui.js?v=34","./github-sync.js?v=31"];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(async c=>{
    await c.addAll(SHELL);
  }));
});
self.addEventListener("activate", e => e.waitUntil(
  Promise.all([
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("workout-app-")&&k!==CACHE).map(k=>caches.delete(k)))),
    self.clients.claim()
  ])
));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if(url.origin!==location.origin || url.pathname.startsWith(new URL("v2/",self.registration.scope).pathname))return;
  if(url.pathname.endsWith("/technique.html")){
    e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})));
    return;
  }
  const networkFirst =
    e.request.mode === "navigate" ||
    url.pathname.endsWith("/index.html") ||
    url.pathname.endsWith("/app.js") ||
    url.pathname.endsWith("/adaptive.js") ||
    url.pathname.endsWith("/style.css") ||
    url.pathname.endsWith("/program.json") ||
    url.pathname.endsWith("/program-overrides.json") ||
    url.pathname.endsWith("/gym-overrides.json");

  if(networkFirst){
    e.respondWith(
      fetch(e.request).then(r=>{
        const copy=r.clone();
        caches.open(CACHE).then(c=>c.put(e.request,copy));
        return r;
      }).catch(()=>caches.match(e.request))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then(cached=>cached || fetch(e.request)));
});
