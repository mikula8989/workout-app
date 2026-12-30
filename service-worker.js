const nested = self.location.pathname.endsWith("/v2/sw.js");
const root = new URL(nested ? "../" : "./", self.location.href);
const CACHE = "workout-app-v51-privatehistory";
const urlFor = path => new URL(path, root).href;
const shell = [
  "./","index.html","manifest.json","v2/","v2/index.html","v2/manifest.webmanifest",
  "v2/app.js?v=3.7.0","v2/planner.js?v=3.6.0","v2/style.css?v=3.3.0","program.json","planner.json","program-overrides.json","gym-overrides.json",
  "technique.html","technique.js?v=44","technique.css?v=38","icon-192.png","icon-512.png",
  "classic.html","style.css?v=36","app.js?v=38","adaptive.js?v=26","v25-runtime.js?v=37",
  "voice-cues.js?v=33","gym-journal.js?v=37","home-ui.js?v=34","github-sync.js?v=31"
].map(urlFor);
const photos = [
  "assets/exercises/kickstand_rdl.webp",
  "assets/exercises/external_rotation_90.webp",
  "assets/exercises/block_pass.webp",
  "assets/exercises/fire_hydrant_extension.webp",
  "assets/exercises/yoga_lizard.webp",
  "assets/exercises/yoga_seated_fold.webp",
  "assets/exercises/ab_wheel.webp",
  "assets/exercises/adductor_raise.webp",
  "assets/exercises/ankle_rocks.webp",
  "assets/exercises/back_extension.webp",
  "assets/exercises/band_external_rotation.webp",
  "assets/exercises/band_march.webp",
  "assets/exercises/bear_plank_drag.webp",
  "assets/exercises/breathing.webp",
  "assets/exercises/cardio_bike.webp",
  "assets/exercises/chair_pose.webp",
  "assets/exercises/chest_supported_row.webp",
  "assets/exercises/chin_tucks.webp",
  "assets/exercises/close_grip_pushups.webp",
  "assets/exercises/copenhagen_short.webp",
  "assets/exercises/cossack_squat.webp",
  "assets/exercises/db_halo.webp",
  "assets/exercises/db_rdl.webp",
  "assets/exercises/db_windmill.webp",
  "assets/exercises/deadbug_heeltaps.webp",
  "assets/exercises/deep_squat_reach.webp",
  "assets/exercises/extended_side_angle.webp",
  "assets/exercises/facepull_external_rotation.webp",
  "assets/exercises/floor_press.webp",
  "assets/exercises/goblet_squat.webp",
  "assets/exercises/goddess_squat.webp",
  "assets/exercises/hack_squat.webp",
  "assets/exercises/half_kneeling_press.webp",
  "assets/exercises/hammer_curl.webp",
  "assets/exercises/hamstring_sweeps.webp",
  "assets/exercises/handstand.webp",
  "assets/exercises/hip_90_90.webp",
  "assets/exercises/hip_airplanes.webp",
  "assets/exercises/lateral_raise.webp",
  "assets/exercises/leg_extension.webp",
  "assets/exercises/leg_press.webp",
  "assets/exercises/low_stepups.webp",
  "assets/exercises/negative_pullup.webp",
  "assets/exercises/one_arm_db_row.webp",
  "assets/exercises/open_book.webp",
  "assets/exercises/overhead_triceps.webp",
  "assets/exercises/pike_pushups.webp",
  "assets/exercises/prone_ytw.webp",
  "assets/exercises/pullover_deadbug.webp",
  "assets/exercises/pullup.webp",
  "assets/exercises/reverse_crunch.webp",
  "assets/exercises/reverse_snow_angels.webp",
  "assets/exercises/seated_ham_curl.webp",
  "assets/exercises/seated_knee_lift.webp",
  "assets/exercises/seated_straight_leg_lift.webp",
  "assets/exercises/sideplank_leg_raise.webp",
  "assets/exercises/single_leg_rdl.webp",
  "assets/exercises/split_squat.webp",
  "assets/exercises/split_squat_v2.webp",
  "assets/exercises/suitcase_march.webp",
  "assets/exercises/supinating_curl.webp",
  "assets/exercises/thruster.webp",
  "assets/exercises/triceps_kickback.webp",
  "assets/exercises/tuck_lsit.webp",
  "assets/exercises/turkish_getup.webp",
  "assets/exercises/wall_slides.webp",
  "assets/exercises/warrior_ii.webp",
  "assets/exercises/yoga_flow_a.webp",
  "assets/exercises/yoga_flow_b.webp",
  "assets/poses/fixes.webp",
  "assets/poses/floor.webp",
  "assets/poses/getup.webp",
  "assets/poses/gym.webp",
  "assets/poses/stretch.webp",
  "assets/exercises/yoga_reverse_warrior.webp",
  "assets/exercises/yoga_wide_fold.webp",
  "assets/exercises/yoga_half_lift.webp",
  "assets/exercises/yoga_high_lunge.webp",
  "assets/exercises/yoga_upward_salute.webp",
  "assets/exercises/yoga_side_bend.webp",
  "assets/poses/supine.webp"
].map(urlFor);

async function fill() {
  const cache = await caches.open(CACHE);
  const missing = (await Promise.all(shell.map(async url => await cache.match(url) ? null : url))).filter(Boolean);
  if (missing.length) await cache.addAll(missing);
  for (let i=0; i<photos.length; i+=6) {
    await Promise.allSettled(photos.slice(i,i+6).map(async url => {
      if (!await cache.match(url)) await cache.add(url);
    }));
  }
}
self.addEventListener("install", e => e.waitUntil(fill().then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(Promise.all([
  caches.keys().then(keys => Promise.all(keys.filter(k => /^(wa2-cache-|workout-app-)/.test(k) && k !== CACHE).map(k => caches.delete(k)))),
  self.clients.claim()
])));
self.addEventListener("message", e => { if (e.data === "ensure-cache") e.waitUntil(fill()); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(root.href)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const nav = req.mode === "navigate";
    const hit = await cache.match(req, {ignoreSearch:nav});
    if (hit && !nav && !new URL(req.url).pathname.endsWith(".json")) return hit;
    try {
      const result = await fetch(req);
      if (!result.ok) return hit || result;
      await cache.put(nav ? req.url.split("?")[0] : req, result.clone()).catch(()=>{});
      return result;
    } catch (error) {
      if (hit) return hit;
      throw error;
    }
  })());
});
