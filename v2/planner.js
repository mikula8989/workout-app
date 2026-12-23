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
    const srcs = Array.isArray(def.src?.[0]) ? def.src : [def.src];
    const steps = srcs.map(([d, id]) => find(d, id)).filter(Boolean).map(clone);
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
    // Tarp jėgos blokų – 30 s perėjimas; tarp mobilumo blokų jo nereikia.
    if (prev && !(prev.order >= 58 && b.order >= 58))
      steps.push({title:"Rest / Transition", type:"rest", slotSec:cfg.session?.restSec ?? 30, tier:"T3", mode:"timed", workSec:30, restSec:0,
        comment:"Kvėpuok ramiai ir paruošk kitą pratimą."});
    b.steps.forEach(s => steps.push(clone(s)));
  });
  return steps;
}
/* Joga: kasdien nauja seka iš dalių (planner.json → yoga.modules).
   Kiekviena dalis prasideda ir baigiasi žinomoje pozicijoje, todėl perėjimai logiški. */
function makeYoga(ycfg, rnd, avoid, light){
  const mods = ycfg?.modules || []; if (!mods.length) return null;
  const [lo, hi] = (light ? ycfg.targetSec?.light : ycfg.targetSec?.normal) || [210, 300];
  const target = lo + rnd() * (hi - lo);
  const secOf = m => m.segs.reduce((a, g) => a + g.sec, 0);
  let best = null;
  for (let attempt = 0; attempt < 300; attempt++) {
    let pos = rnd() < 0.5 ? "all4" : "stand", t = 0;
    const seq = [], used = new Set();
    for (let k = 0; k < 10; k++) {
      const cands = mods.filter(m => m.from === pos && !used.has(m.id) && t + secOf(m) <= target * 1.12
        && !(m.link && seq.length && seq[seq.length-1].link)
        && !(!seq.length && (m.calm || m.to !== m.from && m.to !== "dog")));  // pradžia – aktyvi dalis, ne poilsio poza
      if (!cands.length) break;
      const w = cands.map(m => (avoid.has(m.id) && !m.link ? (ycfg.avoidFactor ?? 0.12) : 1) * (m.link ? 0.6 : 1));
      let x = rnd() * w.reduce((a, b) => a + b, 0), m = cands[cands.length-1];
      for (let i = 0; i < cands.length; i++) { x -= w[i]; if (x <= 0) { m = cands[i]; break; } }
      seq.push(m); used.add(m.id); t += secOf(m); pos = m.to;
      if (t >= target * 0.85 && (m.calm || pos === "stand")) break;
    }
    const real = seq.filter(m => !m.link);
    const last = seq[seq.length-1];
    let score = Math.abs(t - target) / 10 + real.filter(m => avoid.has(m.id)).length * 8 + (last && (last.calm || last.to === "stand") ? 0 : 20) + (real.length < 2 ? 30 : 0);
    if (!best || score < best.score) best = {seq, t, score};
    if (score < 3) break;
  }
  if (!best?.seq.length) return null;
  const seq = best.seq, real = seq.filter(m => !m.link);
  const segs = seq.flatMap(m => m.segs.map(g => ({...g, round:1})));
  const sec = segs.reduce((a, g) => a + g.sec, 0) + (ycfg.prepSec ?? 10);
  const title = "Yoga Flow — " + real.map(m => m.title).filter((v, i, a) => a.indexOf(v) === i).join(" · ");
  const comment = "Šiandienos joga: " + real.map(m => m.lt).join(", ") + ". Judesio pozos – 1 kvėpavimas, laikomos – 3 kvėpavimai, gulimos – ~5 kvėpavimai.";
  const step = {id:"yoga", blockId:"yoga", title, type:"work", slotSec:sec, tier:"T2", mode:"timed", sets:0, reps:"", workSec:sec, restSec:0,
    tags:["mobility","posture"], comment, details:comment, segments:segs, yogaModules:seq.map(m => m.id)};
  return {id:"yoga", role:"yoga", title, order:90, load:0, gap:1, tier:"T2", eq:["Jogos kilimėlis"], steps:[step], sec, tags:{mobility:1, posture:1}, modules:seq.map(m => m.id)};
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
  let lastYoga = null, lastYogaDay = -1e9;
  for (const e of entries) {
    const k = d0 - dayNum(e.date);
    if (k <= 6) for (const [t, n] of Object.entries(e.tags || {})) done[t] = (done[t] || 0) + Number(n || 0);
    for (const [t, n] of Object.entries(e.tags || {})) if (Number(n) >= 2) lastTag[t] = Math.max(lastTag[t] ?? -1e9, dayNum(e.date));
    for (const id of e.blocks || []) {
      lastBlock[id] = Math.max(lastBlock[id] ?? -1e9, dayNum(e.date));
      if (k <= 6) count7[id] = (count7[id] || 0) + 1;
    }
    dayLoad[k] = (dayLoad[k] || 0) + (Number(e.load) || 0);
    if (e.yoga?.length && k >= 1 && dayNum(e.date) > lastYogaDay) { lastYogaDay = dayNum(e.date); lastYoga = e.yoga; }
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
  const eligible = (b, load) => {
    if (b.load > budget - load) return false;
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
    const v = cfg.variety || {};
    if (lastBlock[b.id] != null && d0 - lastBlock[b.id] <= (v.recentDays ?? 3)) g *= v.factor ?? 0.7;
    return g * jitter[b.id];
  };
  const since = b => lastBlock[b.id] == null ? 99 : d0 - lastBlock[b.id];

  const picked = [cat.opener].filter(Boolean);
  let load = 0;
  const take = b => { picked.push(b); load += b.load; for (const [t, n] of Object.entries(b.tags)) if (t in deficit) deficit[t] = Math.max(0, deficit[t] - n); };
  const yoga = makeYoga(cfg.yoga, rng(date + ":yoga:" + variant), new Set(lastYoga || []), light);
  const lengthWith = extra => totalSec(assemble([...picked, yoga, ...extra].filter(Boolean), cfg));
  const fits = b => lengthWith([b]) <= S.maxSec;

  // 1) Pagrindinis jėgos blokas (rankos, pečiai, kojos namuose) – pagal didžiausią naudą.
  if (!light) {
    const anchors = cat.blocks.filter(b => b.role === "anchor" && eligible(b, load) && fits(b)).map(b => ({b, g: gain(b)})).filter(x => x.g >= 0.3).sort((a, b) => b.g - a.g);
    if (anchors[0]) take(anchors[0].b);
  }
  // 1b) Pratimai su savaitės norma (ab wheel, SLL, Copenhagen…), kai ateina jų eilė: daugiausia 3 per dieną.
  const due = cat.blocks.filter(b => b.perWeek && (count7[b.id] || 0) < b.perWeek && since(b) >= Math.floor(7 / b.perWeek))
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
  if (yoga) picked.push(yoga);

  const steps = assemble(picked, cfg);
  const work = picked.filter(b => b !== cat.opener && b.role !== "yoga" && b.role !== "mobility");
  const focusScore = {};
  for (const b of work) for (const [t, n] of Object.entries(b.tags)) if (!["mobility","pelvic_floor"].includes(t)) focusScore[t] = (focusScore[t] || 0) + n * (prio[t] ?? 1);
  const focus = Object.entries(focusScore).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
  const eq = [...new Set(picked.flatMap(b => b.eq || []))];
  const startDeficit = {};
  for (const [t, n] of Object.entries(targets || {})) startDeficit[t] = {done: Math.round((done[t] || 0)*10)/10, target: n};

  return {date, variant, blocks: picked.map(b => b.id), yogaModules: yoga?.modules || [], steps, totalSec: totalSec(steps), focus, eq, light, gymToday, gymYesterday, budget,
    load, balance: startDeficit, blockedTags};
}

const api = {catalog, plan, assemble, setsByTag, dayNum};
if (typeof module !== "undefined" && module.exports) module.exports = api;
else root.Planner = api;
})(typeof window !== "undefined" ? window : this);
