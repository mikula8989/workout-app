/* node --test tests/*.cjs */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Planner = require('../v2/planner.js');

const root = path.join(__dirname, '..');
const read = f => JSON.parse(fs.readFileSync(path.join(root, f)));
function merge(b, p){ const m = {...b, ...p, days:{...(b.days||{})}}; for (const [k, v] of Object.entries(p.days||{})) m.days[k] = {...(b.days?.[k]||{}), ...v}; return m; }
const P = merge(merge(read('program.json'), read('program-overrides.json')), read('gym-overrides.json'));
const cfg = read('planner.json');
const cat = Planner.catalog(P, cfg);

const tags = s => s.tags?.length ? s.tags : [...new Set((s.parts||[]).flatMap(p => p.tags||[]))];
const add = (v, t, n) => (t||[]).forEach(x => v[x] = (v[x]||0) + n);
function gymTags(type){
  const v = {};
  for (const s of P.days[type === 'A' ? 'monday' : 'thursday'].gymPlan.steps) {
    if (s.type === 'rest' || s.id === 'transition') continue;
    if (s.parts?.length) s.parts.forEach(p => add(v, p.tags, +(p.sets || s.sets || 1)));
    else add(v, tags(s), s.mode === 'timed' ? 1 : (+s.sets || 1));
  }
  return v;
}
const targets = {};
for (const d of Object.values(P.days)) for (const s of d.steps || []) {
  if (s.type === 'rest') continue;
  if (s.parts?.length) s.parts.forEach(p => add(targets, p.tags, +(p.sets || s.sets || 1)));
  else add(targets, tags(s), +s.sets || 1);
}
for (const t of ['A','B']) for (const [k, n] of Object.entries(gymTags(t))) targets[k] = (targets[k]||0) + n;

const key = n => new Date(n*86400000).toISOString().slice(0,10);
function morningEntry(date, p){
  const tg = {}; let ld = 0;
  for (const id of p.blocks) { const b = cat.byId[id]; if (!b) continue; ld += b.load; for (const [t, n] of Object.entries(b.tags)) tg[t] = (tg[t]||0) + n; }
  return {date, kind:'morning', tags:tg, blocks:p.blocks, load:ld, yoga:p.yogaModules};
}
function simulate(days, gymDays, skipDays=new Set()){
  const entries = [], plans = []; let g = 'A';
  const start = Planner.dayNum('2026-12-21');
  for (let i = 0; i < days; i++) {
    const date = key(start + i);
    const p = Planner.plan({cat, cfg, date, entries, targets});
    plans.push(p);
    if (!skipDays.has(i)) entries.push(morningEntry(date, p));
    if (gymDays.has(i)) { entries.push({date, kind:'gym', tags:gymTags(g), blocks:[], load:8}); g = g === 'A' ? 'B' : 'A'; }
  }
  const last = start + days - 1, v = {};
  for (const e of entries) if (last - Planner.dayNum(e.date) <= 6) for (const [t, n] of Object.entries(e.tags)) v[t] = (v[t]||0) + n;
  return {plans, entries, week:v};
}

test('every planner block resolves to program steps', () => {
  const ids = [cfg.opener, ...cfg.blocks].map(b => b.id);
  for (const id of ids) assert.ok(cat.byId[id], 'missing block ' + id);
});

test('every planned morning is 25–30 minutes (plus yoga transitions) and starts with breathing', () => {
  const {plans} = simulate(28, new Set([1,5,8,12,15,19,22,26]), new Set([3, 10, 11]));
  for (const p of plans) {
    // perėjimai tarp jogos pozų pridedami papildomai (iki ~2 min, po 5 s pozai)
    const moves = p.steps.flatMap(s => s.segments || []).reduce((a, g) => a + (g.moveSec || 0), 0);
    assert.ok(moves <= 130, p.date + ' moves ' + moves);
    assert.ok(p.totalSec - moves >= cfg.session.minSec && p.totalSec - moves <= cfg.session.maxSec, p.date + ' ' + p.totalSec);
    assert.equal(p.blocks[0], 'pf');
    assert.equal(p.steps[0].id, 'pf');
  }
});

