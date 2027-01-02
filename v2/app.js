"use strict";
/* Treniruotės v2 — one clean runtime.
   - Morning: timed session that always fits its planned length (timestamp-based, resumable).
   - Gym: no timer, fast set logging with progression advice.
   - Data: own "wa2.*" keys. v1 data is only READ (one-time import), never modified. */
(() => {
const VERSION = "3.9.0";
const K = {
  lifts: "wa2.lifts", sessions: "wa2.sessions", gym: "wa2.gym", settings: "wa2.settings",
  active: "wa2.active", manual: "wa2.manualSets", program: "wa2.program", imported: "wa2.importedV1",
  planner: "wa2.planner", github: "wa2.github", comments: "wa2.comments"
};
const WEEK = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];
const DAY_SHORT = ["Pr","An","Tr","Kt","Pn","Št","Sk"];
const DAY_LONG = ["Pirmadienis","Antradienis","Trečiadienis","Ketvirtadienis","Penktadienis","Šeštadienis","Sekmadienis"];
const MONTH_GEN = ["sausio","vasario","kovo","balandžio","gegužės","birželio","liepos","rugpjūčio","rugsėjo","spalio","lapkričio","gruodžio"];
const TAG_LT = {quads:"Keturgalviai",biceps:"Bicepsai",triceps:"Tricepsai",hips:"Klubų kontrolė",hip_flexion:"Klubo lenkiamieji",
  lateral_core:"Šoninis presas",adductors:"Pritraukiamieji",posture:"Laikysena",hamstrings:"Šlaunų galas",glutes:"Sėdmenys",
  back:"Nugara",shoulders:"Pečiai",core:"Presas",pelvic_floor:"Dubens dugnas",skill:"Įgūdžiai",mobility:"Mobilumas",conditioning:"Ištvermė"};
const BALANCE_TAGS = ["quads","biceps","triceps","back","posture","shoulders","core","lateral_core","hip_flexion","hips","adductors","hamstrings","glutes","mobility"];
const TAG_RANK = {quads:0,biceps:0,triceps:0,hips:0,hip_flexion:0,lateral_core:0,adductors:0,posture:0,pelvic_floor:0,
  hamstrings:1,glutes:1,back:1,shoulders:1,core:2,skill:2,conditioning:3,mobility:3};
const TIER_LT = {T1:"Svarbiausia",T2:"Pagrindinė",T3:"Papildoma"};
const FATIGUE = [["", "Gerai"],["legs","Pavargusios kojos"],["sleep","Prastas miegas"],["joint","Skauda sąnarį"]];
// v1 gym-journal ids, kept so imported history lines up with the same exercises.
const GYM_CANON = {"hack-gym":"hack","row-free":"rowfree","split-gym":"split","leg-a":"leg","leg-b":"leg","row":"row","trx":"trx","back":"back","pull-a":"pullA","pull-b":"pullB","ham-curl":"ham"};
const V1_GYM_NAMES = {split:"Supported Short-Stance Split Squat",row1:"One-Arm Bench-Supported Row",row:"Chest-Supported Row",leg:"Leg Extension",
  trx:"TRX Face Pull",back:"45° Back Extension",pullA:"Assisted Pull-Ups — Strength",pullB:"Assisted Pull-Ups — Volume",ham:"Seated Hamstring Curl",bandface:"Face Pull su guma"};
const GYM_VARIANTS = {
  hack:[{id:"split",title:"Supported Short-Stance Split Squat",legacyTitle:"Split Squat trumpu žingsniu su atrama",sets:3,reps:"8–12 kiekvienai kojai",tags:["quads"],imageKey:"split_squat_v2",
    comment:"Tik jei neskauda. Laikykis stovo ar TRX, trumpas žingsnis, galinis kulnas pakeltas, liemuo vertikalus. 3 s leisk, 1 s laikyk apačioje. Suskaudus virš kelio – nutrauk ir rinkis Hack Squat."}],
  rowfree:[{id:"row1",title:"One-Arm Bench-Supported Row",sets:3,reps:"8–12 kiekvienai rankai",tags:["back"],imageKey:"one_arm_db_row",
    comment:"Viena ranka remiasi į suoliuką, liemuo stabilus ir beveik horizontalus; kelk gyrą link klubo, nesuk nugaros."},
    {id:"row",title:"Chest-Supported Row",sets:3,reps:"8–12",tags:["back","posture"],imageKey:"chest_supported_row",
    comment:"Krūtinė prie atramos, alkūnės ~45° nuo liemens, 1 s išlaikyk, 3 s leisk. 2–3 RIR."}],
  trx:[{id:"bandface",title:"Face Pull su guma",sets:3,reps:"10–15",tags:["posture","shoulders"],imageKey:"facepull_external_rotation",
    comment:"Gumą trauk link veido, išoriškai pasuk dilbius, pečiai nekyla prie ausų."}]
};

/* ---------------- utilities ---------------- */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const fmt = sec => { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0"); };
const mins = sec => Math.round(sec/60);
const num = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return Number.isFinite(n) ? n : null; };
const load = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fb; } catch { return fb; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast("Nepavyko išsaugoti: telefono atmintis pilna?"); } };
const clone = o => JSON.parse(JSON.stringify(o));
function dateKey(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function today(){ return dateKey(new Date()); }
function addDays(key, n){ const d = new Date(key+"T12:00:00"); d.setDate(d.getDate()+n); return dateKey(d); }
function dayKeyOf(key){ return WEEK[(new Date(key+"T12:00:00").getDay()+6)%7]; }
function daysBetween(a, b){ return Math.round((new Date(b+"T12:00:00") - new Date(a+"T12:00:00"))/86400000); }
function prettyDate(key){ const d = new Date(key+"T12:00:00"); return MONTH_GEN[d.getMonth()]+" "+d.getDate()+" d."; }
function shortDate(key){ return key.slice(5).replace("-", "-"); }
function exKey(title){ return String(title || "").trim().toLowerCase(); }
function fmtW(w){ const n = num(w); return n === null ? "–" : (Math.round(n*10)/10)+" kg"; }
let toastTimer = null;
function toast(msg){ const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden"); clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.add("hidden"), 2600); }

/* ---------------- state ---------------- */
let P = null;                       // merged program
let LEGACY = {};                    // legacy title -> current title (lowercase)
let EXINFO = {};                    // exKey -> {title,imageKey,image,tags}
let settings = Object.assign({sound:true, voice:true, gymTrimT3:false, cap:0, fatigue:{value:"",date:""}, lightUntil:"", lastLightStart:""}, load(K.settings, {}));
let CFG = null;                     // planner.json
let CAT = null;                     // planner block catalog
const saveSettings = () => save(K.settings, settings);

/* ---------------- program ---------------- */
function mergeProgram(base, patch){
  if (!patch) return base;
  const merged = {...base, ...patch, days:{...(base.days||{})}};
  for (const [k, v] of Object.entries(patch.days || {})) merged.days[k] = {...(base.days?.[k]||{}), ...v};
  return merged;
}
async function fetchJson(url){ const r = await fetch(url, {cache:"no-cache"}); if (!r.ok) throw new Error(url+" "+r.status); return r.json(); }
async function loadProgram(){
  try {
    let prog = await fetchJson("../program.json");
    for (const f of ["../program-overrides.json","../gym-overrides.json"]) {
      try { prog = mergeProgram(prog, await fetchJson(f)); } catch {}
    }
    P = prog; save(K.program, P);
  } catch (e) {
    P = load(K.program, null) || load("workoutProgram", null);
    if (!P) throw e;
  }
  try { CFG = await fetchJson("../planner.json"); save(K.planner, CFG); }
  catch (e) { CFG = load(K.planner, null); if (!CFG) throw e; }
  indexProgram();
  CAT = Planner.catalog(P, CFG);
}
function eachExercise(fn){
  for (const day of Object.values(P.days || {})) {
    for (const s of day.steps || []) { fn(s); (s.parts||[]).forEach(fn); }
    for (const s of day.gymPlan?.steps || []) { fn(s); (s.parts||[]).forEach(fn); }
  }
  Object.values(GYM_VARIANTS).flat().forEach(fn);
}
function indexProgram(){
  LEGACY = {}; EXINFO = {};
  eachExercise(s => {
    if (!s || s.type === "rest" || !s.title) return;
    const k = exKey(s.title);
    if (s.legacyTitle) LEGACY[exKey(s.legacyTitle)] = k;
    if (!EXINFO[k]) EXINFO[k] = {title:s.title, imageKey:s.imageKey, image:s.image, tags:s.tags||[]};
  });
}
const canonKey = title => { const k = exKey(title); return LEGACY[k] || k; };
function imageFor(item){
  if (!item) return null;
  if (typeof item.image === "string" && item.image.trim()) return item.image.startsWith("./") ? "../"+item.image.slice(2) : item.image;
  if (item.imageKey) return "../assets/exercises/"+item.imageKey+".webp";
  const info = EXINFO[canonKey(item.title)];
  if (info && info !== item && (info.imageKey || info.image)) return imageFor(info);
  return null;
}
function scheme(sets, reps){
  sets = Number(sets) || 0; if (!sets) return null;
  const r = String(reps || "");
  if (/\d\s*s\b|sek|min/i.test(r) || /rat/i.test(r)) return null;
  const m = r.match(/(\d+)\s*[–-]\s*(\d+)/);
  if (m) return {sets, min:+m[1], max:+m[2]};
  const one = r.match(/^\s*(\d+)\b/);
  return one ? {sets, min:+one[1], max:+one[1]} : null;
}
const isUnilateral = reps => /kiekvienai|rankai|\/\s*(leg|arm|side)/i.test(String(reps||""));
const isAssisted = title => /assisted|asistuot/i.test(String(title||""));

/* ---------------- storage access ---------------- */
const lifts = () => load(K.lifts, {});
const sessions = () => load(K.sessions, {});
const gyms = () => load(K.gym, {});
function addLift(title, entry){
  const all = lifts(), k = canonKey(title);
  const list = (all[k] || []).filter(e => e.date !== entry.date);
  list.push(entry); list.sort((a,b)=>a.date.localeCompare(b.date));
  all[k] = list.slice(-60); save(K.lifts, all);
}

/* ---------------- v1 import (read-only) ---------------- */
function importV1(force){
  if (!force && load(K.imported, null)) return null;
  const stats = {lifts:0, gym:0, sessions:0};
  const L = lifts(), S = sessions(), G = gyms(), M = load(K.manual, {});
  const pushLift = (title, e) => {
    const k = canonKey(title); const list = L[k] || [];
    if (list.some(x => x.date === e.date)) return;
    list.push(e); list.sort((a,b)=>a.date.localeCompare(b.date)); L[k] = list; stats.lifts++;
  };
  // morning progression history: "dayKey::title" -> {date,weight,reps,rir,pain}
  for (const [key, v] of Object.entries(load("workoutProgressHistoryV1", {}) || {})) {
    if (!v?.date) continue;
    const title = key.split("::").slice(1).join("::");
    pushLift(title, {date:v.date, w:v.weight ?? "", reps:(v.reps||[]).map(Number).filter(n=>n>0), rir:v.rir ?? "", pain:v.pain ?? "", src:"v1"});
  }
  // gym journal
  const gj = load("gymJournalV27", {}) || {};
  for (const [date, types] of Object.entries(gj.records || {})) {
    for (const [type, rec] of Object.entries(types || {})) {
      if (!rec?.completed && !Object.keys(rec?.items || {}).length) continue; // opened but never used
      if (!G[date]) { G[date] = {type, status: rec.completed ? "done" : (date < today() ? "done" : "in_progress"), items:{}, order:[], imported:true}; stats.gym++; }
      for (const [id, item] of Object.entries(rec.items || {})) {
        const title = gymIdTitle(id) || item.title || id;
        const sets = (item.sets || []).map(s => ({kg:s.kg||"", reps: s.reps || minSide(s.left, s.right) || "", rir:s.rir||"", done: !!(s.reps || s.left || s.right)}));
        if (!G[date].items[id]) G[date].items[id] = {sets, done: !!item.done, note:item.note||""};
        const w = sets.find(s=>s.kg)?.kg || "";
        const reps = sets.map(s=>Number(s.reps)).filter(n=>n>0);
        if (w || reps.length) pushLift(title, {date, w, reps, rir: minNum(sets.map(s=>s.rir)), pain:"", src:"v1-gym"});
      }
    }
  }
  if (!Object.keys(gj.records || {}).length && gj.baseline) {
    for (const [id, b] of Object.entries(gj.baseline)) pushLift(gymIdTitle(id) || id, {date:b.date, w:b.weight||"", reps:[], rir:"", pain:"", src:"v1-baseline"});
  }
  for (const [date, log] of Object.entries(load("workoutGymLogV1", {}) || {})) {
    if (G[date] || !log) continue;
    if (!["done","planned","skipped"].includes(log.status)) continue;
    G[date] = {type: log.templateKey || (log.dayKey==="thursday"?"B":"A"), status: log.status === "planned" && date < today() ? "skipped" : log.status, items:{}, order:[], imported:true}; stats.gym++;
  }
  for (const [date, log] of Object.entries(load("workoutSessionLogV2", {}) || {})) {
    if (S[date] || !log?.steps) continue;
    S[date] = {dayKey:log.dayKey, status: log.sessionStatus === "in_progress" ? "partial" : "done", imported:true,
      steps: log.steps.map(s => ({title:s.title, status:s.status, plannedSets:s.plannedSets||0, completedSets:s.completedSets||0, tags:s.tags||[]}))};
    stats.sessions++;
  }
  for (const [date, v] of Object.entries(load("workoutManualArmSetsV26", {}) || {})) if (!M[date]) M[date] = {biceps:+v.biceps||0, triceps:+v.triceps||0};
  save(K.lifts, L); save(K.sessions, S); save(K.gym, G); save(K.manual, M);
  save(K.imported, {at:new Date().toISOString(), stats});
  return stats;
}
function minSide(a, b){ const x = [a,b].map(Number).filter(n=>n>0); return x.length ? String(Math.min(...x)) : ""; }
function minNum(arr){ const x = arr.filter(v => v !== "" && v != null).map(Number).filter(n => Number.isFinite(n)); return x.length ? String(Math.min(...x)) : ""; }

/* ---------------- progression advice ---------------- */
function stepFor(w){ return w < 8 ? 1 : w < 20 ? 2 : 2.5; }
function roundW(x){ return Math.round(x*2)/2; }
// Svoris kiekvienai serijai (ws) ir trumpas užrašas: „35 kg“ arba „25/30/35 kg“.
const setWeights = e => e?.ws?.length ? e.ws : num(e?.w) === null ? [] : (e.reps?.length ? e.reps : [0]).map(() => e.w);
function fmtWs(ws){ const n = ws.map(num); return !n.some(x => x !== null) ? "–" : new Set(n).size === 1 ? fmtW(ws[0]) : n.map(x => x === null ? "–" : Math.round(x*10)/10).join("/") + " kg"; }
const sumReps = e => (e?.reps || []).reduce((a,b)=>a+(Number(b)||0), 0);
function advise(title, sch){
  const assisted = isAssisted(title);
  const hist = (lifts()[canonKey(title)] || []).filter(e => e.date < today());
  const last = hist[hist.length-1], prev = hist[hist.length-2];
  const res = {weight: last?.w ?? "", weights: setWeights(last), reps: last?.reps || [], text:"", tone:"", last};
  if (!sch) return res;
  if (!last) { res.text = assisted ? "Pirmas įrašas: įrašyk asistavimo svorį ir pakartojimus." : `Pirmas įrašas: rinkis svorį, su kuriuo ${sch.max} pakartojimų liktų 1–2 atsargoje.`; return res; }
  const w = num(last.w);
  const n = sch.sets;
  const full = e => e && (e.reps||[]).length >= n && e.reps.slice(0,n).every(r=>r>0);
  const top = e => full(e) && e.reps.slice(0,n).every(r=>r>=sch.max);
  const low = e => e && (e.reps||[]).some(r=>r>0 && r<sch.min);
  const sameW = (a,b) => a && b && setWeights(a).join() === setWeights(b).join();
  const shift = f => { if (w === null) return; res.weights = res.weights.map(x => num(x) === null ? x : roundW(f(num(x)))); res.weight = roundW(f(w)); };
  const up = assisted ? (w === null ? "imk silpnesnę gumą" : "mažink asistavimą") : "didink svorį";
  const down = assisted ? (w === null ? "imk stipresnę gumą" : "padidink asistavimą") : w === null ? "palengvink atlikimą" : "sumažink svorį";
  const kg = () => w === null ? "" : `: ${fmtWs(res.weights)}`;
  if (last.hurt || Number(last.pain) >= 4) {
    // Didinant svorį kas seriją grįžtame prie ankstesnio (dar neskaudėjusio) svorio, kitaip – 10 % mažiau.
    const levels = [...new Set(res.weights.map(num).filter(x => x !== null))].sort((a, b) => a - b);
    if (!assisted && levels.length > 1) { const cap = levels[levels.length-2]; shift(x => Math.min(x, cap)); }
    else shift(x => assisted ? x*1.1 : x*0.9);
    res.text = `Praeitą kartą ${last.hurt ? "skaudėjo" : `skausmas ${last.pain}/10`} – ${down}${kg()} ir trumpink amplitudę.`; res.tone = "warn"; return res;
  }
  if (!(last.reps||[]).some(r=>r>0)) { res.text = `Žinomas svoris ${fmtW(last.w)}. Įrašyk pakartojimus – tada galėsiu patarti tiksliau.`; return res; }
  if (top(last) && top(prev) && sameW(last, prev)) {
    shift(x => assisted ? Math.max(0, x - stepFor(x)) : x + stepFor(x));
    res.reps = [];
    res.text = `Viršutinė riba (${sch.max}) pasiekta 2 kartus – ${up}${w === null ? "" : `${kg()} (arba mažiausias turimas žingsnis)`}. Pakartojimai vėl nuo ${sch.min}.`;
    res.tone = "up"; return res;
  }
  if (top(last)) { res.text = `Viršutinė riba pasiekta. Pakartok${w === null ? "" : ` su ${fmtWs(res.weights)}`} – jei vėl pavyks, kitą kartą ${up}.`; res.tone = "good"; return res; }
  if (low(last) && low(prev) && sameW(last, prev)) {
    shift(x => assisted ? x + stepFor(x) : Math.max(0, x - stepFor(x)));
    res.text = `Du kartus nepasiekta ${sch.min} – ${down}${kg()}. Švari technika svarbiau už svorį.`; res.tone = "warn"; return res;
  }
  if (Number(last.rir) === 0 && low(last)) { res.text = "Praeitą kartą ėjai iki ribos (RIR 0). Tas pats svoris, sustok likus 1–2 pakartojimams."; return res; }
  const total = sumReps(last);
  res.text = `Tas pats svoris. Tikslas – bent ${total+1} pakartojimų iš viso (praeitą kartą ${total}).`;
  return res;
}
function lastLine(e){
  if (!e) return "";
  const reps = (e.reps||[]).length ? e.reps.join("/") : "pakartojimai neįrašyti";
  return `Praeitą kartą (${shortDate(e.date)}): ${e.w !== "" && e.w != null ? fmtWs(setWeights(e))+" × " : ""}${reps}`;
}
function deloadSignal(){
  const L = lifts(), t = today(); let declining = 0, pains = 0;
  for (const list of Object.values(L)) {
    const recent = list.filter(e => daysBetween(e.date, t) <= 28 && (e.reps||[]).length);
    if (recent.length >= 3) {
      const [a,b,c] = recent.slice(-3);
      if (a.w === b.w && b.w === c.w && sumReps(a) > sumReps(b) && sumReps(b) > sumReps(c)) declining++;
    }
    pains += list.filter(e => daysBetween(e.date, t) <= 14 && Number(e.pain) >= 4).length;
  }
  if (lightActive()) return null;
  if (declining >= 2) return "Keliuose pratimuose rezultatai krenta 3 kartus iš eilės su tuo pačiu svoriu.";
  if (pains >= 2) return "Per 2 savaites kelis kartus pažymėtas skausmas ≥ 4/10.";
  // six straight weeks with ≥3 workouts and no light week
  const S = sessions(), G = gyms(); let streak = 0;
  for (let w = 1; w <= 8; w++) {
    let n = 0;
    for (let d = 0; d < 7; d++) { const k = addDays(t, -(w*7) + d); if (S[k]?.status === "done" || G[k]?.status === "done") n++; }
    if (n >= 3) streak++; else break;
  }
  const lastLight = settings.lastLightStart ? daysBetween(settings.lastLightStart, t) : 999;
  if (streak >= 6 && lastLight > 42) return "Jau 6+ savaites treniruojiesi be lengvesnės savaitės.";
  return null;
}
// The time limit is a choice for one day only; tomorrow starts with the full session again.
const capToday = () => settings.capDate === today() ? (settings.cap || 0) : 0;
const lightActive = (date=today()) => !!settings.lightUntil && date <= settings.lightUntil;

/* ---------------- gym plans ---------------- */
function gymPlanRaw(type){ return P?.days?.[type === "B" ? "thursday" : "monday"]?.gymPlan || null; }
function gymIdTitle(id){
  for (const type of ["A","B"]) { const it = gymItems(type).find(x => x.id === id); if (it) return it.title; }
  return V1_GYM_NAMES[id] || null;
}
function gymItems(type, rec){
  const plan = gymPlanRaw(type); if (!plan) return [];
  const out = [];
  for (const step of plan.steps || []) {
    if (step.type === "rest" || step.id === "transition") continue;
    if (step.parts?.length) {
      const names = step.parts.map(p=>p.title);
      step.parts.forEach(p => out.push({id:GYM_CANON[p.id]||p.id, title:p.title, sets:Number(p.sets||step.sets||0), reps:p.reps||"", comment:p.comment||step.comment||"",
        tags:p.tags||[], imageKey:p.imageKey, image:p.image, tier:step.tier, superset:names.filter(n=>n!==p.title)}));
    } else {
      const checklist = step.mode === "timed";
      out.push({id:GYM_CANON[step.id]||step.id, title:step.title, sets:checklist?0:Number(step.sets||0), reps:step.reps||"", comment:step.comment||step.details||"",
        tags:step.tags||[], imageKey:step.imageKey, image:step.image, tier:step.tier, checklist, minutes: checklist ? Math.round((step.slotSec||0)/60) : 0});
    }
  }
  // de-duplicate ids within one plan
  const seen = new Set(); const items = out.filter(x => !seen.has(x.id) && seen.add(x.id));
  if (!rec) return items;
  const variants = rec.variants || {};
  const mapped = items.map(it => {
    const alts = GYM_VARIANTS[it.id] || [], used = id => { const e = rec.items?.[id]; return !!e && (e.done || (e.sets||[]).some(s => s.done)); };
    // Senuose įrašuose pagrindinis pratimas galėjo būti kitas – rodome tą, kuris iš tikrųjų atliktas.
    const v = alts.find(x => x.id === variants[it.id]) || (!variants[it.id] && variants[it.id] !== "" && !used(it.id) ? alts.find(x => used(x.id)) : null);
    return v ? {...it, ...v, original:it.id, superset:[]} : it;
  });
  const order = (rec.order||[]).filter(id => mapped.some(m => (m.original||m.id) === id || m.id === id));
  const rest = mapped.filter(m => !order.includes(m.original||m.id));
  return [...order.map(id => mapped.find(m => (m.original||m.id) === id)).filter(Boolean), ...rest];
}
function lastGymDone(before=today()){
  const G = gyms();
  const done = Object.keys(G).filter(d => d < before && G[d]?.status === "done").sort();
  return done.length ? {date:done[done.length-1], ...G[done[done.length-1]]} : null;
}
function suggestedGym(){ const l = lastGymDone(); return l ? (l.type === "A" ? "B" : "A") : "A"; }
const gymActiveOn = date => ["planned","in_progress","done"].includes(gyms()[date]?.status);

/* ---------------- history ledger: what was trained, by date ---------------- */
// Gym record -> sets per muscle tag. "expected" counts the template (planned / in-progress gym today).
function gymTagSets(rec, expected){
  const v = {}; const add = (tags, n) => (tags||[]).forEach(t => v[t] = (v[t]||0) + n);
  const noItems = !Object.keys(rec.items || {}).length;
  for (const it of gymItems(rec.type, rec)) {
    const e = rec.items?.[it.id];
    const full = it.checklist ? 1 : (it.sets || 1);
    let n;
    if (expected || (noItems && (rec.imported || rec.quick))) n = full;
    else n = e ? (it.checklist ? (e.done ? 1 : 0) : (e.sets||[]).filter(s => s.done).length) : 0;
    add(it.tags, n);
  }
  return v;
}
function ledger(includeExpected=true){
  const out = [], t = today();
  const S = sessions(), G = gyms(), M = load(K.manual, {});
  for (const [date, s] of Object.entries(S)) {
    const tags = {}, blocks = new Set(); let yoga = null;
    for (const r of s.steps || []) {
      if (r.yogaModules && r.status !== "skipped") yoga = r.yogaModules;
      const n = r.plannedSets ? Number(r.completedSets)||0 : (r.status === "full" ? 1 : r.status === "partial" ? .5 : 0);
      (r.tags||[]).forEach(x => tags[x] = (tags[x]||0) + n);
      if (r.status !== "skipped") { const b = r.blockId || CAT?.byTitle[exKey(r.title)]; if (b) blocks.add(b); }
    }
    out.push({date, kind:"morning", tags, blocks:[...blocks], yoga, load:[...blocks].reduce((a, b) => a + (CAT?.byId[b]?.load || 0), 0)});
  }
  for (const [date, g] of Object.entries(G)) {
    if (!g?.type) continue;
    const actual = g.status === "done" || (g.status === "in_progress" && date < t);
    const expected = includeExpected && date === t && (g.status === "planned" || g.status === "in_progress");
    if (!actual && !expected) continue;
    out.push({date, kind:"gym", tags:gymTagSets(g, !actual), blocks:[], load:8, expected:!actual});
  }
  for (const [date, m] of Object.entries(M)) out.push({date, kind:"manual", tags:{biceps:+m.biceps||0, triceps:+m.triceps||0}, blocks:[], load:0});
  return out;
}
let TARGETS = null;
const targets = () => TARGETS || (TARGETS = Object.assign(plannedWeekly(), CFG?.targets || {}));

/* ---------------- morning plan building (dynamic, no weekdays) ---------------- */
function normalize(steps){
  const out = [];
  for (const s of steps) {
    if (!s || !(Number(s.slotSec) > 0)) continue;
    if (s.type === "rest" && (!out.length || out[out.length-1].type === "rest")) { if (out.length) out[out.length-1].slotSec += Number(s.slotSec); continue; }
    out.push(s);
  }
  while (out.length && out[out.length-1].type === "rest") out.pop();
  return out;
}
const total = steps => steps.reduce((a,s)=>a+Number(s.slotSec||0), 0);
function reduceSets(step){
  if (step.type === "rest" || !(step.sets >= 2)) return step;
  const n = step.sets - 1;
  // Sumažinus serijų skaičių, neperdalijam tricepsų darbo ir poilsio sekundžių.
  const slotSec = step.tags?.includes("triceps") ? n * step.workSec + (n - 1) * step.restSec
    : Math.max(60, Math.round(step.slotSec*n/step.sets));
  return {...step, sets:n, slotSec,
    parts: step.parts?.map(p => ({...p, sets: Math.max(1, (p.sets||step.sets) - 1)}))};
}
function stepTags(s){ return s.tags?.length ? s.tags : [...new Set((s.parts||[]).flatMap(p=>p.tags||[]))]; }
function stepRank(s){ const t = stepTags(s); return t.length ? Math.min(...t.map(x => TAG_RANK[x] ?? 3)) : 3; }
function trimToCap(steps, cap, size=total){
  const removed = [];
  let list = steps.slice();
  const tierOrder = {T3:0, T2:1};
  const cand = () => list.map((s,i)=>({s,i})).filter(x => x.s.type !== "rest" && x.s.tier !== "T1")
    .sort((a,b) => (tierOrder[a.s.tier] ?? 1) - (tierOrder[b.s.tier] ?? 1) || stepRank(b.s) - stepRank(a.s) || size([b.s]) - size([a.s]));
  while (size(list) > cap) {
    const c = cand()[0]; if (!c) break;
    removed.push(c.s.title);
    const drop = new Set([c.i]);
    // Jei išimamas pratimas po stovėsenos, jos poilsis lieka iki kito pratimo.
    const keepRest = list[c.i-2]?.blockId === "handstand" && list[c.i-1]?.type === "rest";
    if (list[c.i-1]?.type === "rest" && !keepRest) drop.add(c.i-1);
    else if (list[c.i+1]?.type === "rest") drop.add(c.i+1);
    list = normalize(list.filter((_,i) => !drop.has(i)));
  }
  let guard = 0;
  while (size(list) > cap && guard++ < 30) {
    const idx = list.findIndex(s => s.tier !== "T1" && s.sets >= 2) ;
    const any = idx >= 0 ? idx : list.findIndex(s => s.sets >= 2);
    if (any < 0) break;
    list[any] = reduceSets(list[any]);
  }
  return {steps:list, removed};
}
// The plan only depends on history before `date` (+ gym today), so it stays the same all day
// unless the gym is marked or "Kitas variantas" is pressed.
function planFor(date, extra=[]){
  const entries = ledger().filter(e => !(e.kind === "morning" && e.date >= date)).concat(extra);
  const variant = settings.variant?.date === date ? (settings.variant.n || 0) : 0;
  return Planner.plan({cat:CAT, cfg:CFG, date, entries, targets:targets(), variant,
    gymToday: date === today() && gymActiveOn(date), trimT3: !!settings.gymTrimT3});
}
function whyLines(plan){
  const out = [], bal = plan.balance || {}, prio = CFG.tagPriority || {};
  if (plan.light) out.push("Lengvesnė diena: kelias dienas iš eilės treniravaisi, todėl šiandien daugiau mobilumo.");
  if (plan.gymToday) out.push("Šiandien sporto salė – rytas lengvesnis, bicepsai paliekami salei.");
  const covered = new Set(plan.blocks.flatMap(id => Object.keys(CAT.byId[id]?.tags || {})));
  const short = Object.entries(bal).filter(([t, b]) => t !== "pelvic_floor" && (prio[t] ?? 1) >= 2 && b.target >= 4 && covered.has(t) && b.done < b.target)
    .sort((a, b) => a[1].done/a[1].target - b[1].done/b[1].target).slice(0, 4);
  if (short.length) out.push("Labiausiai trūksta (7 d.): " + short.map(([t, b]) => `${TAG_LT[t]||t} ${b.done}/${b.target}`).join(" · "));
  const blocked = Object.entries(plan.blockedTags || {}).filter(([t]) => (prio[t] ?? 1) >= 2 && !(plan.gymToday && t === "biceps"));
  for (const [t, b] of blocked) out.push(`${TAG_LT[t]||t} – atsigauna (${b.gym ? "salė" : "treniruota"} ${b.days === 0 ? "šiandien" : b.days === 1 ? "vakar" : "prieš " + b.days + " d."}).`);
  return out;
}
function buildMorning(date=today(), extra=[]){
  const plan = planFor(date, extra);
  let steps = plan.steps;
  const notes = [];
  const baseSec = total(normalize(clone(steps)));
  const isToday = date === today();
  const fatigue = isToday && settings.fatigue?.date === today() ? settings.fatigue.value : "";
  if (fatigue || lightActive(date)) {
    steps = steps.map(reduceSets);
    notes.push(fatigue ? `Savijauta (${FATIGUE.find(f=>f[0]===fatigue)?.[1].toLowerCase()}): po 1 seriją mažiau.` : "Lengvesnė savaitė: po 1 seriją mažiau.");
  }
  steps = normalize(steps);
  const cap = isToday ? capToday() : 0;
  // The short get-ready breaks between yoga poses (up to ~2 min) do not push yoga out of a shorter workout.
  const core = list => total(list) - list.flatMap(s => s.segments || []).reduce((a, g) => a + (g.moveSec || 0), 0);
  if (cap && cap*60 < core(steps)) {
    const r = trimToCap(steps, cap*60, core); steps = r.steps;
    notes.push(`Laiko riba ${cap} min` + (r.removed.length ? ": išimta – " + r.removed.join(", ") + "." : ": sumažintos serijos."));
  }
  const focus = plan.focus.map(t => TAG_LT[t] || t).join(" · ") || "Mobilumas ir atsistatymas";
  return {dayKey:"auto", date, label:"Rytinė treniruotė", focus, equipment:plan.eq, steps, totalSec:total(steps), baseSec, notes, why:whyLines(plan), plan};
}
// Tomorrow's preview assumes today's plan gets done (unless it already is).
function previewTomorrow(todayDay){
  const t = today(), extra = [];
  if (sessions()[t]?.status !== "done" && todayDay) {
    const tags = {}; let ld = 0;
    for (const id of todayDay.plan.blocks) { const b = CAT.byId[id]; if (!b) continue; ld += b.load; for (const [k, n] of Object.entries(b.tags)) tags[k] = (tags[k]||0) + n; }
    extra.push({date:t, kind:"morning", tags, blocks:todayDay.plan.blocks, yoga:todayDay.plan.yogaModules, load:ld});
  }
  const saved = settings.variant; settings.variant = null;
  try { return buildMorning(addDays(t, 1), extra); } finally { settings.variant = saved; }
}

/* ---------------- timeline ---------------- */
function phasesFor(s){
  // The break between exercises is the get-ready time for the next one.
  if (s.type === "rest") return [{kind:"prep", label:"Pasiruošk", sub:"", w:1}];
  const segs = s.segments || [];
  if (segs.length && segs.some(g => g.pose)) return segs.flatMap((g, k) => [
    ...(k && g.moveSec ? [{kind:"prep", label:"Pasiruošk", sub:"", w:g.moveSec, fixed:true}] : []),
    {kind:"pose", label:"Joga", name:g.name, sub:`Poza ${k+1}/${segs.length}` + (g.round > 1 ? ` · ${g.round} ratas` : ""), cue:g.cue||"", pose:g.pose, n:k+1, of:segs.length, w:g.sec||1}]);
  if (segs.length) return segs.map(g => ({kind:"work", label:"Darbas", sub:g.name, cue:g.cue||"", w:g.sec||1}));
  const n = Math.max(0, Number(s.sets) || 0);
  if (s.mode === "superset" && s.parts?.length >= 2) {
    const out = [];
    for (let r = 0; r < Math.max(1,n); r++) {
      out.push({kind:"work", label:"Darbas", sub:`Ratas ${r+1}/${Math.max(1,n)} · ${s.parts[0].reps||""}`, part:0, round:r, w:s.parts[0].workSec||40});
      out.push({kind:"switch", label:"Keisk pratimą", sub:s.parts[1].title, w:s.transitionSec||10});
      out.push({kind:"work", label:"Darbas", sub:`Ratas ${r+1}/${Math.max(1,n)} · ${s.parts[1].reps||""}`, part:1, round:r, w:s.parts[1].workSec||40});
      if (r < n-1) out.push({kind:"rest", label:"Poilsis", sub:`Po rato ${r+1}`, w:s.restSec||45});
    }
    return out;
  }
  if (n >= 1 && s.sides) {
    // One leg/arm, a short switch, the other side – then rest before the next set.
    const out = [], side = (s.sideSec || (s.workSec || 60) / 2), sw = s.switchSec || 12;
    for (let r = 0; r < n; r++) {
      const set = n > 1 ? `Serija ${r+1}/${n} · ` : "";
      out.push({kind:"work", label:"Darbas · kairė", sub:set + "Kairė" + (s.reps ? " · " + s.reps : ""), round:r, side:"L", w:side});
      out.push({kind:"switch", label:"Keisk pusę", sub:"Toliau: dešinė", side:"switch", w:sw, fixed:true});
      out.push({kind:"work", label:"Darbas · dešinė", sub:set + "Dešinė" + (s.reps ? " · " + s.reps : ""), round:r, side:"R", w:side});
      if (r < n-1) out.push({kind:"rest", label:"Poilsis tarp serijų", sub:`Kita: serija ${r+2}/${n} · kairė`, w:s.restSec||30});
    }
    return out;
  }
  if (n >= 1 && (s.mode === "reps" || (n > 1 && s.workSec))) {
    const out = [];
    for (let r = 0; r < n; r++) {
      out.push({kind:"work", label:"Darbas", sub:`Serija ${r+1}/${n}` + (s.reps ? " · "+s.reps : ""), round:r, w:s.workSec||45});
      if (r < n-1) out.push({kind:"rest", label:"Poilsis tarp serijų", sub:`Kita: serija ${r+2}/${n}`, w:s.restSec||45});
    }
    return out;
  }
  return [{kind:"work", label:"Darbas", sub:s.reps||"", w:1}];
}
const baseName = name => String(name || "").replace(/ — (Left|Right)$/, "");
function targetOf(s, ph){
  if (ph.kind === "pose") return {i:ph.i, pose:ph, title:ph.name, name:baseName(ph.name), cue:ph.cue || s.comment || "", key:"pose:"+ph.name};
  const part = s.mode === "superset" && ph.part != null ? s.parts?.[ph.part] : null;
  const item = part || s;
  return {i:ph.i, item, part:ph.part, title:item.title, name:item.title, cue:(s.segments?.length && ph.cue) || item.comment || s.comment || s.details || "", key:"ex:"+ph.i+":"+item.title};
}
function buildTimeline(steps){
  const tl = [], bounds = []; let t = 0;
  steps.forEach((s, i) => {
    const slot = Number(s.slotSec) || 0, start = t;
    const prep = s.type === "rest" ? 0 : (i === 0 || steps[i-1].type !== "rest") ? Math.min(10, Math.floor(slot/4)) : 0;
    if (prep) tl.push({i, kind:"prep", label:"Pasiruošk", sub:"", start:t, end:t+prep});
    const raw = phasesFor(s), usable = slot - prep;
    const fixed = raw.filter(p => p.fixed).reduce((a,p)=>a+p.w, 0);
    const flexW = raw.filter(p => !p.fixed).reduce((a,p)=>a+p.w, 0) || 1;
    const k = fixed < usable * 0.6 ? (usable - fixed) / flexW : usable / (fixed + flexW);
    const len = p => p.fixed && fixed < usable * 0.6 ? p.w : p.w * k;
    let acc = 0, cur = t + prep;
    raw.forEach((p, j) => {
      acc += len(p);
      const end = j === raw.length-1 ? start + slot : t + prep + Math.round(acc);
      if (end > cur) { tl.push({...p, i, start:cur, end}); cur = end; }
    });
    t = start + slot; bounds.push({start, end:t});
  });
  // Every phase knows what it is about: work phases – themselves, pauses – the exercise or pose that comes next.
  let nextT = null;
  for (let k = tl.length-1; k >= 0; k--) {
    const ph = tl[k];
    if (ph.kind === "work" || ph.kind === "pose") nextT = targetOf(steps[ph.i], ph);
    ph.target = nextT;
  }
  return {tl, bounds, total:t};
}

/* ---------------- audio / voice / wake ---------------- */
let audioCtx = null;
function audio(){ try { audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)(); if (audioCtx.state === "suspended") audioCtx.resume(); } catch {} return audioCtx; }
function beep(kind){
  if (!settings.sound) return; const ctx = audio(); if (!ctx) return;
  const now = ctx.currentTime;
  const tones = kind === "count" ? [[660,0,.1]] : kind === "done" ? [[523,0,.22],[659,.26,.22],[784,.52,.42]] :
    kind === "rest" ? [[494,0,.18],[392,.2,.28]] : [[587,0,.16],[784,.18,.26]];
  for (const [hz, d, dur] of tones) {
    const o = ctx.createOscillator(), g = ctx.createGain(), at = now + d;
    o.type = "sine"; o.frequency.setValueAtTime(hz, at);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(.2, at+.015); g.gain.exponentialRampToValueAtTime(.0001, at+dur);
    o.connect(g); g.connect(ctx.destination); o.start(at); o.stop(at+dur+.02);
  }
  if (navigator.vibrate && (kind === "go" || kind === "done")) navigator.vibrate(kind === "done" ? [90,80,130] : 60);
}
function say(text){
  if (!settings.voice || !("speechSynthesis" in window) || !text) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/\bDB\b/g,"dumbbell").replace(/\bTRX\b/g,"T R X").replace(/—/g,","));
    u.lang = "en-US"; u.rate = 1.05;
    const v = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith("en")); if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch {}
}
let wakeLock = null;
async function wake(on){
  try {
    if (on) { if ("wakeLock" in navigator && (!wakeLock || wakeLock.released) && document.visibilityState === "visible") { wakeLock = await navigator.wakeLock.request("screen"); $("#sWake").textContent = "Ekranas neužges, kol vyksta treniruotė."; } }
    else if (wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { $("#sWake").textContent = ""; }
}

/* ---------------- morning session runtime ---------------- */
let A = null, T = null, loopId = null, lastNow = 0, lastPhaseKey = "", lastStepRendered = -1, lastPersist = 0;
function startMorning(){
  const day = buildMorning(today());
  if (!day.steps.length) { toast("Pratimų nepavyko sudaryti."); return; }
  A = {v:3, date:today(), dayKey:"auto", day, elapsed:0, reached:[], logs:{}, running:true, startedAt:new Date().toISOString()};
  audio(); try { speechSynthesis?.getVoices(); } catch {}
  openSession();
}
function resumeMorning(){
  A = load(K.active, null); if (!A) return; A.running = true; audio(); openSession();
}
function openSession(){
  T = buildTimeline(A.day.steps);
  lastPhaseKey = ""; lastStepRendered = -1;
  show("session");
  try { document.documentElement.requestFullscreen?.().catch(()=>{}); } catch {}
  wake(true);
  renderSegments();
  lastNow = performance.now();
  clearInterval(loopId); loopId = setInterval(loop, 200);
  loop(true);
}
function curIndex(){ const e = Math.min(A.elapsed, T.total - 0.001); return T.bounds.findIndex(b => e >= b.start && e < b.end); }
function curPhase(){ const e = Math.min(A.elapsed, T.total - 0.001); return T.tl.find(p => e >= p.start && e < p.end) || T.tl[T.tl.length-1]; }
function loop(force){
  const now = performance.now(); const dt = Math.min(5, (now - lastNow)/1000); lastNow = now;
  if (A.running && !force) A.elapsed = Math.min(T.total, A.elapsed + dt);
  const i = curIndex();
  if (i >= 0) A.reached[i] = Math.max(A.reached[i] || 0, A.elapsed - T.bounds[i].start);
  if (A.elapsed >= T.total) { finishMorning(); return; }
  renderSession(i);
  if (now - lastPersist > 2000 || force) { save(K.active, A); lastPersist = now; }
}
function renderSegments(){
  $("#sSegments").innerHTML = A.day.steps.map(s => `<span class="seg${s.type==="rest"?" rest":""}" style="flex:${s.slotSec}"><i></i></span>`).join("");
}
function renderSession(i){
  const s = A.day.steps[i], ph = curPhase();
  const left = ph.end - A.elapsed, plen = ph.end - ph.start;
  const key = i+":"+ph.start;
  // phase change cues
  if (key !== lastPhaseKey) {
    const first = lastPhaseKey === "";
    lastPhaseKey = key;
    if (!first || A.elapsed < 1) {
      const k = T.tl.indexOf(ph), prev = T.tl[k-1];
      beep(ph.kind === "rest" || (s.type === "rest" && prev) ? "rest" : ph.kind === "prep" || ph.kind === "switch" ? "count" : "go");
      // The name is said when the get-ready time starts, never at the start of the exercise itself.
      if (ph.kind === "switch" && ph.side) say("Switch sides");
      else if (ph.kind !== "work" && ph.kind !== "pose" && ph.target) {
        const same = prev && prev.target?.key === ph.target.key, inYoga = ph.target.pose && prev?.kind === "pose";
        if (inYoga) say(ph.target.title);
        else if (ph.kind === "prep" || !same) say((prev ? "Next: " : "First: ") + (ph.target.pose ? "yoga. " : "") + ph.target.title);
      }
    }
  }
  if (A.running && left <= 3.05 && left > 0.2 && plen >= 8) {
    const sec = Math.ceil(left); if (A._cd !== key+":"+sec) { A._cd = key+":"+sec; beep("count"); }
  }
  // step-level content (only when step changes)
  if (i !== lastStepRendered) { lastStepRendered = i; renderStepStatic(i); }
  // header
  $("#sTotalLeft").textContent = fmt(T.total - A.elapsed);
  $$("#sSegments .seg i").forEach((el, k) => {
    const b = T.bounds[k]; const f = A.elapsed >= b.end ? 1 : A.elapsed <= b.start ? 0 : (A.elapsed - b.start)/(b.end - b.start);
    el.style.width = (f*100).toFixed(1)+"%";
  });
  // phase box
  const box = $("#sPhaseBox");
  box.className = "s-phase " + ph.kind + (A.running ? "" : " paused");
  $("#sPhaseLabel").textContent = A.running ? ph.label : "Pauzė · " + ph.label;
  $("#sPhaseTime").textContent = fmt(Math.ceil(left - 0.05));
  $("#sPhaseSub").textContent = ph.kind === "prep" ? "Pradžia už " + Math.ceil(left) + " s" : (ph.sub || "");
  $("#sPhaseBar").style.width = (Math.min(1, (A.elapsed - ph.start)/plen)*100).toFixed(1)+"%";
  // title, picture and cue: the current exercise, or – while getting ready – the coming one
  const tg = ph.target, upcoming = ph.kind === "prep" || (ph.kind !== "work" && ph.kind !== "pose" && tg.part != null);
  const title = tg.title, cue = tg.cue, mediaKey = tg.key, media = () => tg.pose ? poseMarkup(tg.pose) : mediaForItem(tg.item);
  const work = A.day.steps.filter(x => x.type !== "rest"), wn = work.indexOf(A.day.steps[tg.i]) + 1;
  const kicker = tg.pose ? `${upcoming ? "Kita poza" : "Poza"} ${tg.pose.n} iš ${tg.pose.of}` : `${upcoming ? "Kitas pratimas" : "Pratimas"} ${wn} iš ${work.length}`;
  if ($("#sStepNo").textContent !== kicker) $("#sStepNo").textContent = kicker;
  $("#sTitle").textContent = title;
  const m = $("#sMedia");
  if (m.dataset.key !== mediaKey) { m.dataset.key = mediaKey; m.innerHTML = media(); }
  const c = $("#sCue"); if (c.dataset.text !== cue) { c.dataset.text = cue; c.textContent = cue; }
  // "Toliau" names what follows the exercise or pose on the screen.
  const sn = $("#sNext");
  const np = tg.pose && T.tl.find(p => p.i === tg.i && p.kind === "pose" && p.start >= tg.pose.end - 0.01);
  const ns = A.day.steps.slice(tg.i+1).find(x => x.type !== "rest");
  const nextTxt = np ? np.name + " · " + fmt(Math.round(np.end - np.start)) : ns ? ns.title + " · " + fmt(ns.slotSec) : "Pabaiga – peržiūra ir išsaugojimas";
  if (sn.textContent !== nextTxt) sn.textContent = nextTxt;
  $("#sPause").textContent = A.running ? "Pauzė" : "Tęsti";
  $("#sPause").classList.toggle("is-paused", !A.running);
}
function renderStepStatic(i){
  const s = A.day.steps[i], about = s.type === "rest" ? A.day.steps.slice(i+1).find(x => x.type !== "rest") || s : s;
  $("#sTier").textContent = TIER_LT[about.tier] || "";
  $("#sTier").className = "tier " + (about.tier || "");
  renderSessionLog(s);
}
function mediaForItem(item){
  if(Technique.keyFor(item))return Technique.button(item,"tech-card media-btn");
  const src = imageFor(item); if (!src) return "";
  return `<button class="media-btn" type="button" data-act="zoom" data-src="${esc(src)}" aria-label="Padidinti iliustraciją"><img src="${esc(src)}" alt="${esc(item.title)} – pratimo iliustracija" decoding="async"></button>`;
}
function poseMarkup(ph){
  return Technique.button(ph,"tech-card media-btn");
}
function logTargets(s){
  if (s.type === "rest") return [];
  const items = s.mode === "superset" && s.parts?.length ? s.parts.map(p => ({...p, sets:p.sets||s.sets})) : [s];
  return items.map(it => ({title:it.title, sch:scheme(it.sets, it.reps), reps:it.reps})).filter(x => x.sch);
}
function renderSessionLog(s){
  const box = $("#sLog"), targets = logTargets(s);
  if (!targets.length) { box.classList.add("hidden"); box.innerHTML = ""; return; }
  box.classList.remove("hidden");
  box.innerHTML = `<details class="log-details"${targets.some(t => A.logs[canonKey(t.title)]?.reps?.some(Boolean)) ? " open" : ""}>
    <summary><span>Įrašyti rezultatą</span><span class="tiny muted">neprivaloma · progresui</span></summary>
    ${targets.map(t => logBlock(t)).join("")}
  </details>`;
}
function logBlock(t){
  const k = canonKey(t.title), adv = advise(t.title, t.sch), lg = A.logs[k] || {w:"", reps:[]};
  const reps = Array.from({length:t.sch.sets}, (_, i) => lg.reps?.[i] ?? "");
  return `<div class="log-block" data-key="${esc(k)}" data-title="${esc(t.title)}">
    <div class="log-head"><b>${esc(t.title)}</b><span class="tiny muted">${t.sch.sets} × ${esc(t.reps)}</span></div>
    ${adv.last ? `<div class="tiny muted">${esc(lastLine(adv.last))}</div>` : ""}
    <div class="advice ${adv.tone}">${esc(adv.text)}</div>
    <div class="log-row">
      <label class="mini">kg<input inputmode="decimal" data-f="w" value="${esc(lg.w)}" placeholder="${esc(adv.weight)}"></label>
      ${reps.map((r,i)=>`<label class="mini">${i+1} s.<input inputmode="numeric" data-f="r" data-i="${i}" value="${esc(r)}" placeholder="${esc(adv.reps[i] ?? t.sch.max)}"></label>`).join("")}
      <button class="btn small" type="button" data-act="logSame">= kaip planas</button>
    </div>
  </div>`;
}
function onSessionLogInput(e){
  const inp = e.target.closest("input"); const blk = e.target.closest(".log-block"); if (!inp || !blk || !A) return;
  const k = blk.dataset.key; const lg = A.logs[k] || (A.logs[k] = {w:"", reps:[], title:blk.dataset.title});
  if (inp.dataset.f === "w") lg.w = inp.value.trim(); else lg.reps[+inp.dataset.i] = inp.value.trim();
  save(K.active, A);
}
function fillLogFromPlaceholders(blk){
  $$("input", blk).forEach(inp => { if (!inp.value && inp.placeholder && inp.placeholder !== "–") { inp.value = inp.placeholder; inp.dispatchEvent(new Event("input", {bubbles:true})); } });
}
function jumpTo(sec){ A.elapsed = Math.max(0, Math.min(T.total, sec)); lastPhaseKey = "x"; loop(true); }
// Going back also starts with get-ready time: the last 10 s of the break, or the step's own preparation.
function readyPoint(i){
  const prev = A.day.steps[i-1];
  return prev?.type === "rest" ? Math.max(T.bounds[i-1].start, T.bounds[i].start - 10) : T.bounds[i].start;
}
function sessionPrev(){
  let i = curIndex(); if (A.day.steps[i].type === "rest") i++;
  if (A.elapsed - readyPoint(i) > 13) return jumpTo(readyPoint(i));
  let j = i - 1; while (j >= 0 && A.day.steps[j].type === "rest") j--;
  jumpTo(readyPoint(Math.max(0, j)));
}
function sessionNext(){
  const i = curIndex(); if (i >= T.bounds.length - 1) { A.elapsed = T.total; loop(true); return; }
  jumpTo(T.bounds[i+1].start);
}
function togglePause(){ A.running = !A.running; lastNow = performance.now(); if (A.running) { audio(); wake(true); } save(K.active, A); loop(true); }
function stopLoop(){ clearInterval(loopId); loopId = null; wake(false); try { speechSynthesis.cancel(); } catch {} if (document.fullscreenElement) document.exitFullscreen?.().catch(()=>{}); }
/* ---------------- comments for every exercise and yoga pose ---------------- */
const COMMENT_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v10H11l-4 4v-4H5z"/></svg>`;
const comments = () => load(K.comments, {});
const commentFor = (date, name) => comments()[date+"|"+name]?.text || "";
function saveComment(date, t, text){
  const all = comments(), key = date+"|"+t.name; text = text.trim();
  if ((all[key]?.text || "") === text) return;
  all[key] = {date, title:t.name, kind:t.kind || (t.pose ? "pose" : "exercise"), ...(t.set ? {set:t.set} : {}), text, at:new Date().toISOString()};
  save(K.comments, all); historyChanged();
  toast(!text ? "Komentaras ištrintas" : gh.token ? "Komentaras išsaugotas" : "Išsaugota telefone. Prijunk GitHub, kad komentaras būtų perskaitytas.");
}
// list: [{name, tag, …}] – what the comment can be about; the first one is preselected.
function commentSheet(date, list, done){
  const drafts = {}; let cur = 0;
  const box = () => $("#cText"), keep = () => { drafts[cur] = box().value; };
  const store = () => { keep(); for (const [k, v] of Object.entries(drafts)) saveComment(date, list[k], v); };
  const close = ok => { sheetDismiss = null; $("#sheet").classList.remove("top"); if (ok) store(); done?.(); };
  sheet("Komentaras", `<div class="c-list" role="radiogroup" aria-label="Apie ką komentaras">${list.map((t, k) => `<button type="button" role="radio" class="c-chip" data-k="${k}">${t.tag ? `<small>${esc(t.tag)}</small>` : ""}${esc(t.name)}</button>`).join("")}</div>
    <textarea id="cText" class="g-note" rows="3" aria-label="Komentaro tekstas" placeholder="Pvz.: per sunku, skauda petį, pakeisk kitu, per trumpai…"></textarea>`,
    [["Išsaugoti", "primary", () => close(true)], ["Atšaukti", "", () => close(false)]]);
  $("#sheet").classList.add("top"); sheetDismiss = () => close(true);
  const pick = k => { cur = k; $$("#sheetBody .c-chip").forEach((b, n) => { b.classList.toggle("on", n === k); b.setAttribute("aria-checked", n === k); });
    box().value = drafts[k] ?? commentFor(date, list[k].name); };
  $("#sheetBody .c-list").onclick = e => { const b = e.target.closest(".c-chip"); if (b) { keep(); pick(+b.dataset.k); box().focus(); } };
  pick(0); box().focus();
}
// During the workout: what is on now, what was just finished, what comes next. The timer waits.
function sessionComment(){
  const k = T.tl.indexOf(curPhase()), ph = T.tl[k], pause = ph.kind !== "work" && ph.kind !== "pose", list = [];
  const add = (t, tag, x) => { if (t && !list.some(o => o.name === t.name)) list.push({name:t.name, pose:t.pose, tag, set:x?.round != null ? x.round+1 : undefined}); };
  const back = T.tl.slice(0, k).filter(x => x.kind === "work" || x.kind === "pose").reverse();
  if (!pause) add(ph.target, "Dabar", ph); else { add(back[0]?.target, "Ką tik", back[0]); add(ph.target, "Kitas"); }
  for (const x of back) if (list.length < 4) add(x.target, "Prieš tai", x);
  const wasRunning = A.running; A.running = false; save(K.active, A); loop(true);
  commentSheet(A.date, list, () => { if (!A) return; A.running = wasRunning; lastNow = performance.now(); if (wasRunning) { audio(); wake(true); } loop(true); });
}
// After the workout: each exercise, and in yoga each pose.
function reviewComment(el){
  const rows = JSON.parse($("#review").dataset.rows || "[]"), r = rows[+el.closest(".review-row").dataset.k]; if (!r) return;
  const poses = [...new Set((A?.day.steps.find(s => s.title === r.title)?.segments || []).filter(g => g.pose).map(g => baseName(g.name)))];
  commentSheet(A?.date || today(), [{name:r.title, tag:poses.length ? "Visa joga" : ""}, ...poses.map(name => ({name, kind:"pose"}))], paintReviewComments);
}
function paintReviewComments(){
  const rows = JSON.parse($("#review").dataset.rows || "[]"), date = A?.date || today();
  $$("#reviewList .review-row").forEach(el => {
    const r = rows[+el.dataset.k], poses = (A?.day.steps.find(s => s.title === r.title)?.segments || []).filter(g => g.pose).map(g => baseName(g.name));
    const txt = [...new Set([r.title, ...poses])].map(n => [n, commentFor(date, n)]).filter(x => x[1]).map(([n, c]) => (n === r.title ? "" : n + ": ") + c).join(" · ");
    $(".c-text", el).textContent = txt;
  });
}
function closeSessionSheet(){
  const wasRunning = A.running; A.running = false; save(K.active, A); loop(true);
  sheet("Sustabdyti treniruotę?", `<p class="muted">Atlikta ${fmt(A.elapsed)} iš ${fmt(T.total)}.</p>`, [
    ["Tęsti", "primary", () => { A.running = wasRunning || true; lastNow = performance.now(); loop(true); }],
    ["Baigti ir išsaugoti", "", () => finishMorning()],
    ["Tęsti vėliau", "", () => { stopLoop(); save(K.active, A); A = null; show("shell"); renderToday(); toast("Treniruotę galėsi pratęsti iš pradžios ekrano."); }],
    ["Atmesti (neišsaugoti)", "danger", () => { stopLoop(); localStorage.removeItem(K.active); A = null; show("shell"); renderToday(); }]
  ]);
}
// The workout is written to history the moment it ends; the review screen only corrects it.
function recordSession(a, t, rows, status){
  const S = sessions();
  S[a.date] = {dayKey:a.dayKey, status, savedAt:new Date().toISOString(), durationSec:Math.round(a.elapsed), plannedSec:t.total, steps:rows};
  save(K.sessions, S);
  for (const [k, lg] of Object.entries(a.logs || {})) {
    const reps = (lg.reps || []).map(Number).filter(n => n > 0);
    if (!reps.length && !lg.w) continue;
    addLift(lg.title || EXINFO[k]?.title || k, {date:a.date, w:lg.w || "", reps, rir:"", pain:"", src:"morning"});
  }
  historyChanged();
}
// An unfinished workout from an earlier day is kept as "partial" instead of being thrown away.
function salvageStaleActive(){
  const a = load(K.active, null);
  if (!a || a.date === today()) return;
  try {
    if (!sessions()[a.date] && a.day?.steps?.length) {
      const t = buildTimeline(a.day.steps), rows = reviewRows(a, t);
      if (rows.some(r => r.status !== "skipped")) recordSession(a, t, rows, "partial");
    }
  } catch (e) { console.warn("salvage", e); }
  localStorage.removeItem(K.active);
}
function finishMorning(){
  stopLoop(); A.running = false; beep("done");
  const rows = reviewRows();
  recordSession(A, T, rows, "done");
  localStorage.removeItem(K.active);
  $("#reviewMeta").textContent = `${fmt(A.elapsed)} iš ${fmt(T.total)} · jau įrašyta į istoriją. Pataisyk, jei kažko nedarei.`;
  $("#reviewList").innerHTML = rows.map((r, k) => `<div class="review-row" data-k="${k}">
      <div class="review-title"><b>${esc(r.title)}</b><span class="tiny muted">${r.plannedSets ? r.plannedSets+" ser." : fmt(r.plannedSec)}</span></div>
      <div class="seg-ctl" role="radiogroup" aria-label="${esc(r.title)} būsena">
        ${[["full","Atlikta"],["partial","Dalinai"],["skipped","Praleista"]].map(([v,l]) => `<button type="button" role="radio" aria-checked="${r.status===v}" class="${r.status===v?"on":""}" data-act="reviewSet" data-v="${v}">${l}</button>`).join("")}
      </div>
      <button class="c-btn" type="button" data-act="reviewComment">${COMMENT_ICON}Komentuoti</button><span class="c-text"></span></div>`).join("");
  $("#review").dataset.rows = JSON.stringify(rows);
  paintReviewComments();
  show("review");
}
function reviewRows(A_=A, T_=T){
  const A = A_, T = T_;
  const rows = [];
  A.day.steps.forEach((s, i) => {
    if (s.type === "rest") return;
    const reached = A.reached[i] || 0, slot = s.slotSec || 1, ratio = reached/slot;
    const phases = T.tl.filter(p => p.i === i && p.kind === "work");
    const doneWork = phases.filter(p => p.end - T.bounds[i].start <= reached + 1 && p.side !== "L");
    const items = s.mode === "superset" && s.parts?.length ? s.parts.map((p, pi) => ({p, pi})) : [{p:s, pi:null}];
    for (const {p, pi} of items) {
      const planned = Number(p.sets || s.sets || 0);
      const logged = (A.logs[canonKey(p.title)]?.reps || []).filter(x => Number(x) > 0).length;
      let completed = pi == null ? doneWork.length : doneWork.filter(x => x.part === pi).length;
      if (planned) completed = Math.min(planned, Math.max(completed, logged));
      const status = planned ? (completed >= planned ? "full" : completed > 0 ? "partial" : "skipped") : (ratio >= .8 ? "full" : ratio >= .15 ? "partial" : "skipped");
      rows.push({title:p.title, status, plannedSets:planned, completedSets:planned ? completed : 0, plannedSec:slot, tags:p.tags?.length ? p.tags : stepTags(s), tier:s.tier, blockId:s.blockId || null, ...(s.yogaModules ? {yogaModules:s.yogaModules} : {})});
    }
  });
  return rows;
}
function saveReview(){
  const rows = JSON.parse($("#review").dataset.rows || "[]");
  $$("#reviewList .review-row").forEach(el => { const r = rows[+el.dataset.k]; r.status = $(".seg-ctl .on", el)?.dataset.v || r.status;
    if (r.plannedSets) r.completedSets = r.status === "full" ? r.plannedSets : r.status === "skipped" ? 0 : Math.max(1, Math.min(r.plannedSets-1, r.completedSets || Math.floor(r.plannedSets/2))); });
  recordSession(A, T, rows, "done");
  if (settings.fatigue?.date === today()) { settings.fatigue = {value:"", date:""}; saveSettings(); }
  localStorage.removeItem(K.active); A = null;
  show("shell"); switchTab("Today"); toast("Išsaugota ✓");
}

/* ---------------- gym runtime (no timer) ---------------- */
let gymOpenId = null;
function gymRec(){ return gyms()[today()]; }
function saveGymRec(rec){ const G = gyms(); G[today()] = rec; save(K.gym, G); }
function startGym(type){
  const G = gyms(); let rec = G[today()];
  if (!rec || rec.type !== type || rec.status === "skipped" || rec.status === "planned") {
    const keepItems = rec && rec.type === type ? rec.items : {};
    rec = {type, status:"in_progress", startedAt:new Date().toISOString(), items:keepItems || {}, order:(rec?.type === type && rec.order) || [], variants:(rec?.type===type && rec.variants) || {}};
  } else if (rec.status !== "done") rec.status = "in_progress";
  saveGymRec(rec); gymOpenId = null; show("gym"); renderGym();
  window.scrollTo(0, 0);
}
function gymEntry(rec, it){
  const e = rec.items[it.id];
  if (e) return e;
  return {sets: Array.from({length:Math.max(0, lightActive() ? Math.max(1, Math.ceil(it.sets*0.6)) : it.sets)}, () => ({kg:"", reps:"", rir:"", done:false})), done:false, skipped:false, note:"", pain:""};
}
function itemState(rec, it){
  const e = rec.items[it.id]; if (!e) return "todo";
  if (e.skipped) return "skipped";
  if (it.checklist) return e.done ? "done" : "todo";
  const n = e.sets.filter(s => s.done).length;
  return n >= e.sets.length && n > 0 ? "done" : n > 0 ? "partial" : "todo";
}
function renderGym(){
  const rec = gymRec(); if (!rec) { show("shell"); return; }
  const items = gymItems(rec.type, rec);
  const states = items.map(it => itemState(rec, it));
  if (gymOpenId == null || (gymOpenId !== "__none" && !items.some(it => it.id === gymOpenId))) gymOpenId = items[states.findIndex(s => s === "todo" || s === "partial")]?.id ?? null;
  const focus = (gymPlanRaw(rec.type)?.title || "").replace(/^Sporto salė [AB]\s*[–-]\s*/, "");
  $("#gymTitle").textContent = "Gym " + rec.type;
  const doneN = states.filter(s => s === "done").length;
  $("#gymCount").textContent = `${doneN}/${items.length}`;
  $("#gymSub").textContent = (focus ? focus + " · " : "") + (rec.status === "done" ? "atlikta – gali taisyti" : (lightActive() ? "lengvesnė savaitė" : "eilę rinkis pagal laisvą įrangą"));
  $("#gymList").innerHTML = items.map((it, idx) => gymCard(rec, it, states[idx], idx, items.length)).join("");
}
function gymCard(rec, it, state, idx, n){
  const e = gymEntry(rec, it), open = it.id === gymOpenId;
  const sch = scheme(it.sets, it.reps), adv = sch ? advise(it.title, sch) : null;
  const img = Technique.keyFor(it) ? null : imageFor(it);
  const doneSets = e.sets.filter(s => s.done);
  const summary = state === "skipped" ? "Praleista" : it.checklist ? (state === "done" ? "Atlikta" : (it.minutes ? "~"+it.minutes+" min" : "")) :
    doneSets.length ? doneSets.map(s => (s.kg ? s.kg+"×" : "")+s.reps).join(" · ") : `${it.sets} × ${it.reps}`;
  const variants = GYM_VARIANTS[it.original || it.id];
  let body = "";
  if (open) {
    const unit = isAssisted(it.title) ? "asist. kg" : "kg";
    body = `<div class="g-body">
      ${Technique.button(it,"tech-card g-img")}
      ${img ? `<button class="g-img" type="button" data-act="zoom" data-src="${esc(img)}"><img src="${esc(img)}" alt="${esc(it.title)}" loading="lazy"></button>` : ""}
      <p class="g-cue">${esc(it.comment)}</p>
      ${it.superset?.length ? `<p class="tiny muted">Programoje – supersetas su: ${esc(it.superset.join(", "))}</p>` : ""}
      ${variants ? `<label class="field">Užimta įranga? Alternatyva
        <select data-act="variant" data-id="${esc(it.original || it.id)}"><option value="">Įprastas pratimas</option>
        ${variants.map(v => `<option value="${esc(v.id)}"${(rec.variants||{})[it.original||it.id]===v.id?" selected":""}>${esc(v.title)}</option>`).join("")}</select></label>` : ""}
      ${it.checklist ? `<button class="btn ${state==="done"?"":"primary"} block" type="button" data-act="gCheck" data-id="${esc(it.id)}">${state==="done"?"✓ Atlikta (atšaukti)":"Pažymėti atlikta"}</button>` : `
        ${adv?.last ? `<div class="tiny muted">${esc(lastLine(adv.last))}</div>` : ""}
        ${adv?.text ? `<div class="advice ${adv.tone}">${esc(adv.text)}</div>` : ""}
        <div class="set-head"><span>#</span><span>${unit}</span><span>kartai${isUnilateral(it.reps)?" / pusei":""}</span><span>RIR</span><span></span></div>
        ${e.sets.map((s, i) => `<div class="set-row${s.done?" done":""}" data-id="${esc(it.id)}" data-i="${i}">
          <span class="set-n">${i+1}</span>
          <input inputmode="decimal" data-f="kg" value="${esc(s.kg || (s.done ? "" : suggestedKg(adv, i)))}" placeholder="–" aria-label="Serija ${i+1}: ${unit}">
          <input inputmode="numeric" data-f="reps" value="${esc(s.reps)}" placeholder="${esc(adv?.reps?.[i] ?? sch?.max ?? "")}" aria-label="Serija ${i+1}: pakartojimai">
          <input inputmode="numeric" data-f="rir" value="${esc(s.rir)}" placeholder="–" aria-label="Serija ${i+1}: RIR">
          <button type="button" class="check" data-act="gSet" aria-label="${s.done?"Atšaukti serijos atlikimą":"Pažymėti seriją atliktą"}">${s.done?"✓":""}</button>
        </div>`).join("")}
        <div class="g-row-actions">
          <button class="btn small" type="button" data-act="gAddSet" data-id="${esc(it.id)}">+ serija</button>
          <label class="pain">Skausmas
            <select data-act="gPain" data-id="${esc(it.id)}">${["",0,1,2,3,4,5,6,7,8,9,10].map(v => `<option value="${v}"${String(e.pain)===String(v)?" selected":""}>${v===""?"–":v+"/10"}</option>`).join("")}</select>
          </label>
        </div>`}
      <textarea class="g-note" data-act="gNote" data-id="${esc(it.id)}" rows="1" placeholder="Komentaras (neprivaloma)">${esc(e.note)}</textarea>
      <div class="g-actions">
        ${idx < n-1 ? `<button class="btn small" type="button" data-act="gLater" data-id="${esc(it.original || it.id)}">Užimta – vėliau</button>` : ""}
        <button class="btn small" type="button" data-act="gSkip" data-id="${esc(it.id)}">${state==="skipped"?"Grąžinti":"Praleisti"}</button>
      </div>
    </div>`;
  }
  return `<article class="g-card ${state}${open?" open":""}" data-id="${esc(it.id)}">
    <button class="g-head-btn" type="button" data-act="gOpen" data-id="${esc(it.id)}" aria-expanded="${open}">
      <span class="g-state" aria-hidden="true">${state==="done"?"✓":state==="skipped"?"–":idx+1}</span>
      <span class="g-name"><b>${esc(it.title)}</b><small>${esc(summary)}</small></span>
      <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>${body}</article>`;
}
// Praeito karto svoris tai pačiai serijai (papildomoms serijoms – paskutinis).
const suggestedKg = (adv, i) => { const w = adv?.weights || []; return String((i < w.length ? w[i] : w[w.length-1]) ?? ""); };
function gymMutate(fn, rerender=true){
  const rec = gymRec(); if (!rec) return;
  fn(rec); rec.updatedAt = new Date().toISOString(); saveGymRec(rec);
  if (rec.status === "done") historyChanged(); // vėliau pataisytos pastabos ir svoriai
  if (rerender) { const y = window.scrollY; renderGym(); window.scrollTo(0, y); }
}
function gymItemById(rec, id){ return gymItems(rec.type, rec).find(x => x.id === id); }
function onGymInput(e){
  const row = e.target.closest(".set-row"); if (!row) return;
  const id = row.dataset.id, i = +row.dataset.i, f = e.target.dataset.f;
  gymMutate(rec => { const it = gymItemById(rec, id); const en = rec.items[id] || (rec.items[id] = gymEntry(rec, it)); en.sets[i][f] = e.target.value.trim(); }, false);
}
function gymToggleSet(row){
  const id = row.dataset.id, i = +row.dataset.i;
  gymMutate(rec => {
    const it = gymItemById(rec, id); const en = rec.items[id] || (rec.items[id] = gymEntry(rec, it));
    const s = en.sets[i];
    if (s.done) { s.done = false; return; }
    const [kg, reps] = $$("input", row);
    s.kg = s.kg || kg.value.trim(); s.reps = s.reps || reps.value || reps.placeholder || "";
    if (!s.reps) { toast("Įrašyk pakartojimų skaičių"); return; }
    s.done = true; en.skipped = false;
    // Kitos serijos kg jau rodomas iš praeito karto; keičiame tik tada, kai šiandien paimtas kitoks svoris.
    const nx = en.sets[i+1], sc = scheme(it.sets, it.reps), adv = sc ? advise(it.title, sc) : null, sug = num(suggestedKg(adv, i)), nxt = num(suggestedKg(adv, i+1)), now = num(s.kg);
    if (nx && !nx.kg && now !== null && (nxt === null || (now !== sug && (now < sug || now > nxt)))) nx.kg = s.kg;
    if (en.sets.every(x => x.done)) {
      const items = gymItems(rec.type, rec); const next = items.find(x => x.id !== id && !["done","skipped"].includes(itemState(rec, x)));
      gymOpenId = next?.id ?? id;
      if (next) toast(`✓ ${it.title} – toliau: ${next.title}`);
    }
  });
}
function finishGymSheet(){
  const rec = gymRec(); const items = gymItems(rec.type, rec);
  const states = items.map(it => itemState(rec, it)); const sets = Object.values(rec.items).reduce((a, e) => a + (e.sets||[]).filter(s=>s.done).length, 0);
  const missing = items.filter((_, i) => states[i] === "todo" || states[i] === "partial").map(it => it.title);
  sheet("Baigti sporto salės treniruotę?", `<p>Atlikta pratimų: <b>${states.filter(s=>s==="done").length}/${items.length}</b>, serijų: <b>${sets}</b>.</p>
    ${missing.length ? `<p class="tiny muted">Nebaigta: ${esc(missing.join(", "))}</p>` : ""}`, [
    ["Baigti ir išsaugoti", "primary", () => finishGym()], ["Dar ne", "", () => {}]
  ]);
}
function logGymLifts(rec, date){
  for (const it of gymItems(rec.type, rec)) {
    const e = rec.items?.[it.id]; if (!e || it.checklist) continue;
    const done = (e.sets||[]).filter(s => s.done);
    if (!done.length) continue;
    const kgs = done.map(s => num(s.kg)).filter(n => n !== null);
    addLift(it.title, {date, w:kgs.length ? String(Math.max(...kgs)) : "", ...(kgs.length ? {ws:done.map(s => s.kg || "")} : {}), reps:done.map(s => Number(s.reps)||0),
      rir:minNum(done.map(s => s.rir)), pain:e.pain ?? "", ...(e.hurt ? {hurt:true} : {}), src:"gym"});
  }
}
// Pratimai, kurie buvo atlikti, bet įrašyti po kitu pavadinimu (iš treniruotės pastabų).
const GYM_RECORD_FIXES = [
  {date:"2026-12-30", from:"split", to:"hack", hurt:true},
  {date:"2026-12-30", from:"row1", to:"rowfree"}
];
// Paleidžiant: sutvarko praeitų treniruočių įrašus, kad svoriai būtų prisiminti. Kartoti saugu.
function repairGymHistory(){
  const G = gyms(), L = lifts(); let changed = false;
  for (const f of GYM_RECORD_FIXES) {
    const rec = G[f.date], e = rec?.items?.[f.from];
    if (!e || rec.items[f.to] || !(e.sets||[]).some(s => s.done)) continue;
    const old = canonKey((Object.values(GYM_VARIANTS).flat().find(v => v.id === f.from) || {}).title);
    if (L[old]) L[old] = L[old].filter(x => x.date !== f.date);
    rec.items[f.to] = {...e, ...(f.hurt ? {hurt:true} : {})}; delete rec.items[f.from];
    for (const [k, alts] of Object.entries(GYM_VARIANTS)) if (alts.some(v => v.id === f.from) && rec.variants) delete rec.variants[k];
    rec.relog = true; changed = true;
  }
  for (const [date, rec] of Object.entries(G)) {
    if (date >= today() && !rec?.relog) continue;
    const any = Object.values(rec?.items || {}).some(e => (e.sets||[]).some(s => s.done));
    // Nepaspausta „Baigti“: atliktos serijos vis tiek įskaitomos.
    if (rec?.status === "in_progress" && any) { rec.status = "done"; rec.autoFinished = true; rec.relog = true; }
    if (rec?.status === "done" && any && !rec.wsLogged) rec.relog = true;
    if (rec?.relog) { delete rec.relog; rec.wsLogged = true; changed = true; }
    else continue;
    save(K.lifts, L); logGymLifts(rec, date); Object.assign(L, lifts());
  }
  if (changed) { save(K.gym, G); save(K.lifts, L); historyChanged(); }
}
function finishGym(){
  gymMutate(rec => {
    rec.status = "done"; rec.finishedAt = new Date().toISOString();
    logGymLifts(rec, today());
  }, false);
  historyChanged();
  show("shell"); switchTab("Today"); toast("Sporto salė išsaugota ✓");
}

/* ---------------- volume ---------------- */
function plannedWeekly(){
  const v = {}; const add = (tags, n) => (tags||[]).forEach(t => v[t] = (v[t]||0) + n);
  for (const dk of WEEK) for (const s of P.days[dk]?.steps || []) {
    if (s.type === "rest") continue;
    if (s.parts?.length) s.parts.forEach(p => add(p.tags, Number(p.sets || s.sets || 1)));
    else add(stepTags(s), Number(s.sets) || 1);
  }
  for (const t of ["A","B"]) for (const it of gymItems(t)) add(it.tags, it.sets || 1);
  return v;
}
function actualWeek(endDate=today()){
  const v = {};
  for (const e of ledger(false)) {
    const k = daysBetween(e.date, endDate); if (k < 0 || k > 6) continue;
    for (const [t, n] of Object.entries(e.tags)) v[t] = (v[t]||0) + n;
  }
  return v;
}

/* ---------------- rendering: Today ---------------- */
function balanceBars(actual, planned){
  const tags = BALANCE_TAGS.filter(t => planned[t]);
  return `<div class="bars">${tags.map(tag => { const a = Math.round((actual[tag]||0)*10)/10, p = planned[tag]; const f = Math.min(1, a/p);
    return `<div class="bar-row"><span class="bar-name">${TAG_LT[tag]||tag}</span><span class="bar"><i class="${f>=.8?"ok":f>=.4?"mid":"low"}" style="width:${(f*100).toFixed(0)}%"></i></span><span class="bar-val">${a} / ${p}</span></div>`; }).join("")}</div>`;
}
function planListHtml(steps){
  const rows = steps.map((s, i) => {
    if (s.type === "rest") return "";
    const next = steps[i+1];
    const timing = s.tags?.includes("triceps") ? " · "+s.workSec+" s serijai"
      : s.blockId === "handstand" && next?.type === "rest" ? " · po pratimo "+next.slotSec+" s poilsio" : "";
    return `<li><div><b>${esc(s.title)}</b>${s.tier==="T1"?' <span class="tier T1">Svarbiausia</span>':""}</div>
      <span class="tiny muted">${fmt(s.slotSec)}${s.sets ? " · "+s.sets+" × "+esc(s.reps||"") : ""}${timing}</span>
      ${s.parts?.length ? `<span class="tiny muted">Supersetas: ${esc(s.parts.map(p=>p.title).join(" + "))}</span>` : ""}<div>${Technique.links(s)}</div></li>`;
  });
  return `<ol class="plan-list">${rows.join("")}</ol>`;
}
function renderToday(){
  if (!P || !CAT) return;
  const t = today();
  const S = sessions(), done = S[t]?.status === "done" ? S[t] : null;
  const active = load(K.active, null);
  const activeValid = active && active.date === t;
  if (active && !activeValid) salvageStaleActive();
  const day = buildMorning(t);
  const work = day.steps.filter(s => s.type !== "rest");
  const fatigue = settings.fatigue?.date === t ? settings.fatigue.value : "";
  const deload = deloadSignal();
  const variant = settings.variant?.date === t ? settings.variant.n || 0 : 0;
  const wd = DAY_LONG[WEEK.indexOf(dayKeyOf(t))];

  let html = `<header class="top">
      <div><div class="eyebrow">${wd} · ${prettyDate(t)}</div>
      <h1 id="todayTitle">Šiandien</h1></div>
    </header>`;

  if (activeValid) {
    const tt = total(active.day.steps);
    html += `<section class="card resume">
      <div><div class="eyebrow">Nebaigta treniruotė</div><b>${esc(active.day.focus || active.day.label)} · liko ${fmt(tt - active.elapsed)}</b></div>
      <div class="row"><button class="btn primary" type="button" data-act="resume">Tęsti</button>
      <button class="btn" type="button" data-act="discardActive">Atmesti</button></div></section>`;
  }
  if (deload) html += `<section class="card notice"><b>Siūloma lengvesnė savaitė</b><p class="tiny">${esc(deload)} 7 dienas: mažiau serijų, tas pats svoris.</p>
    <button class="btn small" type="button" data-act="lightOn">Įjungti lengvesnę savaitę</button></section>`;

  const capOpts = [0, 20, 15].filter(c => !c || c*60 < day.baseSec);
  const doneRows = done ? (done.steps || []) : null;
  html += `<section class="card morning">
    <div class="card-head"><div><div class="eyebrow">Rytinė treniruotė · pagal savaitės balansą</div>
      <h2>${esc(done ? "Šiandien atlikta" : day.focus)}</h2></div>
      <div class="dur"><b>${mins(done ? (done.durationSec || day.totalSec) : day.totalSec)}</b><span>min</span></div></div>
    ${done ? `<p class="done-line">✓ Atlikta ${done.savedAt ? new Date(done.savedAt).toLocaleTimeString("lt-LT",{hour:"2-digit",minute:"2-digit"}) : ""}${done.durationSec ? " · " + mins(done.durationSec) + " min" : ""}</p>` : ""}
    ${!done && day.why.length ? `<ul class="notes why">${day.why.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
    ${done ? "" : `<div class="opt-label">Kiek turi laiko?</div>
    <div class="chips" role="radiogroup" aria-label="Laiko riba">${capOpts.map(c => `<button type="button" role="radio" aria-checked="${capToday()===c}" class="chip${capToday()===c?" on":""}" data-act="cap" data-v="${c}">${c ? c+" min" : "Visa · "+mins(day.baseSec)+" min"}</button>`).join("")}</div>
    <div class="opt-label">Kaip jautiesi?</div>
    <div class="chips" role="radiogroup" aria-label="Savijauta">${FATIGUE.map(([v,l]) => `<button type="button" role="radio" aria-checked="${fatigue===v}" class="chip${fatigue===v?" on":""}" data-act="fatigue" data-v="${v}">${l}</button>`).join("")}</div>`}
    ${!done && day.notes.length ? `<ul class="notes">${day.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
    ${done ? "" : `<button class="btn primary block big" type="button" data-act="start">Pradėti · ${fmt(day.totalSec)}</button>
    ${activeValid ? "" : `<div class="row wrap center-row"><button class="link" type="button" data-act="planVariant">↻ Kitas variantas</button>${variant ? `<button class="link" type="button" data-act="variantReset">Grąžinti pradinį</button>` : ""}</div>`}`}
    <details class="plan"${done ? " open" : ""}><summary>${done ? doneRows.length + " pratimai · kas atlikta" : work.length + " pratimai · įranga ir eiga"}</summary>
      ${done ? `<ul class="plan-list">${doneRows.map(r => `<li><div><b>${esc(r.title)}</b></div><span class="tiny muted">${r.status === "full" ? "✓ atlikta" : r.status === "partial" ? "dalinai" : "praleista"}${r.plannedSets ? " · " + (r.completedSets||0) + "/" + r.plannedSets + " ser." : ""}</span></li>`).join("")}</ul>`
      : `<div class="chips static">${day.equipment.map(x => `<span class="chip">${esc(x)}</span>`).join("")}</div>${planListHtml(day.steps)}`}
      <a href="../technique.html?v=2" style="color:inherit">Visų pratimų technika ↗</a>
    </details>
  </section>`;

  html += gymHomeCard();

  const tm = previewTomorrow(done ? null : day);
  html += `<section class="card tomorrow">
    <div class="card-head"><div><div class="eyebrow">Rytoj · preliminariai</div><h2>${esc(tm.focus)}</h2></div>
      <div class="dur"><b>${mins(tm.totalSec)}</b><span>min</span></div></div>
    <p class="tiny muted">${esc(tm.steps.filter(s => s.type !== "rest").map(s => s.title).join(" · "))}</p>
    <p class="tiny muted">Rytojaus planas persiskaičiuos pagal tai, ką šiandien iš tikrųjų atliksi (ir ar būsi salėje).</p>
  </section>`;

  html += `<section class="card"><div class="card-head"><div><div class="eyebrow">Paskutinės 7 dienos</div><h2>Savaitės balansas</h2></div></div>
    <details class="plan"><summary>Serijos pagal raumenų grupes, palyginus su savaitės tikslu</summary>${balanceBars(actualWeek(), targets())}</details></section>`;
  $("#tabToday").innerHTML = html;
}
function gymHomeCard(){
  const t = today(), rec = gyms()[t], last = lastGymDone(addDays(t, 1)), sug = suggestedGym(), other = sug === "A" ? "B" : "A";
  const planTitle = type => (gymPlanRaw(type)?.title || "").replace(/^Sporto salė [AB]\s*[–-]\s*/, "");
  const since = last ? daysBetween(last.date, t) : null;
  const y = gyms()[addDays(t,-1)];
  let body;
  if (rec?.status === "in_progress") body = `<button class="btn primary block big" type="button" data-act="gym" data-type="${rec.type}">Tęsti Gym ${rec.type}</button>`;
  else if (rec?.status === "done") body = `<p class="done-line">✓ Gym ${rec.type} atlikta šiandien</p><button class="btn block" type="button" data-act="gym" data-type="${rec.type}">Peržiūrėti / taisyti</button>`;
  else body = `<div class="gym-choice">
      <button class="btn primary" type="button" data-act="gym" data-type="${sug}"><b>Gym ${sug}</b><small>${esc(planTitle(sug))}</small><em>pagal eilę</em></button>
      <button class="btn" type="button" data-act="gym" data-type="${other}"><b>Gym ${other}</b><small>${esc(planTitle(other))}</small></button>
    </div>
    <div class="row wrap">
      <button class="link" type="button" data-act="gymPlan">${rec?.status === "planned" ? "✓ Eisiu šiandien vėliau (atšaukti)" : "Eisiu šiandien vėliau"}</button>
      <button class="link" type="button" data-act="gymYesterday">${y?.status === "done" ? "✓ Vakar buvau (atšaukti)" : "Vakar buvau salėje"}</button>
    </div>`;
  return `<section class="card gymcard">
    <div class="card-head"><div><div class="eyebrow">Sporto salė · be laikmačio</div>
    <h2>${last ? `Paskutinė: Gym ${last.type}` : "Dar nėra įrašų"}</h2>
    ${last ? `<p class="tiny muted">${prettyDate(last.date)}${since !== null ? " · prieš "+since+" d." : ""}</p>` : ""}</div></div>
    ${body}</section>`;
}

/* ---------------- rendering: Progress ---------------- */
function renderProgress(){
  const planned = targets(), actual = actualWeek(), deload = deloadSignal();
  const L = lifts();
  const exList = Object.entries(L).filter(([,l]) => l.length).sort((a,b) => b[1][b[1].length-1].date.localeCompare(a[1][a[1].length-1].date));
  const S = sessions(), G = gyms(), t = today();
  let html = `<header class="top"><div><div class="eyebrow">Paskutinės 7 dienos</div><h1>Progresas</h1></div></header>`;
  if (lightActive()) html += `<section class="card notice"><b>Lengvesnė savaitė iki ${prettyDate(settings.lightUntil)}</b><p class="tiny">Mažiau serijų, svoris tas pats.</p><button class="btn small" type="button" data-act="lightOff">Išjungti</button></section>`;
  else if (deload) html += `<section class="card notice"><b>Siūloma lengvesnė savaitė</b><p class="tiny">${esc(deload)}</p><button class="btn small" type="button" data-act="lightOn">Įjungti 7 dienoms</button></section>`;

  // consistency grid: last 4 weeks
  const monday = addDays(t, -WEEK.indexOf(dayKeyOf(t)) - 21);
  html += `<section class="card"><h2>Pastovumas · 4 savaitės</h2><div class="cal">
    ${DAY_SHORT.map(d => `<span class="cal-h">${d}</span>`).join("")}
    ${Array.from({length:28}, (_, i) => { const d = addDays(monday, i); const m = S[d]?.status, g = G[d]?.status === "done";
      return `<span class="cal-c${d===t?" today":""}${d>t?" future":""}" title="${d}">${m==="done"?'<i class="mk m"></i>':m==="partial"?'<i class="mk p"></i>':""}${g?'<i class="mk g"></i>':""}</span>`; }).join("")}
  </div><p class="tiny muted legend"><i class="mk m"></i> rytas <i class="mk p"></i> dalinai <i class="mk g"></i> sporto salė</p></section>`;

  html += `<section class="card"><h2>Savaitės apimtis</h2>
    <p class="tiny muted">Atliktos serijos per 7 d., palyginus su savaitės tikslu (rytai + Gym A + Gym B). Skaičiuojama tik tai, kas pažymėta atlikta. Pagal šį balansą sudaroma kiekviena rytinė treniruotė.</p>
    ${balanceBars(actual, planned)}
  </section>`;

  html += `<section class="card"><h2>Pratimų istorija</h2>${exList.length ? `<div class="ex-list">${exList.map(([k, l]) => exRow(k, l)).join("")}</div>` : `<p class="muted">Įrašų dar nėra. Įrašyk svorį ir pakartojimus treniruotės metu – čia atsiras tavo progresas.</p>`}</section>`;

  html += `<section class="card"><h2>Rankų serijos ne programoje</h2>
    <p class="tiny muted">Jei bicepsus ar tricepsus treniravai be programėlės, įrašyk atliktas serijas – jos įsiskaičiuos į apimtį.</p>
    <div class="row wrap manual">
      <label class="field">Data<input type="date" id="mDate" value="${t}" max="${t}"></label>
      <label class="field">Bicepsai<input id="mB" inputmode="numeric" placeholder="0"></label>
      <label class="field">Tricepsai<input id="mT" inputmode="numeric" placeholder="0"></label>
    </div><button class="btn small" type="button" data-act="manualSave">Išsaugoti</button></section>`;
  $("#tabProgress").innerHTML = html;
}
function exRow(k, list){
  const title = EXINFO[k]?.title || list[list.length-1]?.title || k;
  const last = list[list.length-1];
  const pts = list.slice(-10).map(e => { const w = num(e.w) || 0, r = sumReps(e); return w ? w * (1 + r/(30*Math.max(1,(e.reps||[]).length))) : r; });
  const max = Math.max(...pts, 1), min = Math.min(...pts, 0);
  const spark = pts.length > 1 ? `<svg class="spark" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map((v,i) => (i/(pts.length-1)*100).toFixed(1)+","+(26 - (v-min)/((max-min)||1)*24).toFixed(1)).join(" ")}"/></svg>` : "";
  return `<details class="ex"><summary><span class="ex-name"><b>${esc(title)}</b><small>${esc(lastLine(last).replace(/^Praeitą kartą \((\d\d-\d\d)\)/,"$1"))}</small></span>${spark}</summary>
    <table class="ex-table"><thead><tr><th>Data</th><th>Svoris</th><th>Pakartojimai</th></tr></thead><tbody>
    ${list.slice(-8).reverse().map(e => `<tr><td>${shortDate(e.date)}</td><td>${e.w!==""&&e.w!=null?fmtWs(setWeights(e)):"–"}</td><td>${(e.reps||[]).join(" / ")||"–"}${Number(e.pain)>=4?` <span class="warn-text">skausmas ${e.pain}</span>`:""}</td></tr>`).join("")}
    </tbody></table></details>`;
}

/* ---------------- rendering: Settings ---------------- */
let installPrompt = null;
function renderSettings(){
  const imp = load(K.imported, null);
  const tog = (key, label, hint) => `<label class="toggle"><span><b>${label}</b>${hint ? `<small>${hint}</small>` : ""}</span>
    <input type="checkbox" data-act="setting" data-key="${key}"${settings[key] ? " checked" : ""}><i></i></label>`;
  $("#tabSettings").innerHTML = `<header class="top"><div><div class="eyebrow">Treniruotės v${VERSION}</div><h1>Nustatymai</h1></div></header>
  <section class="card">
    ${tog("sound","Garso signalai","Pratimų pradžia, poilsis, 3-2-1")}
    ${tog("voice","Pratimų pavadinimai balsu","Angliškai, rytinėje treniruotėje")}
    ${tog("gymTrimT3","Sporto salės dieną trumpinti rytą","Neįtraukiami papildomi (T3) pratimai")}
    <label class="toggle"><span><b>Lengvesnė savaitė</b><small>${lightActive() ? "Įjungta iki " + prettyDate(settings.lightUntil) : "7 dienos: mažiau serijų, tas pats svoris"}</small></span>
      <input type="checkbox" data-act="light"${lightActive() ? " checked" : ""}><i></i></label>
  </section>
  ${ghSettingsHtml()}
  <section class="card"><h2>Atsarginė kopija</h2>
    <p class="tiny muted">Duomenys saugomi tik šiame telefone. Kartais pasidaryk kopiją – ją galėsi atkurti kitame telefone ar naršyklėje.</p>
    <div class="row wrap"><button class="btn" type="button" data-act="export">Atsisiųsti kopiją</button>
    <label class="btn file">Atkurti iš kopijos<input type="file" accept="application/json,.json" data-act="import" hidden></label></div>
    <p id="persistInfo" class="tiny muted"></p>
  </section>
  <section class="card"><h2>Sena versija</h2>
    <p class="tiny muted">${imp ? `Istorija iš senos versijos perkelta ${new Date(imp.at).toLocaleDateString("lt-LT")} (pratimų įrašų: ${imp.stats?.lifts ?? 0}, salės dienų: ${imp.stats?.gym ?? 0}, rytų: ${imp.stats?.sessions ?? 0}). Sena versija nekeičiama.` : "Duomenys dar neperkelti."}</p>
    <div class="row wrap"><button class="btn small" type="button" data-act="reimport">Perkelti naujus įrašus dar kartą</button>
    <a class="btn small" href="../classic.html">Atidaryti seną versiją</a></div>
  </section>
  ${installPrompt ? `<section class="card"><button class="btn primary block" type="button" data-act="install">Įdiegti į pradžios ekraną</button></section>` : ""}
  <p class="tiny muted center">Programa veikia ir be interneto, kai bent kartą atidaryta.</p>`;
  if (navigator.storage?.persisted) navigator.storage.persisted().then(p => { const el = $("#persistInfo"); if (el) el.textContent = p ? "Naršyklė pažadėjo duomenų netrinti automatiškai." : "Patarimas: įdiek programėlę į pradžios ekraną – tada naršyklė duomenų netrins."; });
}

/* ---------------- GitHub history (data/history.json + data/HISTORY.md) ---------------- */
const GH_PUBLIC = "mikula8989/workout-app"; // programėlės kodas – vieša, asmeninei istorijai netinka
const GH_DEFAULT = {repo:"mikula8989/workout-history", branch:"main", dir:"data", token:"", lastSync:"", lastHash:"", dirty:false, status:"", statusKind:""};
let gh = Object.assign({}, GH_DEFAULT, load(K.github, {}));
if (!gh.token && gh.repo === GH_PUBLIC) gh.repo = GH_DEFAULT.repo;
let ghBusy = false, ghAgain = false, ghTimer = null;
const saveGh = () => save(K.github, gh);
function ghSetStatus(text, kind){
  gh.status = text; gh.statusKind = kind || ""; saveGh();
  const el = $("#ghStatus"); if (el) { el.textContent = text; el.dataset.state = kind || ""; }
}
function historyChanged(){
  gh.dirty = true; saveGh();
  if (gh.token) { clearTimeout(ghTimer); ghTimer = setTimeout(() => ghPush(), 1500); }
}
async function ghApi(path, opts={}){
  const r = await fetch("https://api.github.com/repos/" + gh.repo + path, {
    method: opts.method || "GET", cache: "no-store",
    headers: {"Accept": opts.raw ? "application/vnd.github.raw+json" : "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28",
      ...(gh.token ? {"Authorization": "Bearer " + gh.token} : {}), ...(opts.body ? {"Content-Type": "application/json"} : {})},
    ...(opts.body ? {body: JSON.stringify(opts.body)} : {})
  });
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    const e = new Error("GitHub " + r.status + ": " + (j.message || r.statusText)); e.status = r.status; throw e;
  }
  return opts.raw ? r.text() : r.json();
}
function historySnapshot(){
  return {app:"workout-app-v2", schema:1, updatedAt:new Date().toISOString(),
    description:"Treniruočių istorija: rytinės treniruotės, sporto salė, svoriai ir pakartojimai. Sinchronizuojama iš programėlės.",
    sessions:sessions(), gym:gyms(), lifts:lifts(), manual:load(K.manual, {}), comments:comments(), targets:targets()};
}
// Remote history fills in dates this phone does not have; local records always win.
function mergeHistory(remote){
  if (!remote || remote.app !== "workout-app-v2") return 0;
  let added = 0;
  const fill = (key, src) => { const local = load(key, {}); for (const [d, v] of Object.entries(src || {})) if (!local[d]) { local[d] = v; added++; } save(key, local); };
  fill(K.sessions, remote.sessions); fill(K.gym, remote.gym); fill(K.manual, remote.manual);
  const L = lifts();
  for (const [k, list] of Object.entries(remote.lifts || {})) {
    const mine = L[k] || [];
    for (const e of list || []) if (e?.date && !mine.some(x => x.date === e.date)) { mine.push(e); added++; }
    mine.sort((a, b) => a.date.localeCompare(b.date)); L[k] = mine.slice(-60);
  }
  save(K.lifts, L);
  // The newer text of each comment wins, so an edited or deleted comment does not come back.
  const C = comments(); let fresh = 0;
  for (const [k, c] of Object.entries(remote.comments || {})) if (c?.at && (!C[k] || C[k].at < c.at)) { C[k] = c; fresh++; }
  if (fresh) save(K.comments, C);
  return added + fresh;
}
function setsText(sets){
  return sets.map(s => (s.kg ? s.kg + "×" : "") + (s.reps || "?")).join(", ");
}
function historyMarkdown(){
  const S = sessions(), G = gyms(), M = load(K.manual, {}), L = lifts(), C = Object.values(comments()).filter(c => c.text);
  const dates = [...new Set([...C.map(c => c.date), ...Object.keys(S), ...Object.keys(G).filter(d => ["done","in_progress"].includes(G[d]?.status)), ...Object.keys(M)])].sort().reverse();
  const cell = v => String(v ?? "").replace(/\|/g, "/").replace(/\n/g, " ");
  const liftOn = (title, date) => (L[canonKey(title)] || []).find(e => e.date === date);
  const tg = targets(), act = actualWeek();
  let md = `# Treniruočių istorija\n\nAutomatiškai atnaujinama iš programėlės. Paskutinis atnaujinimas: ${today()} ${new Date().toLocaleTimeString("lt-LT", {hour:"2-digit", minute:"2-digit"})}.\n\n`;
  md += `## Savaitės balansas (paskutinės 7 d.)\n\n| Raumenų grupė | Atlikta serijų | Tikslas |\n|---|---:|---:|\n`;
  for (const t of BALANCE_TAGS.filter(t => tg[t])) md += `| ${TAG_LT[t] || t} | ${Math.round((act[t] || 0)*10)/10} | ${tg[t]} |\n`;
  md += `\n## Dienos\n`;
  for (const d of dates) {
    md += `\n### ${d}, ${DAY_LONG[WEEK.indexOf(dayKeyOf(d))].toLowerCase()}\n`;
    const s = S[d];
    if (s) {
      md += `\n**Rytinė treniruotė**${s.durationSec ? ` · ${mins(s.durationSec)} min${s.plannedSec ? " iš " + mins(s.plannedSec) : ""}` : ""}${s.status === "partial" ? " · dalinai" : ""}\n\n| Pratimas | Atlikta | Rezultatas |\n|---|---|---|\n`;
      for (const r of s.steps || []) {
        const lf = liftOn(r.title, d);
        const res = lf ? `${lf.w !== "" && lf.w != null ? fmtWs(setWeights(lf)) + " × " : ""}${(lf.reps || []).join("/") || ""}` : "";
        const st = r.status === "full" ? "✓" : r.status === "partial" ? "dalinai" : "praleista";
        md += `| ${cell(r.title)} | ${st}${r.plannedSets ? ` ${r.completedSets || 0}/${r.plannedSets} ser.` : ""} | ${cell(res)} |\n`;
      }
    }
    const cs = C.filter(c => c.date === d).sort((a, b) => a.at.localeCompare(b.at));
    if (cs.length) md += `\n**Komentarai**\n\n${cs.map(c => `- ${cell(c.title)}${c.set ? ` (serija ${c.set})` : ""}: ${cell(c.text)}`).join("\n")}\n`;
    const g = G[d];
    if (g && ["done","in_progress"].includes(g.status)) {
      md += `\n**Sporto salė ${g.type}**${g.status === "done" ? "" : " · nebaigta"}${g.quick ? " · pažymėta be detalių" : ""}\n`;
      const rows = [];
      for (const it of gymItems(g.type, g)) {
        const e = g.items?.[it.id]; if (!e) continue;
        if (e.skipped) { rows.push(`| ${cell(it.title)} | praleista | ${cell(e.note)} |`); continue; }
        if (it.checklist) { if (e.done || e.note) rows.push(`| ${cell(it.title)} | ${e.done ? "✓" : "–"} | ${cell(e.note)} |`); continue; }
        const done = (e.sets || []).filter(x => x.done);
        if (!done.length) { if (e.note) rows.push(`| ${cell(it.title)} | – | ${cell(e.note)} |`); continue; }
        const rir = minNum(done.map(x => x.rir));
        rows.push(`| ${cell(it.title)} | ${done.length} ser. | ${cell(setsText(done))}${rir !== "" ? " (RIR " + rir + ")" : ""}${Number(e.pain) >= 1 ? " · skausmas " + e.pain + "/10" : ""}${e.note ? " · " + cell(e.note) : ""} |`);
      }
      if (rows.length) md += `\n| Pratimas | Serijos | kg × kartai |\n|---|---|---|\n${rows.join("\n")}\n`;
    }
    if (M[d] && (M[d].biceps || M[d].triceps)) md += `\nRankų serijos ne programoje: bicepsai ${M[d].biceps || 0}, tricepsai ${M[d].triceps || 0}\n`;
  }
  return md;
}
function hashText(t){ let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); }
async function ghPull(){
  try { return JSON.parse(await ghApi(`/contents/${gh.dir}/history.json?ref=${encodeURIComponent(gh.branch)}`, {raw:true})); }
  catch (e) { if (e.status === 404) return null; throw e; }
}
async function ghPush(force){
  if (!gh.token) return;
  if (ghBusy) { ghAgain = true; return; }
  ghBusy = true; ghSetStatus("Siunčiama į GitHub…", "loading");
  try {
    const added = mergeHistory(await ghPull());
    if (added) { TARGETS = null; if (!$("#shell").classList.contains("hidden")) switchTab(currentTab); }
    const snap = historySnapshot();
    const json = JSON.stringify(snap, null, 1) + "\n";
    const md = historyMarkdown();
    const hash = hashText(JSON.stringify({...snap, updatedAt:""}) + md.replace(/Paskutinis atnaujinimas:[^\n]*/, ""));
    if (hash === gh.lastHash && !force) { gh.dirty = false; ghSetStatus("✓ GitHub istorija naujausia · " + new Date().toLocaleTimeString("lt-LT", {hour:"2-digit", minute:"2-digit"}), "ok"); return; }
    for (let attempt = 0, stale = ""; ; attempt++) {
      let ref;
      try { ref = await ghApi(`/git/ref/heads/${encodeURIComponent(gh.branch)}`); }
      catch (e) {
        if (e.status !== 409 || attempt) throw e;
        // Visiškai tuščia repozitorija: pirmą failą galima sukurti tik per Contents API.
        await ghApi(`/contents/README.md`, {method:"PUT", body:{message:"Treniruočių istorija", content:btoa("# Workout history\n")}});
        ref = await ghApi(`/git/ref/heads/${encodeURIComponent(gh.branch)}`);
      }
      // Iškart po įrašymo GitHub kelias sekundes gali grąžinti seną versiją – tada tęsiame nuo savo paskutinio įrašo.
      const head = ref.object.sha === stale && gh.lastCommit && attempt === 1 ? gh.lastCommit : ref.object.sha;
      const commit = await ghApi(`/git/commits/${head}`);
      const tree = await ghApi(`/git/trees`, {method:"POST", body:{base_tree:commit.tree.sha, tree:[
        {path:`${gh.dir}/history.json`, mode:"100644", type:"blob", content:json},
        {path:`${gh.dir}/HISTORY.md`, mode:"100644", type:"blob", content:md}]}});
      const nc = await ghApi(`/git/commits`, {method:"POST", body:{message:`Treniruočių istorija ${today()}`, tree:tree.sha, parents:[head]}});
      try { await ghApi(`/git/refs/heads/${encodeURIComponent(gh.branch)}`, {method:"PATCH", body:{sha:nc.sha}}); gh.lastCommit = nc.sha; break; }
      catch (e) { if (e.status !== 422 || attempt >= 4) throw e; stale = head; await new Promise(r => setTimeout(r, 1000 * 2**attempt)); }
    }
    gh.lastHash = hash; gh.lastSync = new Date().toISOString(); gh.dirty = false;
    ghSetStatus("✓ Išsaugota GitHub · " + new Date().toLocaleTimeString("lt-LT", {hour:"2-digit", minute:"2-digit"}), "ok");
  } catch (e) {
    gh.dirty = true;
    ghSetStatus("Nepavyko išsaugoti GitHub: " + e.message + (e.status === 401 ? " (patikrink raktą)" : e.status === 403 || e.status === 404 ? " (raktui reikia Contents: Read and write šiai repozitorijai)" : ""), "error");
    if (navigator.onLine) toast("Istorija neįrašyta į GitHub – žiūrėk Nustatymus");
  } finally {
    ghBusy = false; saveGh();
    if (ghAgain) { ghAgain = false; ghPush(); }
  }
}
async function ghConnect(){
  const token = $("#ghToken")?.value.trim(), repo = $("#ghRepo")?.value.trim() || GH_DEFAULT.repo, branch = $("#ghBranch")?.value.trim() || "main";
  if (!token && !gh.token) { ghSetStatus("Įvesk GitHub prieigos raktą.", "error"); return; }
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { ghSetStatus("Repozitorija turi būti formatu savininkas/pavadinimas.", "error"); return; }
  const prev = {...gh};
  if (prev.repo !== repo || prev.branch !== branch) gh.lastCommit = "";
  gh.repo = repo; gh.branch = branch; if (token) gh.token = token;
  if (prev.repo !== repo || prev.branch !== branch) gh.lastHash = "";
  ghSetStatus("Tikrinama GitHub prieiga…", "loading");
  try {
    const info = await ghApi("");
    if (!info.permissions?.push) throw Object.assign(new Error("raktas neturi rašymo teisės"), {status:403});
    gh.isPublic = info.private === false;
    saveGh(); renderSettings();
    await ghPush(true);
  } catch (e) {
    Object.assign(gh, {token:prev.token, repo:prev.repo, branch:prev.branch}); saveGh();
    ghSetStatus("Nepavyko prisijungti: " + e.message + (e.status === 404 ? " (tokios repozitorijos nėra arba raktas jos nemato)" : e.status === 401 ? " (patikrink raktą)" : ""), "error"); renderSettings();
  }
}
async function ghRestore(){
  ghSetStatus("Atsisiunčiama iš GitHub…", "loading");
  try {
    const remote = await ghPull();
    if (!remote) { ghSetStatus("GitHub dar nėra istorijos failo.", "error"); return; }
    const n = mergeHistory(remote); TARGETS = null;
    ghSetStatus(n ? `Atkurta iš GitHub: ${n} nauji įrašai.` : "Visi GitHub įrašai jau yra šiame telefone.", "ok");
    toast(n ? `Atkurta ${n} įrašų` : "Nieko naujo");
  } catch (e) { ghSetStatus("Nepavyko atsisiųsti: " + e.message, "error"); }
}
function ghDisconnect(){ gh.token = ""; gh.lastHash = ""; saveGh(); ghSetStatus("GitHub atjungtas. Raktas ištrintas iš telefono.", ""); renderSettings(); }
function ghSettingsHtml(){
  const url = `https://github.com/${gh.repo}/blob/${gh.branch}/${gh.dir}/HISTORY.md`;
  return `<section class="card gh"><h2>Istorija GitHub</h2>
    <p class="tiny muted">Po kiekvienos treniruotės istorija automatiškai įrašoma į <b>${esc(gh.repo)}</b>: <code>${esc(gh.dir)}/HISTORY.md</code> (patogu skaityti – data, pratimai, serijos, kg × kartai) ir <code>${esc(gh.dir)}/history.json</code> (pilni duomenys, iš jų galima atkurti kitame telefone).
    ${gh.repo === GH_PUBLIC || gh.isPublic ? "<b>Ši repozitorija vieša</b> – įrašus ir pastabas galės matyti kiti. Nurodyk privačią repozitoriją." : ""}</p>
    ${gh.token ? `<p class="tiny">Prijungta: <b>${esc(gh.repo)}</b> · šaka <b>${esc(gh.branch)}</b>${gh.lastSync ? " · paskutinis įrašas " + new Date(gh.lastSync).toLocaleString("lt-LT", {month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit"}) : ""}</p>
      <div class="row wrap"><button class="btn small primary" type="button" data-act="ghSync">Įrašyti dabar</button>
      <a class="btn small" href="${esc(url)}" target="_blank" rel="noopener">Atidaryti HISTORY.md ↗</a>
      <button class="btn small" type="button" data-act="ghRestore">Atkurti iš GitHub</button>
      <button class="btn small" type="button" data-act="ghDisconnect">Atjungti</button></div>`
    : `<label class="field">Repozitorija<input id="ghRepo" value="${esc(gh.repo)}" autocomplete="off" spellcheck="false"></label>
      <label class="field">Šaka<input id="ghBranch" value="${esc(gh.branch)}" autocomplete="off" spellcheck="false"></label>
      <label class="field">GitHub fine-grained token<input id="ghToken" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"></label>
      <ol class="tiny muted">
        <li><a href="https://github.com/new?name=workout-history&visibility=private" target="_blank" rel="noopener">Sukurk privačią repozitoriją ↗</a> pavadinimu <b>workout-history</b> (Private).</li>
        <li><a href="https://github.com/settings/personal-access-tokens/new?name=workout-history&expires_in=366&contents=write" target="_blank" rel="noopener">Sukurk raktą ↗</a>: „Only select repositories“ → <b>workout-history</b>, teisė <b>Contents: Read and write</b>.</li>
        <li>Įklijuok raktą čia ir spausk „Prijungti“.</li>
      </ol>
      <p class="tiny muted">Raktas saugomas tik šiame telefone ir neįtraukiamas į atsarginę kopiją.</p>
      <div class="row wrap"><button class="btn small primary" type="button" data-act="ghConnect">Prijungti</button></div>`}
    <p id="ghStatus" class="tiny gh-status" data-state="${esc(gh.statusKind)}">${esc(gh.status || (gh.token && gh.dirty ? "Yra neišsiųstų pakeitimų." : ""))}</p>
  </section>`;
}

/* ---------------- navigation ---------------- */
function show(view){
  for (const id of ["shell","session","review","gym"]) $("#"+id).classList.toggle("hidden", id !== view);
  if (view !== "session") document.body.classList.remove("in-session"); else document.body.classList.add("in-session");
}
let currentTab = "Today";
function switchTab(tab){
  currentTab = tab;
  $$(".tabbtn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  for (const t of ["Today","Progress","Settings"]) $("#tab"+t).classList.toggle("hidden", t !== tab);
  if (tab === "Today") renderToday(); else if (tab === "Progress") renderProgress(); else renderSettings();
  window.scrollTo(0, 0);
}
let sheetDismiss = null;
function dismissSheet(){ $("#sheet").classList.add("hidden"); const f = sheetDismiss; sheetDismiss = null; f?.(); }
function sheet(title, bodyHtml, actions){
  $("#sheetTitle").textContent = title; $("#sheetBody").innerHTML = bodyHtml;
  const wrap = $("#sheetActions"); wrap.innerHTML = "";
  actions.forEach(([label, cls, fn]) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn block " + cls; b.textContent = label;
    b.onclick = () => { $("#sheet").classList.add("hidden"); fn(); }; wrap.appendChild(b); });
  $("#sheet").classList.remove("hidden"); wrap.firstChild?.focus();
}

/* ---------------- events ---------------- */
document.addEventListener("click", e => {
  const tabBtn = e.target.closest(".tabbtn"); if (tabBtn) { switchTab(tabBtn.dataset.tab); return; }
  const el = e.target.closest("[data-act]"); if (!el) return;
  const act = el.dataset.act;
  if (["setting","light","import","variant","gPain","gNote","fatigueSelect"].includes(act)) return; // change handlers
  switch (act) {
    case "planVariant": { const n = settings.variant?.date === today() ? (settings.variant.n || 0) + 1 : 1; settings.variant = {date:today(), n}; saveSettings(); renderToday(); break; }
    case "variantReset": settings.variant = null; saveSettings(); renderToday(); break;
    case "cap": settings.cap = +el.dataset.v; settings.capDate = today(); saveSettings(); renderToday(); break;
    case "fatigue": settings.fatigue = {value:el.dataset.v, date:today()}; saveSettings(); renderToday(); break;
    case "start": startMorning(); break;
    case "resume": resumeMorning(); break;
    case "discardActive": sheet("Atmesti nebaigtą treniruotę?", "<p class='muted'>Neišsaugota eiga bus prarasta.</p>", [["Atmesti","danger",() => { localStorage.removeItem(K.active); renderToday(); }],["Palikti","",()=>{}]]); break;
    case "lightOn": settings.lightUntil = addDays(today(), 6); settings.lastLightStart = today(); saveSettings(); toast("Lengvesnė savaitė įjungta"); currentTab === "Progress" ? renderProgress() : renderToday(); break;
    case "lightOff": settings.lightUntil = ""; saveSettings(); renderProgress(); break;
    case "gym": startGym(el.dataset.type); break;
    case "gymPlan": { const G = gyms(), t = today(); if (G[t]?.status === "planned") G[t] = {...G[t], status:"skipped", updatedAt:new Date().toISOString()}; else if (!G[t] || G[t].status === "skipped") G[t] = {type:suggestedGym(), status:"planned", items:G[t]?.items || {}, order:[], updatedAt:new Date().toISOString()}; save(K.gym, G); historyChanged(); renderToday(); break; }
    case "gymYesterday": { const G = gyms(), y = addDays(today(), -1); if (G[y]?.status === "done") G[y] = {...G[y], status:"skipped", updatedAt:new Date().toISOString()}; else G[y] = {type:suggestedGym(), status:"done", items:G[y]?.items || {}, order:[], quick:true, updatedAt:new Date().toISOString()}; save(K.gym, G); historyChanged(); renderToday(); break; }
    case "zoom": $("#zoomImg").src = el.dataset.src; $("#zoom").classList.remove("hidden"); break;
    case "logSame": fillLogFromPlaceholders(el.closest(".log-block")); break;
    case "sComment": sessionComment(); break;
    case "reviewComment": reviewComment(el); break;
    case "reviewSet": $$("button", el.parentElement).forEach(b => { b.classList.toggle("on", b === el); b.setAttribute("aria-checked", b === el); }); break;
    case "gOpen": gymOpenId = gymOpenId === el.dataset.id ? "__none" : el.dataset.id; { const y = window.scrollY; renderGym(); window.scrollTo(0, y); } break;
    case "gSet": gymToggleSet(el.closest(".set-row")); break;
    case "gAddSet": gymMutate(rec => { const it = gymItemById(rec, el.dataset.id); const en = rec.items[el.dataset.id] || (rec.items[el.dataset.id] = gymEntry(rec, it)); const last = en.sets[en.sets.length-1]; en.sets.push({kg:last?.kg||"", reps:"", rir:"", done:false}); }); break;
    case "gCheck": gymMutate(rec => { const it = gymItemById(rec, el.dataset.id); const en = rec.items[el.dataset.id] || (rec.items[el.dataset.id] = gymEntry(rec, it)); en.done = !en.done; en.skipped = false; if (en.done) { const nx = gymItems(rec.type, rec).find(x => x.id !== it.id && !["done","skipped"].includes(itemState(rec, x))); gymOpenId = nx?.id ?? null; } }); break;
    case "gSkip": gymMutate(rec => { const it = gymItemById(rec, el.dataset.id); const en = rec.items[el.dataset.id] || (rec.items[el.dataset.id] = gymEntry(rec, it)); en.skipped = !en.skipped; if (en.skipped) gymOpenId = null; }); break;
    case "gLater": gymMutate(rec => { const items = gymItems(rec.type, rec).map(x => x.original || x.id); const id = el.dataset.id; rec.order = [...items.filter(x => x !== id), id]; gymOpenId = null; }); toast("Perkelta į galą"); break;
    case "manualSave": { const d = $("#mDate").value, b = +($("#mB").value||0), tr = +($("#mT").value||0);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > today() || b < 0 || tr < 0 || b > 30 || tr > 30) { toast("Patikrink datą ir skaičius"); break; }
      const M = load(K.manual, {}); M[d] = {biceps:b, triceps:tr}; save(K.manual, M); historyChanged(); toast("Išsaugota"); renderProgress(); break; }
    case "export": exportData(); break;
    case "reimport": { const s = importV1(true); toast(`Perkelta: ${s.lifts} pratimų įrašų, ${s.gym} salės d., ${s.sessions} rytų`); renderSettings(); break; }
    case "ghConnect": ghConnect(); break;
    case "ghSync": ghPush(true); break;
    case "ghRestore": ghRestore().then(() => renderSettings()); break;
    case "ghDisconnect": ghDisconnect(); break;
    case "install": installPrompt?.prompt(); installPrompt = null; renderSettings(); break;
  }
});
document.addEventListener("change", e => {
  const el = e.target.closest("[data-act]"); if (!el) return;
  const act = el.dataset.act;
  if (act === "setting") { settings[el.dataset.key] = el.checked; saveSettings(); }
  if (act === "light") { if (el.checked) { settings.lightUntil = addDays(today(), 6); settings.lastLightStart = today(); } else settings.lightUntil = ""; saveSettings(); renderSettings(); }
  if (act === "import") importData(el.files[0]);
  if (act === "variant") {
    gymMutate(rec => {
      rec.variants = rec.variants || {};
      rec.variants[el.dataset.id] = el.value;
      gymOpenId = el.value || el.dataset.id;
    });
    $(".g-card.open .tech-card")?.scrollIntoView({block:"center"});
  }
  if (act === "gPain") gymMutate(rec => { const it = gymItemById(rec, el.dataset.id); const en = rec.items[el.dataset.id] || (rec.items[el.dataset.id] = gymEntry(rec, it)); en.pain = el.value; }, false);
});
document.addEventListener("input", e => {
  if (e.target.closest("#gymList .set-row")) onGymInput(e);
  else if (e.target.closest("#sLog")) onSessionLogInput(e);
  else if (e.target.dataset?.act === "gNote") { const id = e.target.dataset.id; gymMutate(rec => { const it = gymItemById(rec, id); const en = rec.items[id] || (rec.items[id] = gymEntry(rec, it)); en.note = e.target.value; }, false); }
});
$("#sPause").onclick = () => togglePause();
$("#sPrev").onclick = () => sessionPrev();
$("#sSkip").onclick = () => sessionNext();
$("#sClose").onclick = () => closeSessionSheet();
$("#reviewSave").onclick = () => saveReview();
$("#gBack").onclick = () => { show("shell"); switchTab("Today"); };
$("#gFinish").onclick = () => finishGymSheet();
$("#zoomClose").onclick = () => $("#zoom").classList.add("hidden");
$("#zoom").onclick = e => { if (e.target.id === "zoom") $("#zoom").classList.add("hidden"); };
$("#sheet").onclick = e => { if (e.target.id === "sheet") dismissSheet(); };
document.addEventListener("keydown", e => { if (e.key === "Escape") { dismissSheet(); $("#zoom").classList.add("hidden"); } });
document.addEventListener("visibilitychange", () => {
  if (!A || $("#session").classList.contains("hidden")) return;
  if (document.visibilityState === "hidden") { if (A.running) { A.running = false; A._autoPaused = true; } save(K.active, A); }
  else { wake(true); if (A._autoPaused) { A._autoPaused = false; A.running = true; lastNow = performance.now(); } loop(true); }
});
window.addEventListener("pagehide", () => { if (A) save(K.active, A); });
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installPrompt = e; if (currentTab === "Settings") renderSettings(); });

function exportData(){
  const data = {app:"workout-app-v2", version:VERSION, exportedAt:new Date().toISOString(), data:{}};
  for (const k of Object.values(K)) if (![K.program, K.planner, K.github].includes(k)) data.data[k] = load(k, null);
  const blob = new Blob([JSON.stringify(data, null, 1)], {type:"application/json"});
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "treniruotes-kopija-"+today()+".json"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function importData(file){
  if (!file) return;
  file.text().then(txt => {
    const d = JSON.parse(txt); if (d.app !== "workout-app-v2" || !d.data) throw new Error("format");
    sheet("Atkurti iš kopijos?", `<p class="muted">Kopija iš ${esc(String(d.exportedAt||"").slice(0,10))}. Dabartiniai v2 duomenys bus pakeisti.</p>`, [
      ["Atkurti", "primary", () => { for (const [k, v] of Object.entries(d.data)) if (k.startsWith("wa2.") && k !== K.github && v != null) save(k, v); historyChanged();
        settings = Object.assign(settings, load(K.settings, {})); toast("Atkurta ✓"); switchTab("Today"); }],
      ["Atšaukti", "", () => {}]
    ]);
  }).catch(() => toast("Netinkamas kopijos failas"));
}

/* ---------------- boot ---------------- */
async function boot(){
  try { await loadProgram(); }
  catch (e) { $("#bootMsg").textContent = "Nepavyko įkelti programos. Patikrink internetą ir bandyk dar kartą."; return; }
  try { const s = importV1(false); if (s) setTimeout(() => toast(`Perkelta istorija iš senos versijos (${s.lifts} įrašai)`), 600); } catch (e) { console.warn("v1 import", e); }
  $("#boot").remove();
  salvageStaleActive();
  try { repairGymHistory(); } catch (e) { console.warn("gym repair", e); }
  show("shell"); switchTab("Today");
  if ("serviceWorker" in navigator) {
    const main = document.querySelector("base");
    const worker = new URL(main ? "../service-worker.js" : "./sw.js", document.baseURI);
    // A direct /v2/ install also needs the root scope for the technique gallery.
    if (!main) navigator.serviceWorker.register(new URL("../service-worker.js",document.baseURI)).catch(()=>{});
    navigator.serviceWorker.register(worker).then(reg => { reg.active?.postMessage("ensure-cache"); navigator.serviceWorker.ready.then(r => r.active?.postMessage("ensure-cache")); }).catch(()=>{});
  }
  navigator.storage?.persist?.().catch(()=>{});
  if (gh.token && gh.dirty) setTimeout(() => ghPush(), 2500);
}
window.addEventListener("online", () => { if (gh.token && gh.dirty) ghPush(); });
// midnight rollover: refresh Today when the date changes
let lastDay = today();
setInterval(() => { if (today() !== lastDay) { lastDay = today(); try { repairGymHistory(); } catch {} if (!$("#shell").classList.contains("hidden")) switchTab(currentTab); } }, 60000);
window.WA2 = {get state(){ return A; }, buildMorning, previewTomorrow, buildTimeline, advise, scheme, gymItems, importV1, ledger, targets, historyMarkdown, historySnapshot, version:VERSION};
boot();
})();
