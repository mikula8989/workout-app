/* Treniruotės v2 service worker.
   Scope: /workout-app/v2/. Caches v2 files plus the shared program data and images from the parent folder.
   Note: the v1 worker deletes caches it does not know when it updates, so the page asks this worker
   to re-check ("ensure-cache") on every start and missing files are re-cached. */
const CACHE = "wa2-cache-2.0.0";
const SHELL = ["./", "./index.html", "./app.js?v=2.0.0", "./style.css?v=2.0.0", "./manifest.webmanifest",
  "../program.json", "../program-overrides.json", "../gym-overrides.json",
  "../v26-movements.js?v=2", "../v32-yoga-photos.js?v=2", "../icon-192.png", "../icon-512.png"];
const IMAGES = ["ab_wheel","adductor_raise","ankle_rocks","back_extension","band_external_rotation","band_march","bear_plank_drag","breathing",
  "cardio_bike","chair_pose","chest_supported_row","chin_tucks","close_grip_pushups","copenhagen_short","cossack_squat","db_halo","db_rdl",
  "db_windmill","deadbug_heeltaps","deep_squat_reach","extended_side_angle","facepull_external_rotation","floor_press","goblet_squat",
  "goddess_squat","hack_squat","half_kneeling_press","hammer_curl","hamstring_sweeps","handstand","hip_90_90","hip_airplanes","lateral_raise",
  "leg_extension","leg_press","low_stepups","negative_pullup","one_arm_db_row","open_book","overhead_triceps","pike_pushups","prone_ytw",
  "pullover_deadbug","pullup","reverse_crunch","reverse_snow_angels","seated_ham_curl","seated_knee_lift","seated_straight_leg_lift",
  "sideplank_leg_raise","single_leg_rdl","split_squat","split_squat_v2","suitcase_march","supinating_curl","thruster","triceps_kickback",
  "tuck_lsit","turkish_getup","wall_slides","warrior_ii","yoga_flow_a","yoga_flow_b"].map(n => "../assets/exercises/" + n + ".webp");

async function fill(){
  const c = await caches.open(CACHE);
  await Promise.allSettled(SHELL.map(u => c.match(u).then(hit => hit || c.add(u))));
  for (let i = 0; i < IMAGES.length; i += 8) await Promise.allSettled(IMAGES.slice(i, i + 8).map(u => c.match(u).then(hit => hit || c.add(u))));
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
  if (url.origin !== location.origin) return; // external yoga photos: straight to network
  const networkFirst = req.mode === "navigate" || /\.(json|js|css|html|webmanifest)$/.test(url.pathname) || url.pathname.endsWith("/");
  if (networkFirst) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })
      .catch(() => caches.match(req, {ignoreSearch: req.mode === "navigate"}).then(hit => hit || caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })));
});
