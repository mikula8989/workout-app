/* node --test tests/technique.test.cjs */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const env = {window:{},URL,document:{currentScript:{src:"https://example.org/workout-app/technique.js"},addEventListener(){}}};
vm.runInNewContext(fs.readFileSync('technique.js','utf8'),env);
const {keyFor,guides,src} = env.window.Technique;
const days = {};
for(const file of ['program','program-overrides','gym-overrides']){
  for(const [key,day] of Object.entries(JSON.parse(fs.readFileSync(file+'.json')).days)){
    days[key] = {...days[key],...day};
  }
}
const AWAITING_PHOTO=new Set(['Bent-Over One-Arm Row (Unsupported)']);
test('every morning, yoga stage, gym item and alternative resolves',()=>{
  function check(item){
    if(item.type==='rest'||item.id==='transition')return;
    if(item.parts?.length)return item.parts.forEach(check);
    if(item.segments?.some(s=>s.pose))return item.segments.forEach(check);
    if(AWAITING_PHOTO.has(item.title))return; // be nuotraukos geriau nei su klaidinančia
    assert.ok(keyFor(item),item.title||item.name);
  }
  for(const d of Object.values(days)){
    d.steps.forEach(check);
    d.gymPlan?.steps.forEach(check);
  }
  for(const title of ['One-Arm Bench-Supported Row','Face Pull su guma','Extra DB Hammer Curl','Extra Close-Grip DB Floor Press'])check({title});
  for(const imageKey of ['hack_squat','split_squat_v2','chest_supported_row'])check({title:imageKey,imageKey});
});
test('alternate poses cannot inherit an unrelated photo',()=>{
  assert.equal(keyFor({pose:'catcow',name:'Tabletop'}),'tabletop');
  assert.equal(keyFor({pose:'catcow',name:'Cat-Cow'}),'catcow');
  assert.equal(keyFor({imageKey:'wall_slides',title:'Serratus Wall Slides'}),'serratus');
  assert.equal(keyFor({imageKey:'sideplank_leg_raise',title:'Side Plank Hold'}),'side_hold');
  assert.equal(keyFor({title:'DB Lying Triceps Extension (gym day)',imageKey:'supinating_curl'}),'lying_triceps');
  assert.equal(guides.turkish_getup.frames.length,7);
});
test('all guides use offline photos, valid crops and on-body cues',()=>{
  const shell=fs.readFileSync('service-worker.js','utf8');
  for(const g of Object.values(guides)){
    assert.ok(g.area&&g.cue&&g.frames.length,g.key);
    for(const [index,frame] of g.frames.entries()){
      const path=new URL(src(g.key,index)).pathname.replace('/workout-app/','');
      assert.ok(fs.existsSync(path)&&shell.includes(path),path);
      assert.ok(frame.focus && frame.pins.length>=2,g.key);
      const [x,y,w,h]=frame.box;
      assert.ok(w>0&&h>0&&x>=0&&y>=0&&x+w<=frame.size[0]&&y+h<=frame.size[1],g.key);
      for(const [px,py] of [frame.focus,...frame.pins].filter(Boolean)){
        assert.ok(px>=x&&px<=x+w&&py>=y&&py<=y+h,g.key);
      }
    }
  }
});
test('both entry points run v2 with the same scripts',()=>{
  assert.equal(fs.readFileSync('index.html','utf8').replace('  <base href="./v2/" />\n','').replace('../manifest.json','./manifest.webmanifest'),fs.readFileSync('v2/index.html','utf8'));
});