test('gym balance: two gym visits a week reach the weekly targets', () => {
  const {week} = simulate(21, new Set([1,5,8,12,15,19]));
  for (const t of ['quads','biceps','triceps','hip_flexion','hips','adductors','lateral_core','back','glutes']) {
    // 25–30 min rytas: pike push-ups kartą per savaitę užima ~4 min, todėl kai kurių grupių savaitė gali būti ~75–80 %.
    assert.ok((week[t]||0) >= targets[t] * 0.75, `${t}: ${week[t]} / ${targets[t]}`);
  }
});

test('gym yesterday keeps quads out, gym today keeps biceps out', () => {
  const date = '2027-01-05';
  const y = Planner.plan({cat, cfg, date, targets, entries:[{date:'2027-01-04', kind:'gym', tags:gymTags('A'), blocks:[], load:8}]});
  assert.ok(!y.blocks.some(id => cat.byId[id]?.tags.quads >= 2), y.blocks.join(','));
  const t = Planner.plan({cat, cfg, date, targets, entries:[], gymToday:true});
  assert.ok(!t.blocks.some(id => cat.byId[id]?.tags.biceps), t.blocks.join(','));
});

test('handstand has a full minute of recovery, without changing ordinary transitions', () => {
  const steps = Planner.assemble([cat.opener, cat.byId.handstand, cat.byId.arms3], cfg);
  assert.deepEqual(steps.filter(s => s.type === 'rest').map(s => s.slotSec), [30, 60]);
  for (const day of ['tuesday','saturday']) {
    const list = P.days[day].steps;
    const i = list.findIndex(s => s.id === 'handstand');
    assert.equal(list[i+1].type, 'rest');
    assert.equal(list[i+1].slotSec, 60);
  }
});

test('triceps rotate independently of curls and always get 60 seconds per set', () => {
  const {plans} = simulate(28, new Set([1,5,8,12,15,19,22,26]));
  const rotation = [];
  for (const p of plans) {
    const tris = p.steps.filter(s => tags(s).includes('triceps'));
    assert.ok(tris.length <= 1, p.date);
    assert.ok(p.steps.filter(s => tags(s).includes('biceps')).length <= 1, p.date);
    if (!tris.length) continue;
    const [s] = tris;
    assert.equal(s.mode, 'reps');
    assert.equal(s.workSec, 60);
    assert.equal(s.slotSec, s.sets * 60 + (s.sets - 1) * s.restSec);
    assert.notEqual(s.blockId, rotation.at(-1), p.date);
    rotation.push(s.blockId);
  }
  assert.ok(rotation.length >= 9);
  // kickback – ketvirtas variantas, ne dažniau kaip kartą per 7 dienas
  assert.deepEqual([...new Set(rotation)].sort(), ['arms3', 'arms4', 'floorpress', 'kickback']);
  const kickDays = plans.filter(p => p.blocks.includes('kickback')).map(p => Planner.dayNum(p.date));
  for (let i = 1; i < kickDays.length; i++) assert.ok(kickDays[i] - kickDays[i-1] >= 7, 'kickback twice in a week');
  const main = rotation.filter(id => id !== 'kickback');
  for (let i = 0; i + 2 < main.length; i += 3)
    assert.deepEqual(main.slice(i, i+3).sort(), ['arms3', 'arms4', 'floorpress']);
  const superset = P.days.tuesday.steps.find(s => s.id === 'arms4');
  assert.equal(superset.parts.find(p => p.tags.includes('triceps')).workSec, 60);
  assert.equal(superset.slotSec, superset.sets * (60 + 10 + 60) + (superset.sets - 1) * 45);
});

test('a logged arm superset rotates to a different triceps exercise even when curls are blocked', () => {
  const entries = [{date:'2027-01-03', kind:'morning', tags:{triceps:4,biceps:4}, blocks:['arms4'], load:3}];
  const plan = Planner.plan({cat, cfg, date:'2027-01-05', entries, targets:{triceps:10, biceps:10}, gymToday:true});
  assert.ok(plan.blocks.some(id => ['arms3','floorpress'].includes(id)));
  assert.ok(!plan.steps.some(s => tags(s).includes('biceps')));
});

