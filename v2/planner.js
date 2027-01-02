/* Dinaminis rytinių treniruočių planuoklis.
   Kasdien sudaro 25–30 min. treniruotę iš blokų (planner.json) pagal tai,
   ko per paskutines 7 dienas trūksta iki savaitės tikslų.
   Grynos funkcijos: jokio DOM ar localStorage, todėl testuojama su node. */
(function (root) {
"use strict";
const clone = o => JSON.parse(JSON.stringify(o));
const dayNum = key => Math.round(Date.UTC(+key.slice(0,4), +key.slice(5,7)-1, +key.slice(8,10)) / 86400000);
const exKey = t => String(t || "").trim().toLowerCase();
const TIER_RANK = {T1:0, T2:1, T3:2};

function stepTags(s){ return s.tags?.length ? s.tags : [...new Set((s.parts||[]).flatMap(p => p.tags||[]))]; }
function setsByTag(steps){
  const v = {}; const add = (tags, n) => (tags||[]).forEach(t => v[t] = (v[t]||0) + n);
  for (const s of steps) {
    if (s.type === "rest") continue;
    if (s.parts?.length) s.parts.forEach(p => add(p.tags, Number(p.sets || s.sets || 1)));
    else add(stepTags(s), Number(s.sets) || 1);
  }
  return v;
}

/* Blokų katalogas iš planner.json + programos žingsnių. */
function catalog(P, cfg){
  const find = (day, id) => (P?.days?.[day]?.steps || []).find(s => s.id === id);
  const make = def => {
    if (!def) return null;
    // Naujus pratimus galima aprašyti tiesiai planner.json (def.steps), kitus imame iš programos (def.src).
    const srcs = !def.src ? [] : Array.isArray(def.src[0]) ? def.src : [def.src];
    const steps = def.steps ? clone(def.steps) : srcs.map(([d, id]) => find(d, id)).filter(Boolean).map(clone);
    // Dinaminiame plane iš savaitės superseto galima naudoti tik vieną pratimą.
    if (def.part) {
      const source = steps[0];
      const part = source?.parts?.find(p => p.id === def.part);
      if (!part) return null;
      const restSec = def.restSec ?? source.restSec;
      const slotSec = part.sets * part.workSec + (part.sets - 1) * restSec;
      steps[0] = {...part, type:"work", tier:source.tier, mode:"reps", restSec, slotSec,
        details:part.sets + " × " + part.reps + " · " + part.comment};
    }
    if (!steps.length) return null;
    steps.forEach(s => s.blockId = def.id);
    const tier = steps.map(s => s.tier || "T2").sort((a,b) => (TIER_RANK[a]??1) - (TIER_RANK[b]??1))[0];
    return {...def, title: def.title || steps[0].title, steps, tier, eq: def.eq || [],
      sec: steps.reduce((a, s) => a + (Number(s.slotSec) || 0), 0), tags: setsByTag(steps),
      load: Number(def.load) || 0, gap: Number(def.gap) || 1, order: Number(def.order ?? 50)};
  };
  const opener = make(cfg.opener);
  const blocks = (cfg.blocks || []).map(make).filter(Boolean);
  const byId = {}; const byTitle = {};
  for (const b of [opener, ...blocks].filter(Boolean)) {
    byId[b.id] = b;
    for (const s of b.steps) {
      if (!byTitle[exKey(s.title)]) byTitle[exKey(s.title)] = b.id;
      (s.parts || []).forEach(p => { if (!byTitle[exKey(p.title)]) byTitle[exKey(p.title)] = b.id; });
    }
  }
  return {opener, blocks, byId, byTitle};
}

/* Deterministinis atsitiktinumas: tas pats planas visą dieną, kol nepasikeičia istorija. */
function rng(seedText){
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) { h ^= seedText.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function assemble(blocks, cfg){
  const list = blocks.slice().sort((a, b) => a.order - b.order);
  const steps = [];
  list.forEach((b, i) => {
    const prev = list[i-1];
    // Po kai kurių blokų reikia ilgesnio poilsio, tarp mobilumo blokų jo nereikia.
    if (prev && !(prev.order >= 58 && b.order >= 58)) {
      const sec = prev.restAfterSec ?? cfg.session?.restSec ?? 30;
      steps.push({title:"Rest / Transition", type:"rest", slotSec:sec, tier:"T3", mode:"timed", workSec:sec, restSec:0,
        comment:"Kvėpuok ramiai ir paruošk kitą pratimą."});
    }
    b.steps.forEach(s => steps.push(clone(s)));
  });
  return steps;
}
/* Joga – kaip trumpa lėtos vinjasos / hatha pamoka:
   įšilimas → saulės pasveikinimas → pagrindinė serija abiem pusėm → atvėsimas ant grindų.
   Fazės jungiamos tikrais perėjimais (planner.json → yoga.glue), todėl nėra šuolių tarp nesusijusių pozų.
   Kryptis parenkama pagal dienos krūvį (dayType), o vakarykštė serija ir pozos nekartojamos. */
const UPPER_TAGS = ["shoulders","triceps","biceps","back","skill"];
const LOWER_TAGS = ["quads","glutes","hamstrings","adductors","hips"];
function yogaDayType(blocks, gymTags){
  let up = 0, lo = 0;
  const add = (tags, w) => { for (const [t, n] of Object.entries(tags || {})) {
    if (UPPER_TAGS.includes(t)) up += n * w; else if (LOWER_TAGS.includes(t)) lo += n * w; } };
  for (const b of blocks) if (b.role !== "yoga" && b.role !== "mobility") add(b.tags, 1);
  for (const g of gymTags) add(g, 0.5);
  if (up >= Math.max(3, lo * 1.4)) return "upper";
  if (lo >= Math.max(3, up * 1.4)) return "lower";
  return "mixed";
}
const YOGA_WHY = {
  upper: "Rankos ir pečiai šiandien jau dirbo, todėl joga skirta kojoms, klubams ir nugarai, beveik be atramos ant rankų.",
  lower: "Kojos šiandien (ar vakar sporto salėje) jau dirbo, todėl joga skirta stuburui, pečiams ir švelniam klubų tempimui.",
  mixed: "Šiandien krūvis tolygus, todėl joga skirta visam kūnui.",
};
function phaseFit(ph, type){
  if (ph.kind === "open" || ph.kind === "close") {
    if (type === "upper") return ph.focus === "upper" ? 4 : 0;
    if (type === "lower") return ph.focus === "lower" ? 3 : 0;
    return 0;
  }
  if (type === "upper") return (ph.hands || 0) * 9 + (ph.focus === "upper" ? 6 : 0);
  if (type === "lower") return (ph.legs || 0) * 12 + (ph.focus === "lower" ? 4 : 0);
  return 0;
}
function joinSegs(parts, glue){
  const out = [];
  let pos = null;
  for (const ph of parts) {
    if (pos && pos !== ph.from) {
      const g = glue[pos + ">" + ph.from]; if (!g) return null;
      for (const x of g) push(x);
    }
    for (const x of ph.segs) push(x);
    pos = ph.to;
  }
  return out;
  function push(x){
    const last = out[out.length - 1];
    if (last && last.pose === x.pose && last.name === x.name) { last.sec = Math.max(last.sec, x.sec); last.cue = x.cue || last.cue; return; }
    out.push({...x});
  }
}
function makeYoga(ycfg, rnd, hist, type, light, target){
  const phases = ycfg?.phases || []; if (!phases.length) return null;
  const by = k => phases.filter(p => p.kind === k);
  const base = new Set(ycfg.basePoses || []);
  const P = Object.fromEntries(phases.map(p => [p.id, p]));
  const posesOf = ids => new Set(ids.flatMap(id => (P[id]?.segs || []).map(g => g.pose)).filter(k => !base.has(k)));
  const famOf = ids => ids.map(id => P[id]).filter(p => p?.kind === "peak").map(p => p.family);
  const y1 = hist[1] || [], y2 = hist[2] || [], y3 = hist[3] || [];
  const pose1 = posesOf(y1), pose2 = posesOf(y2);
  const fam1 = famOf(y1), fam2 = famOf(y2), fam3 = famOf(y3);
  const scale = light ? 1.25 : 1;
  let best = null;
  for (const o of by("open")) for (const bl of by("build")) for (const pk of by("peak")) for (const c of by("close")) {
    const parts = [o, bl, pk, c].filter(Boolean);
    // vienoje pamokoje ta pati poza (išskyrus jungiamąsias) – tik vienoje fazėje; įtūpsčiai – tik vieną kartą
    const seen = new Set(); let clash = false;
    for (const ph of parts) { const ks = new Set(ph.segs.map(g => g.pose).filter(k => !base.has(k)));
      for (const k of ks) { if (seen.has(k)) clash = true; seen.add(k); } }
    if (clash || parts.filter(ph => ph.lunge || ph.family === "lunge").length > 1) continue;
    const segs = joinSegs(parts, ycfg.glue || {}); if (!segs) continue;
    for (const g of segs) if (g.sec >= 15) g.sec = Math.round(g.sec * scale);
    const t = segs.reduce((a, g) => a + g.sec, 0) + (ycfg.prepSec ?? 10);
    let score = Math.abs(t - target) / 6 + (t > target + 20 ? (t - target - 20) : 0) + (t < target - 15 ? (target - 15 - t) : 0);
    for (const ph of parts) score += phaseFit(ph, type);
    for (const k of seen) score += pose1.has(k) ? 12 : pose2.has(k) ? 3 : 0;
    if (fam1.includes(pk.family)) score += 40; else if (fam2.includes(pk.family)) score += 15; else if (fam3.includes(pk.family)) score += 5;
    for (const ph of [o, c, bl]) score += y1.includes(ph.id) ? 15 : y2.includes(ph.id) ? 10 : y3.includes(ph.id) ? 4 : 0;
    score += rnd() * 8;
    if (!best || score < best.score) best = {score, parts, segs, t};
  }
  if (!best) return null;
  const {parts, segs, t} = best;
  const pk = parts.find(p => p.kind === "peak");
  const ids = parts.map(p => p.id);
  const title = "Yoga Flow — " + pk.title;
  const plan = parts.map(p => p.lt).join(" → ");
  const comment = `${YOGA_WHY[type]} Seka: ${plan}. Judesio pozos – 1 kvėpavimas, laikomos – 3–4 kvėpavimai, gulimos – ~5 kvėpavimai.`;
  const step = {id:"yoga", blockId:"yoga", title, type:"work", slotSec:t, tier:"T2", mode:"timed", sets:0, reps:"", workSec:t, restSec:0,
    tags:["mobility","posture"], comment, details:comment, segments:segs.map(g => ({...g, round:1})), yogaModules:ids, yogaFocus:type};
  return {id:"yoga", role:"yoga", title, order:90, load:0, gap:1, tier:"T2", eq:["Jogos kilimėlis"], steps:[step], sec:t, tags:{mobility:1, posture:1}, modules:ids, focus:type};
}
function yogaPlaceholder(sec){
  return {id:"yoga", role:"yoga", order:90, load:0, tags:{}, steps:[{id:"yoga", type:"work", slotSec:sec}], sec};
}

const totalSec = steps => steps.reduce((a, s) => a + (Number(s.slotSec) || 0), 0);

/*
  opts: {cat, cfg, date, entries, targets, variant, gymToday, trimT3}
  entries: [{date, kind:"morning"|"gym"|"manual", tags:{tag:sets}, blocks:[ids], load}]
*/
function plan(opts){
  const {cat, cfg, date, targets} = opts;
  const variant = opts.variant || 0;
  const d0 = dayNum(date);
  const entries = (opts.entries || []).filter(e => { const k = d0 - dayNum(e.date); return k >= 0 && k <= 13; });
  const prio = cfg.tagPriority || {};
  const L = cfg.load || {};
  const S = cfg.session || {minSec:1500, maxSec:1800};

  // Kas atlikta per 7 dienų langą, į kurį pateks ir šiandiena.
  const done = {}, lastTag = {}, lastBlock = {}, count7 = {}, dayLoad = {};
  const yogaHist = {}, yogaHistDay = {};
  for (const e of entries) {
    const k = d0 - dayNum(e.date);
    if (k <= 6) for (const [t, n] of Object.entries(e.tags || {})) done[t] = (done[t] || 0) + Number(n || 0);
    for (const [t, n] of Object.entries(e.tags || {})) if (Number(n) >= 2) lastTag[t] = Math.max(lastTag[t] ?? -1e9, dayNum(e.date));
    for (const id of e.blocks || []) {
      lastBlock[id] = Math.max(lastBlock[id] ?? -1e9, dayNum(e.date));
      if (k <= 6) count7[id] = (count7[id] || 0) + 1;
    }
    dayLoad[k] = (dayLoad[k] || 0) + (Number(e.load) || 0);
    if (e.yoga?.length && k >= 1 && k <= 3) yogaHist[k] = e.yoga;
  }
  const gymOn = k => entries.some(e => e.kind === "gym" && d0 - dayNum(e.date) === k);
  const gymToday = !!opts.gymToday || gymOn(0);
  const gymYesterday = gymOn(1);
  let heavyRun = 0;
  for (let k = 1; k <= (L.lightAfterDays || 6); k++) { if ((dayLoad[k] || 0) >= (L.heavyDayLoad || 5)) heavyRun++; else break; }
  const light = heavyRun >= (L.lightAfterDays || 6);
  const budget = light ? (L.light ?? 4) : gymToday ? (L.gymToday ?? 5) : gymYesterday ? (L.afterGym ?? 6) : (L.normal ?? 8);

  const deficit = {};
  for (const [t, n] of Object.entries(targets || {})) deficit[t] = Math.max(0, n - (done[t] || 0));

  const r = rng(date + ":" + variant);
  const amp = variant ? 0.45 : 0.04;
  const jitter = {};
  for (const b of cat.blocks) jitter[b.id] = 1 + (r()*2 - 1) * amp;

  const blockedTags = {};
  const gapTags = cfg.tagGapDays || {};
  const picked = [cat.opener].filter(Boolean);
  const available = (b, load) => {
    if (b.load > budget - load) return false;
    if (b.maxPerWeek && (count7[b.id] || 0) >= b.maxPerWeek) return false;
    if (b.notAfterGym && (gymToday || gymYesterday)) return false;   // pvz. RDL: salėje jau buvo 45° back extension
    if (b.group && picked.some(p => p.group === b.group)) return false;
    // „apart“: ne tą pačią dieną ir ne rytą po nurodyto bloko (handstand – ne po pike push-ups).
    if ((b.apart || []).some(id => picked.some(p => p.id === id) || (lastBlock[id] != null && d0 - lastBlock[id] < 2))) return false;
    if (picked.some(p => (p.apart || []).includes(b.id))) return false; // vienos grupės variantai – ne tą pačią dieną
    if (["triceps","biceps"].some(t => b.tags[t] && picked.some(p => p.tags[t]))) return false;
    if (lastBlock[b.id] != null && d0 - lastBlock[b.id] < b.gap) return false;
    for (const [t, n] of Object.entries(b.tags)) {
      if (gapTags[t] && n >= 2 && lastTag[t] != null && d0 - lastTag[t] < gapTags[t]) { blockedTags[t] = {days: d0 - lastTag[t], gym: entries.some(e => e.kind === "gym" && dayNum(e.date) === lastTag[t] && (e.tags?.[t] || 0) >= 2)}; return false; }
      if (gymToday && (cfg.gymTodayBlocksTags || []).includes(t)) { blockedTags[t] = {days:0, gym:true}; return false; }
    }
    if (gymToday && opts.trimT3 && b.tier === "T3") return false;
    return true;
  };
  const gain = b => {
    let g = 0;
    for (const [t, n] of Object.entries(b.tags)) {
      const tg = targets?.[t] || 0; if (!tg) continue;
      g += (prio[t] ?? 1) * Math.min(n, deficit[t] || 0) / Math.max(tg, 4);
    }
    if (b.perWeek && (count7[b.id] || 0) < b.perWeek) g += (cfg.perWeekBonus ?? 1) * (b.perWeek - (count7[b.id] || 0)) / b.perWeek;
    if (picked.some(p => (p.prefer || []).includes(b.id))) g *= 3;   // pvz. kickback dieną – hammer curl
    const v = cfg.variety || {};
    if (lastBlock[b.id] != null && d0 - lastBlock[b.id] <= (v.recentDays ?? 3)) g *= v.factor ?? 0.7;
    return g * jitter[b.id];
  };
  const since = b => lastBlock[b.id] == null ? 99 : d0 - lastBlock[b.id];

  let load = 0;
  const take = b => { picked.push(b); load += b.load; for (const [t, n] of Object.entries(b.tags)) if (t in deficit) deficit[t] = Math.max(0, deficit[t] - n); };
  const yr = rng(date + ":yoga:" + variant);
  const [ylo, yhi] = (light ? cfg.yoga?.targetSec?.light : cfg.yoga?.targetSec?.normal) || [300, 390];
  const yTarget = Math.round(ylo + yr() * (yhi - ylo));
  const yoga = cfg.yoga?.phases?.length ? yogaPlaceholder(yTarget + (cfg.yoga.prepSec ?? 10)) : null;
  const lengthWith = extra => totalSec(assemble([...picked, yoga, ...extra].filter(Boolean), cfg));
  const fits = b => lengthWith([b]) <= S.maxSec;
  // Iš tinkamų tos grupės pratimų renkamės seniausiai atliktą.
  const eligible = (b, load) => {
    if (!available(b, load)) return false;
    if (!b.rotation) return true;
    return !cat.blocks.some(other => other.rotation === b.rotation && since(other) > since(b)
      && available(other, load) && fits(other));
  };

  // 1) Pagrindinis jėgos blokas (rankos, pečiai, kojos namuose) – pagal didžiausią naudą.
  if (!light) {
    const anchors = cat.blocks.filter(b => b.role === "anchor" && eligible(b, load) && fits(b)).map(b => ({b, g: gain(b)})).filter(x => x.g >= 0.3).sort((a, b) => b.g - a.g);
    if (anchors[0]) take(anchors[0].b);
  }
  // 1b) Pratimai su savaitės norma (ab wheel, SLL, Copenhagen…), kai ateina jų eilė: daugiausia 3 per dieną.
  const due = cat.blocks.filter(b => (b.perWeek && (count7[b.id] || 0) < b.perWeek && since(b) >= Math.floor(7 / b.perWeek)) || (b.everyDays && since(b) >= b.everyDays))
    .sort((a, b) => (TIER_RANK[a.tier] ?? 1) - (TIER_RANK[b.tier] ?? 1) || since(b)*jitter[b.id] - since(a)*jitter[a.id]);
  let dueTaken = 0;
  for (const b of due) {
    if (dueTaken >= 3) break;
    if (picked.includes(b) || !eligible(b, load) || !fits(b)) continue;
    take(b); dueTaken++;
  }
  // 2) Kiti blokai pagal naudą per minutę, kol treniruotė pasiekia 25 min.
  for (let guard = 0; guard < 30 && lengthWith([]) < S.minSec; guard++) {
    const c = cat.blocks.filter(b => (b.role === "main" || b.role === "anchor") && !picked.includes(b) && eligible(b, load) && fits(b))
      .map(b => ({b, g: gain(b)})).filter(x => x.g > 0.05).sort((a, b) => b.g/(b.b.sec/60) - a.g/(a.b.sec/60));
    if (!c[0]) break;
    take(c[0].b);
  }
  // 3) Jei dar trūksta laiko – mobilumas (seniausiai darytas pirmiau).
  for (let guard = 0; guard < 30 && lengthWith([]) < S.minSec; guard++) {
    const c = cat.blocks.filter(b => (b.role === "mobility" || b.role === "main") && !picked.includes(b) && eligible(b, load) && fits(b))
      .sort((a, b) => (b.role === "mobility") - (a.role === "mobility") || since(b)*jitter[b.id] - since(a)*jitter[a.id]);
    if (!c[0]) break;
    take(c[0]);
  }
  if (yoga) {
    const gymTags = entries.filter(e => e.kind === "gym" && d0 - dayNum(e.date) <= 1).map(e => e.tags);
    const yType = yogaDayType(picked, gymTags);
    const real = makeYoga(cfg.yoga, yr, yogaHist, yType, light, yTarget);
    if (real) {
      picked.push(real);
      // tikra joga gali būti kelias sekundes trumpesnė už rezervą – jei treniruotė nukrito žemiau 25 min, pridedam trumpą mobilumo bloką
      if (totalSec(assemble(picked, cfg)) < S.minSec) {
        const add = cat.blocks.filter(b => (b.role === "mobility" || b.role === "main") && !picked.includes(b) && eligible(b, load)
          && totalSec(assemble([...picked, b], cfg)) <= S.maxSec).sort((a, b) => (b.role === "mobility") - (a.role === "mobility") || a.sec - b.sec)[0];
        if (add) take(add);
      }
    }
  }

  const steps = assemble(picked, cfg);
  // Prieš kiekvieną jogos pozą – laikas pereiti (tada pasakoma, kokia poza bus). Pridedama pabaigoje, kad neišstumtų pratimų.
  for (const s of steps) if (s.id === "yoga" && s.segments?.length) {
    const move = cfg.yoga?.moveSec ?? 5;
    s.segments.forEach((g, k) => { if (k) { g.moveSec = move; s.slotSec += move; } });
    s.workSec = s.slotSec;
  }
  const work = picked.filter(b => b !== cat.opener && b.role !== "yoga" && b.role !== "mobility");
  const focusScore = {};
  for (const b of work) for (const [t, n] of Object.entries(b.tags)) if (!["mobility","pelvic_floor"].includes(t)) focusScore[t] = (focusScore[t] || 0) + n * (prio[t] ?? 1);
  const focus = Object.entries(focusScore).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
  const eq = [...new Set(picked.flatMap(b => b.eq || []))];
  const startDeficit = {};
  for (const [t, n] of Object.entries(targets || {})) startDeficit[t] = {done: Math.round((done[t] || 0)*10)/10, target: n};

  return {date, variant, blocks: picked.map(b => b.id), yogaModules: picked.find(b => b.role === "yoga")?.modules || [], yogaFocus: picked.find(b => b.role === "yoga")?.focus || null, steps, totalSec: totalSec(steps), focus, eq, light, gymToday, gymYesterday, budget,
    load, balance: startDeficit, blockedTags};
}

const api = {catalog, plan, assemble, setsByTag, dayNum};
if (typeof module !== "undefined" && module.exports) module.exports = api;
else root.Planner = api;
})(typeof window !== "undefined" ? window : this);
