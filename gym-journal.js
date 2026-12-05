"use strict";
(function(){
const KEY="gymJournalV27", BENCH_DATE="2026-12-05";
const $=id=>document.getElementById(id);
const e=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{records:{}};}catch{return {records:{}};}};
const save=data=>localStorage.setItem(KEY,JSON.stringify(data));
const bench={
 split:{date:BENCH_DATE,weight:"12",count:3,unit:"kg gyra vienoje rankoje",note:"3 serijos kiekvienai kojai; pakartojimai nežinomi"},
 row1:{date:BENCH_DATE,weight:"16",count:3,unit:"kg gyra vienoje rankoje",note:"3 serijos kiekvienai rankai; pakartojimai nežinomi"},
 leg:{date:BENCH_DATE,weight:"30",count:3,unit:"kg leg extension treniruoklyje",note:"3 serijos; pakartojimai nežinomi"}
};
const names={split:"Split Squat trumpu žingsniu su atrama",row1:"Vienos rankos trauka, remiantis suoliuku",row:"Chest-Supported Row",leg:"Leg Extension",trx:"TRX Face Pull",back:"45° Back Extension",pullA:"Asistuoti prisitraukimai – jėga",pullB:"Asistuoti prisitraukimai – apimtis",ham:"Seated Hamstring Curl"};
const canonical=id=>({"split-gym":"split","leg-a":"leg","leg-b":"leg","row":"row","trx":"trx","back":"back","pull-a":"pullA","pull-b":"pullB","ham-curl":"ham"}[id]||id);
const variants={row:[{id:"row1",title:names.row1,sets:3,reps:"8–12 kiekvienai rankai",comment:"Viena ranka remiasi į suoliuką, liemuo stabilus ir beveik horizontalus; kelk gyrą link klubo, nesuk nugaros.",unilateral:true}],trx:[{id:"bandface",title:"Face Pull su guma",sets:3,reps:"10–15",comment:"Gumą trauk link veido, išoriškai pasuk dilbius, pečiai nejuda prie ausų."}]};
const state={active:false,type:"A",date:"",index:0};
function plan(type){
 const gym=PROGRAM?.days?.[type==="B"?"thursday":"monday"]?.gymPlan;if(!gym)return [];
 const rows=[];
 for(const step of gym.steps){
  if(step.id==="transition")continue;
  const add=(p,parent)=>{
    const id=canonical(p.id),sets=Number(p.sets||parent?.sets||0);
    rows.push({id,title:names[id]||p.title,sets,reps:p.reps||"",comment:p.comment||parent?.comment||"",unilateral:id==="split",noSets:!sets});
  };
  if(step.parts?.length)step.parts.forEach(p=>add(p,step));else add(step,null);
 }
 return rows;
}
function currentRecord(){
 const db=read();return db.records?.[state.date]?.[state.type]||{items:{},order:[],variants:{},completed:false};
}
function writeRecord(fn){
 const db=read();db.records=db.records||{};db.records[state.date]=db.records[state.date]||{};
 const rec=db.records[state.date][state.type]||{items:{},order:[],variants:{},completed:false};
 fn(rec);rec.updatedAt=new Date().toISOString();db.records[state.date][state.type]=rec;save(db);
}
function exerciseAt(i){
 const rec=currentRecord(),base=plan(state.type),id=rec.order[i],item=base.find(p=>p.id===id);
 if(!item)return null;
 const alt=variants[id]?.find(v=>v.id===rec.variants?.[id]);
 return alt?{...alt,original:id}:item;
}
function previous(id){
 const db=read(),matches=[];
 for(const [date,perday] of Object.entries(db.records||{}))for(const [type,session] of Object.entries(perday||{})){
  if(date===state.date && type===state.type)continue;
  if(session.items?.[id])matches.push({date,data:session.items[id]});
 }
 matches.sort((a,b)=>a.date.localeCompare(b.date));
 if(matches.length)return matches[matches.length-1];
 const b=db.baseline?.[id];return b?{date:b.date,data:{sets:Array.from({length:b.count},()=>({kg:b.weight})),note:b.note}}:null;
}
function entry(ex){
 const rec=currentRecord();
 if(rec.items?.[ex.id])return rec.items[ex.id];
 const last=previous(ex.id),kg=last?.data?.sets?.[0]?.kg||"";
 return {done:false,note:"",sets:Array.from({length:Math.max(1,ex.sets)},()=>({kg,reps:"",left:"",right:"",rir:""}))};
}
function render(){
 const rec=currentRecord(),ex=exerciseAt(state.index);if(!ex)return;
 const ent=entry(ex),old=previous(ex.id);
 $("gjTitle").textContent=ex.title;
 $("gjHeading").textContent="Gym "+state.type+" · be laikmačio";
 $("gjCount").textContent=(state.index+1)+" / "+rec.order.length;
 $("gjPicker").innerHTML=rec.order.map((id,i)=>'<option value="'+i+'"'+(i===state.index?' selected':'')+'>'+e(exerciseAt(i)?.title||id)+'</option>').join("");
 $("gjInstructions").textContent=ex.comment;
 const v=$("gjVariant"),options=variants[ex.original||ex.id]||[];
 v.classList.toggle("hidden",!options.length);
 v.innerHTML='<option value="">Įprastas pratimas</option>'+options.map(x=>'<option value="'+e(x.id)+'"'+(x.id===rec.variants?.[ex.original||ex.id]?' selected':'')+'>'+e(x.title)+'</option>').join("");
 $("gjPreviousResult").textContent=old?"Ankstesnis įrašas ("+old.date+"): "+(old.data.sets?.[0]?.kg||"–")+" kg · "+(old.data.note||"pakartojimai dar neįrašyti"):"Ankstesnio įrašo nėra.";
 $("gjSets").innerHTML=ex.noSets?'<p class="tiny muted">Apšilimas arba kardio. Laikmatis nenaudojamas.</p>':
 '<p class="tiny muted">'+e(ex.sets+" serijos · "+ex.reps)+'</p>'+
 ent.sets.map((set,i)=>'<div class="gj-set"><strong>'+(i+1)+'</strong>'+input(i,"kg","kg",set.kg)+
 (ex.unilateral?input(i,"left","Kairė",set.left)+input(i,"right","Dešinė",set.right):input(i,"reps","Kartai",set.reps))+
 input(i,"rir","RIR",set.rir)+'</div>').join("");
 $("gjDone").checked=!!ent.done;$("gjNote").value=ent.note||"";
 $("gjPrev").disabled=state.index===0;$("gjNext").disabled=state.index===rec.order.length-1;
 $("gjMove").disabled=state.index===rec.order.length-1;
 $("gjSummary").textContent=Object.values(rec.items).filter(x=>x.done).length+" atlikta iš "+rec.order.length;
}
function input(i,key,label,value){return '<label class="gj-field">'+label+'<input data-i="'+i+'" data-key="'+key+'" type="number" inputmode="decimal" min="0" step="'+(key==="kg"?"0.5":"1")+'" value="'+e(value||"")+'" placeholder="–"/></label>';}
function collect(){
 if(!state.active)return;
 const ex=exerciseAt(state.index);if(!ex)return;
 const data=entry(ex);
 data.sets=(data.sets||[]).map(x=>({...x}));
 $("gjSets").querySelectorAll("input[data-i]").forEach(node=>{
  const n=Number(node.dataset.i);if(data.sets[n])data.sets[n][node.dataset.key]=node.value;
 });
 data.done=$("gjDone").checked;data.note=$("gjNote").value;data.title=ex.title;
 writeRecord(r=>{r.items[ex.id]=data;});
}
function goto(i){collect();state.index=Math.max(0,Math.min(i,currentRecord().order.length-1));render();}
function open(type){
 const items=plan(type);if(!items.length){alert("Nėra sporto salės plano.");return;}
 state.type=type;state.date=localDateKey();state.index=0;state.active=true;
 writeRecord(r=>{if(!r.order?.length)r.order=items.map(x=>x.id);});
 homeView.classList.add("hidden");sessionView.classList.add("hidden");doneView.classList.add("hidden");
 $("gymJournalView").classList.remove("hidden");render();
}
function close(finish){
 collect();
 if(finish){
  writeRecord(r=>{r.completed=true;r.completedAt=new Date().toISOString();});
  const current=adaptGymEntry(state.date);
  if(current?.template?.key!==state.type)adaptSetGymToday(true,state.type);
  if(adaptGymEntry(state.date)?.template?.key===state.type)adaptMarkGymDoneToday();
 }
 state.active=false;$("gymJournalView").classList.add("hidden");homeView.classList.remove("hidden");renderHome();
}
function initialize(){
 const data=read();if(!data.baseline){data.baseline=bench;save(data);}
 const launch=document.createElement("section");launch.id="gymJournalLaunch";launch.className="card";
 launch.innerHTML='<h2>Sporto salė · be laikmačio</h2><p class="tiny muted">Pratimų eilę rinkis pagal užimtumą. Svoriai ir pakartojimai saugomi telefone.</p><div class="gj-buttons"><button id="gjOpenA" class="ghost">Atidaryti Gym A</button><button id="gjOpenB" class="ghost">Atidaryti Gym B</button></div>';
 homeView.insertBefore(launch,$("gymPlanCard")||homeView.lastElementChild);
 const root=document.createElement("section");root.className="view gym-journal-view hidden";root.id="gymJournalView";
 root.innerHTML=[
 '<div class="gj-header"><button id="gjExit" class="ghost">← Grįžti</button><b id="gjHeading"></b><span id="gjCount"></span></div>',
 '<div class="gj-card"><label>Pasirink pratimą <select id="gjPicker"></select></label><h2 id="gjTitle"></h2>',
 '<p id="gjInstructions" class="gj-instructions"></p><label>Alternatyva, jei užimta įranga<select id="gjVariant"></select></label>',
 '<p id="gjPreviousResult" class="gj-history"></p><div id="gjSets"></div>',
 '<label class="gj-done"><input id="gjDone" type="checkbox"/> Pratimas atliktas</label>',
 '<label>Pastabos<textarea id="gjNote" rows="2" placeholder="Technika, pojūtis, kita įranga..."></textarea></label>',
 '<p id="gjSummary" class="tiny muted"></p><div class="gj-buttons">',
 '<button id="gjPrev" class="ghost">← Ankstesnis</button><button id="gjMove" class="ghost">Atidėti</button><button id="gjNext" class="ghost">Kitas →</button></div></div>',
 '<div class="gj-buttons"><button id="gjSave" class="ghost">Išsaugoti ir grįžti</button>',
 '<button id="gjFinish" class="primary">Baigti ir pažymėti atlikta</button></div>',
 '<p class="tiny muted">Be laikmačių ir automatinių perėjimų. Duomenys išsaugomi automatiškai.</p>'
 ].join("");
 document.body.appendChild(root);
 $("gjOpenA").onclick=()=>open("A");$("gjOpenB").onclick=()=>open("B");
 $("gjExit").onclick=()=>close(false);$("gjSave").onclick=()=>close(false);$("gjFinish").onclick=()=>close(true);
 $("gjPrev").onclick=()=>goto(state.index-1);$("gjNext").onclick=()=>goto(state.index+1);
 $("gjMove").onclick=()=>{collect();writeRecord(r=>{const i=state.index;if(i+1<r.order.length)[r.order[i],r.order[i+1]]=[r.order[i+1],r.order[i]];});state.index++;render();};
 $("gjPicker").onchange=x=>goto(Number(x.target.value));
 $("gjVariant").onchange=x=>{collect();const id=currentRecord().order[state.index];writeRecord(r=>{r.variants[id]=x.target.value;});render();};
 $("gjSets").oninput=collect;$("gjDone").onchange=collect;$("gjNote").oninput=collect;
}
const oldHome=renderHome;
renderHome=function(){
 oldHome();
 const btn=$("startGymBtn");if(btn){btn.onclick=()=>open(adaptGymEntry(localDateKey())?.template?.key||"A");btn.textContent="ATIDARYTI GYM ŽURNALĄ (BE LAIKMAČIO)";}
};
initialize();renderHome();
})();