test('arms are not trained two days in a row', () => {
  const {plans} = simulate(21, new Set());
  for (let i = 1; i < plans.length; i++) {
    for (const tag of ['biceps','triceps']) {
      const arms = p => p.blocks.some(id => (cat.byId[id]?.tags[tag] || 0) >= 2);
      assert.ok(!(arms(plans[i-1]) && arms(plans[i])), plans[i].date + ' ' + tag);
    }
  }
});

test('no exercise block repeats on consecutive days (except breathing)', () => {
  const {plans} = simulate(28, new Set([1,5,8,12,15,19,22,26]));
  for (let i = 1; i < plans.length; i++) {
    const rep = plans[i].blocks.filter(id => id !== 'pf' && id !== 'yoga' && plans[i-1].blocks.includes(id));
    assert.deepEqual(rep, [], plans[i].date);
  }
});

test('the plan is stable for a day and "Kitas variantas" changes it', () => {
  const entries = [];
  const a = Planner.plan({cat, cfg, date:'2027-02-01', entries, targets});
  const b = Planner.plan({cat, cfg, date:'2027-02-01', entries, targets});
  assert.deepEqual(a.blocks, b.blocks);
  const variants = [1,2,3,4].map(v => Planner.plan({cat, cfg, date:'2027-02-01', entries, targets, variant:v}).blocks.join());
  assert.ok(variants.some(v => v !== a.blocks.join()));
});

const Y = cfg.yoga, PH = Object.fromEntries(Y.phases.map(p => [p.id, p])), BASE = new Set(Y.basePoses);
const nonBase = p => new Set(p.yogaModules.flatMap(id => PH[id].segs.map(g => g.pose)).filter(k => !BASE.has(k)));
test('yoga is a real class: warm-up → sun salutation → main series → floor cool-down', () => {
  const {plans} = simulate(28, new Set([1,5,8,12,15,19,22,26]));
  for (const p of plans) {
    const kinds = p.yogaModules.map(id => PH[id].kind);
    assert.deepEqual(kinds, ['open','build','peak','close'], p.date);
    const y = p.steps.find(s => s.id === 'yoga');
    const segs = y.segments, moves = segs.reduce((a, g) => a + (g.moveSec || 0), 0);
    assert.ok(segs.every((g, i) => i === 0 || g.moveSec >= 5), p.date + ' time to get ready before every pose');
    assert.ok(y.slotSec - moves >= 300 && y.slotSec - moves <= 480, p.date + ' ' + y.slotSec);
    assert.ok(segs.every(g => g.sec >= 8), 'every pose ≥ 8 s');
    assert.ok(!segs.some(g => /mountain/i.test(g.name)), 'no idle Mountain pose');
    for (let i = 1; i < segs.length; i++) assert.notEqual(segs[i].name, segs[i-1].name, p.date + ' repeated ' + segs[i].name);
    // phases connect: each phase starts where the previous one ended, or a glue transition exists
    for (let i = 1; i < p.yogaModules.length; i++) {
      const a = PH[p.yogaModules[i-1]], b = PH[p.yogaModules[i]];
      assert.ok(a.to === b.from || Y.glue[a.to + '>' + b.from], `${a.id} → ${b.id}`);
    }
    assert.ok(p.yogaModules.filter(id => PH[id].family === 'lunge').length <= 1, 'lunges at most once');
  }
});

test('yoga changes every day: no same main series or same poses as yesterday', () => {
  const {plans} = simulate(28, new Set([1,5,8,12,15,19,22,26]));
  const fam = p => PH[p.yogaModules[2]].family;
  for (let i = 1; i < plans.length; i++) {
    assert.notEqual(fam(plans[i]), fam(plans[i-1]), plans[i].date);
    const prev = nonBase(plans[i-1]);
    const same = [...nonBase(plans[i])].filter(k => prev.has(k));
    assert.ok(same.length <= 2, plans[i].date + ' shares ' + same.join(','));
  }
  const peaks = new Set(plans.map(fam));
  assert.ok(peaks.size >= 6, 'main series used: ' + [...peaks]);
});

