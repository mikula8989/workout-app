/* node --test tests/technique.test.cjs */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const env = {window:{},document:{addEventListener(){}}};
vm.runInNewContext(fs.readFileSync('technique.js','utf8'),env);
const {keyFor,guides,src} = env.window.Technique;
const days = {};
for(const file of ['program','program-overrides','gym-overrides']){
  for(const [key,day] of Object.entries(JSON.parse(fs.readFileSync(file+'.json')).days)){
    days[key] = {...days[key],...day};
  }
}
test('every morning, yoga stage, gym item and alternative resolves',()=>{
  function check(item){
    if(item.type==='rest'||item.id==='transition')return;
    if(item.parts?.length)return item.parts.forEach(check);
    if(item.segments?.some(s=>s.pose))return item.segments.forEach(check);
    assert.ok(keyFor(item),item.title||item.name);
  }
  for(const d of Object.values(days)){
    d.steps.forEach(check);
    d.gymPlan?.steps.forEach(check);
  }
  for(const title of ['One-Arm Bench-Supported Row','Face Pull su guma','Extra DB Hammer Curl','Extra Close-Grip DB Floor Press'])check({title});
});
test('alternate poses cannot inherit an unrelated photo',()=>{
  assert.equal(keyFor({pose:'catcow',name:'Tabletop'}),'tabletop');
  assert.equal(keyFor({pose:'catcow',name:'Cat-Cow'}),'catcow');
  assert.equal(keyFor({imageKey:'wall_slides',title:'Serratus Wall Slides'}),'serratus');
  assert.equal(keyFor({imageKey:'sideplank_leg_raise',title:'Side Plank Hold'}),'side_hold');
  assert.equal(keyFor({title:'DB Lying Triceps Extension (gym day)',imageKey:'supinating_curl'}),'lying_triceps');
  assert.equal(guides.turkish_getup.frames.length,7);
});
test('all legacy slugs covered and all diagrams self-contained',()=>{
  for(const f of fs.readdirSync('assets/exercises').filter(f=>f.endsWith('.webp')))assert.ok(guides[f.slice(0,-5)],f);
  for(const g of Object.values(guides)){
    assert.ok(g.area&&g.cue&&g.frames.length,g.key);
    for(const index of [null,...g.frames.keys()]){
      const svg=decodeURIComponent(src(g.key,index));
      assert.doesNotMatch(svg,/NaN|undefined|Infinity|<image|<script/,g.key);
      if(index===null)assert.match(svg,/#fe502a/,g.key);
    }
  }
});
