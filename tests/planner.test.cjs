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

test('every planned morning is 25–30 minutes and starts with breathing', () => {
  const {plans} = simulate(28, new Set([1,5,8,12,15,19,22,26]), new Set([3, 10, 11]));
  for (const p of plans) {
    assert.ok(p.totalSec >= cfg.session.minSec && p.totalSec <= cfg.session.maxSec, p.date + ' ' + p.totalSec);
    assert.equal(p.blocks[0], 'pf');
    assert.equal(p.steps[0].id, 'pf');
  }
});

test('gym balance: two gym visits a week reach the weekly targets', () => {
  const {week} = simulate(21, new Set([1,5,8,12,15,19]));
  for (const t of ['quads','biceps','triceps','hip_flexion','hips','adductors','lateral_core','back','glutes']) {
    assert.ok((week[t]||0) >= targets[t] * 0.8, `${t}: ${week[t]} / ${targets[t]}`);
  }
});

test('gym yesterday keeps quads out, gym today keeps biceps out', () => {
  const date = '2027-01-05';
  const y = Planner.plan({cat, cfg, date, targets, entries:[{date:'2027-01-04', kind:'gym', tags:gymTags('A'), blocks:[], load:8}]});
  assert.ok(!y.blocks.some(id => cat.byId[id]?.tags.quads >= 2), y.blocks.join(','));
  const t = Planner.plan({cat, cfg, date, targets, entries:[], gymToday:true});
  assert.ok(!t.blocks.some(id => cat.byId[id]?.tags.biceps), t.blocks.join(','));
});

test('arms are not trained two days in a row', () => {
  const {plans} = simulate(21, new Set());
  for (let i = 1; i < plans.length; i++) {
    const arms = p => p.blocks.some(id => (cat.byId[id]?.tags.biceps || 0) >= 2);
    assert.ok(!(arms(plans[i-1]) && arms(plans[i])), plans[i].date);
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

const MODS = Object.fromEntries(cfg.yoga.modules.map(m => [m.id, m]));
test('yoga is different every day, with valid transitions and 3–7 min long', () => {
  const {plans} = simulate(28, new Set([1,5,8,12,15,19,22,26]));
  const seen = new Set();
  for (let i = 0; i < plans.length; i++) {
    const ids = plans[i].yogaModules;
    assert.ok(ids.length >= 2, plans[i].date);
    for (let k = 1; k < ids.length; k++) assert.equal(MODS[ids[k-1]].to, MODS[ids[k]].from, plans[i].date + ' ' + ids.join('>'));
    const y = plans[i].steps.find(s => s.id === 'yoga');
    assert.ok(y.slotSec >= 180 && y.slotSec <= 420, plans[i].date + ' ' + y.slotSec);
    if (i) {
      const real = ids.filter(id => !MODS[id].link);
      const prev = new Set(plans[i-1].yogaModules);
      assert.ok(real.filter(id => prev.has(id)).length <= 1, plans[i].date + ' ' + ids.join(',') + ' vs ' + plans[i-1].yogaModules.join(','));
    }
    seen.add(ids.join('>'));
  }
  assert.ok(seen.size >= 20, 'distinct flows: ' + seen.size);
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