test('yoga follows the day: arms day → no weight on hands, legs day → no leg-strength series', () => {
  const {plans} = simulate(28, new Set([1,5,8,12,15,19,22,26]));
  let up = 0, lo = 0;
  for (const p of plans) {
    const pk = PH[p.yogaModules[2]];
    if (p.yogaFocus === 'upper') { up++; assert.ok((pk.hands || 0) <= 1, p.date + ' ' + pk.id); }
    if (p.yogaFocus === 'lower') lo++;
  }
  assert.ok(up >= 5 && lo >= 1, `upper ${up}, lower ${lo}`);  // rankos dirba beveik kasdien, todėl „kojų dienų“ joga retesnė
  const lowerLegSeries = plans.filter(p => p.yogaFocus === 'lower' && (PH[p.yogaModules[2]].legs || 0) >= 2).length;
  assert.ok(lowerLegSeries <= 2, 'leg-strength series on leg days: ' + lowerLegSeries);
});

test('every yoga pose has a photo guide', () => {
  const vm = require('vm'), fs = require('fs');
  const ctx = {window:{}, document:{currentScript:{src:'http://x/technique.js'}, addEventListener(){}}, URL};
  vm.runInNewContext(fs.readFileSync(require('path').join(__dirname, '..', 'technique.js'), 'utf8'), ctx);
  const T = ctx.window.Technique;
  const all = [...Y.phases.flatMap(p => p.segs), ...Object.values(Y.glue).flat()];
  const missing = all.filter(g => !T.keyFor(g) || !T.guides[g.pose]?.frames?.length).map(g => g.pose);
  assert.deepEqual([...new Set(missing)], []);
});

test('ab wheel and other weekly must-dos are reached every week', () => {
  const {plans} = simulate(28, new Set([1,5,8,12,15,19,22,26]));
  for (let w = 0; w < 4; w++) {
    const week = plans.slice(w*7, w*7+7);
    for (const id of ['ab-wheel','sll','copenhagen']) {
      const n = week.filter(p => p.blocks.includes(id)).length;
      assert.ok(n >= 2, `${id} week ${w+1}: ${n}`);
    }
  }
});

test('new blocks: kickstand RDL once a week and never the morning after gym; cuff and side-hip variants never on the same day', () => {
  const gymDays = new Set([1,5,8,12,15,19,22,26]);
  const {plans} = simulate(28, gymDays);
  const days = id => plans.map((p, i) => p.blocks.includes(id) ? i : -1).filter(i => i >= 0);
  const rdl = days('kick-rdl');
  assert.ok(rdl.length >= 3, 'kick-rdl ' + rdl);
  for (let i = 1; i < rdl.length; i++) assert.ok(rdl[i] - rdl[i-1] >= 7, 'kick-rdl twice in a week');
  for (const i of rdl) assert.ok(!gymDays.has(i - 1), 'kick-rdl the morning after gym: day ' + i);
  assert.ok(days('shoulder90').length >= 3, 'shoulder block at least weekly');
  assert.ok(days('hydrant').length >= 2, 'fire hydrant some days');
  assert.ok(days('er').length >= 2, 'band external rotation some days');
  for (const p of plans) {
    assert.ok(!(p.blocks.includes('er') && p.blocks.includes('shoulder90')), p.date);
    assert.ok(!(p.blocks.includes('sideleg') && p.blocks.includes('hydrant')), p.date);
    assert.ok(!p.blocks.includes('ham-static') && !p.blocks.includes('standing-yoga'), p.date);
  }
  const shoulderWeek = plans.slice(7, 14).filter(p => p.blocks.includes('shoulder90')).length;
  assert.ok(shoulderWeek <= 2, 'shoulder block ' + shoulderWeek + '× a week');
  assert.ok(!Y.phases.some(p => p.segs.some(g => g.pose === 'hamstring_stretch')), 'no strap hamstring stretch in yoga');
});

test('pike push-ups replace the half-kneeling press: weekly, never with or the morning before a handstand', () => {
  const {plans} = simulate(28, new Set([1,5,8,12,15,19,22,26]));
  assert.ok(!cat.byId.shoulderpress, 'half-kneeling press removed');
  const pike = plans.map((p, i) => p.blocks.includes('pike') ? i : -1).filter(i => i >= 0);
  assert.ok(pike.length >= 4, 'pike ' + pike);
  for (const i of pike) {
    assert.ok(!plans[i].blocks.includes('handstand'), plans[i].date);
    assert.ok(!plans[i+1]?.blocks.includes('handstand'), 'handstand the day after pike: ' + plans[i].date);
  }
});
