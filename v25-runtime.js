"use strict";
(function(){
const V25_FATIGUE="workoutFatigueV25", V25_MAKEUP="workoutMakeupV25", V25_RESULTS="workoutV25Results";
let gymRun=false, v25State=null, v25StepRef=null, v25PartRef=null, v25Done={}, v25MorningDay=null, v25DeloadShown=false;
const savedJson=(key,fallback)=>readJson(key,fallback);
const saveJson=(key,value)=>writeJson(key,value);
const coreMeta=adaptStepMeta;
adaptStepMeta=function(step){
 if(!step) return {tags:[],priority:3,protected:false};
 const tags=step.tags?.length?step.tags.slice():step.parts?.length?[...new Set(step.parts.flatMap(p=>p.tags||[]))]:coreMeta(step).tags;
 const tier=step.tier||"T3";
 return {tags,priority:tier==="T1"?0:tier==="T2"?1:2,protected:tier==="T1"};
};
function dayDiff(a,b){return Math.round((new Date(a+"T12:00:00")-new Date(b+"T12:00:00"))/86400000);}
function gymDates(){return Object.entries(savedJson(ADAPT_GYM_LOG_KEY,{})).filter(x=>["planned","done"].includes(x[1]?.status)).map(x=>x[0]);}
const oldGymSet=adaptSetGymToday;
adaptSetGymToday=function(willGo,type){
 const today=localDateKey();
 if(willGo && gymDates().some(d=>d!==today&&Math.abs(dayDiff(d,today))<3)){
   alert("Tarp sporto salės treniruočių turi būti bent 72 valandos. Pasirink kitą dieną.");return;
 }
 return oldGymSet(willGo,type);
};
function gymNearby(date,before,after){return gymDates().some(d=>dayDiff(date,d)>=-after && dayDiff(date,d)<=before);}
function v25StateOfFatigue(){return savedJson(V25_FATIGUE,{value:"",date:""});}
const prevGymRender=adaptRenderGymToday;
adaptRenderGymToday=function(){
 prevGymRender();
 const entry=adaptGymEntry(localDateKey()),isToday=currentDayKey===dayKeyFromToday();
 const note=document.getElementById("gymFlexNote"),btn=document.getElementById("gymTodayToggle");
 const yesterday=document.getElementById("gymYesterdayToggle");
 const done=document.getElementById("gymTodayDoneBtn"),details=document.getElementById("gymFlexDetails");
 if(btn)btn.textContent=entry?(entry.log.status==="done"?"↩ Atšaukti pažymėtą salę":"✕ Atšaukti šiandienos salę"):"🏋 Šiandien eisiu į sporto salę";
 if(yesterday)yesterday.textContent=adaptGymLog(adaptDateKeyForOffset(-1))?.status==="done"?"↩ Atšaukti vakarykštę salę":"+ Pažymėti vakarykštę salę";
 if(done)done.textContent="✓ Sporto salės treniruotė baigta";
 if(note)note.textContent=!isToday?"Norėdamas keisti salę pasirink šios dienos kortelę.":entry?(entry.log.status==="done"?"Sporto salės treniruotė patvirtinta.":"Sporto salė numatyta vakarui; rytinis planas automatiškai netrumpinamas."):"Pasirink tikrą salės dieną. Tarp salės treniruočių – ne mažiau kaip 72 valandos.";
 if(details && entry)details.textContent=entry.template.label+" · "+(entry.log.status==="done"?"Atlikta":"Suplanuota");
 const gymStart=document.getElementById("startGymBtn");
 if(gymStart)gymStart.classList.toggle("hidden",!entry||!isToday);
};
const oldBalance=adaptRenderWeeklyBalance;
adaptRenderWeeklyBalance=function(){
 oldBalance();
 const names={quads:"Keturgalviai",biceps:"Bicepsai",triceps:"Tricepsai",hips:"Klubų kontrolė",hip_flexion:"Klubo lenkiamieji",lateral_core:"Šoninis core",adductors:"Pritraukiamieji",posture:"Laikysena",hamstrings:"Hamstringai",glutes:"Sėdmenys",back:"Nugara",shoulders:"Pečiai",core:"Presas",mobility:"Mobilumas"};
 document.querySelectorAll("#weeklyBalanceList .balance-row").forEach((row,i)=>{
  const tag=ADAPT_BALANCE_TAGS[i];const strong=row.querySelector("strong");
  if(strong)strong.textContent=names[tag]||tag;
  row.innerHTML=row.innerHTML.replaceAll(" days"," d.").replaceAll("On track","Pagal planą").replaceAll("Attention","Dėmesio").replaceAll("Missing","Trūksta").replaceAll("Waiting for logs","Laukiama įrašų");
 });
 const label=document.getElementById("balanceExplanation");
 if(label){const b=adaptRollingCoverage();label.textContent=b.hasHistory?"14 dienų tendencija · užregistruotų dienų: "+b.completedDays+" · skaičiuojama tik patvirtinta veikla":"Kol kas nėra patvirtintų treniruočių.";}
};
const oldRenderCard=adaptRenderCard;
adaptRenderCard=function(){
 oldRenderCard();
 const card=document.getElementById("adaptiveCard");
 if(!card||card.classList.contains("hidden"))return;
 const changes=document.getElementById("adaptiveChanges");
 if(changes)changes.innerHTML=changes.innerHTML.replaceAll("Added","Pridėta").replaceAll("Moved out today","Šiandien išimta").replaceAll("Nothing","Nieko");
 const b=document.getElementById("normalWorkoutBtn");if(b)b.textContent=adaptUseNormalToday?"Naudoti adaptuotą planą":"Naudoti įprastą planą";
};
function v25TrimByTier(steps,recovery){
 if(!recovery)return steps;
 // Only T3 is trimmed by this optional gym-day switch; T1 is never removed.
 return steps.filter(step=>step.type==="rest"||step.tier!=="T3");
}
function v25GymBicepsRule(steps){
 const out=[];
 for(const raw of steps){
  const step={...raw};
  if(step.mode==="superset" && step.parts?.some(p=>p.tags?.includes("biceps"))){
   const keep=step.parts.filter(p=>!p.tags?.includes("biceps"));
   if(keep.length){
    const p=keep[0];
    out.push({...step,id:step.id+"-be-bicepso",title:p.title+" (gym day)",mode:"reps",sets:step.sets,reps:p.reps,
      tags:p.tags||[],comment:p.comment,parts:undefined,slotSec:Math.max(180,step.sets*(p.workSec+step.restSec)),workSec:p.workSec});
   }
   continue;
  }
  if(step.tags?.includes("biceps") && !step.tags?.includes("triceps"))continue;
  out.push(step);
 }
 return out;
}
function v25FatigueReduce(steps){
 if(!v25StateOfFatigue().value)return steps;
 return steps.map(raw=>{
  const step={...raw};
  if(step.type==="rest"||!step.sets||step.sets<2)return step;
  const n=step.sets-1;
  return {...step,sets:n,slotSec:Math.max(60,Math.round(step.slotSec*n/step.sets)),parts:step.parts?.map(p=>({...p,sets:step.extraStandalone&&p.id===step.extraStandalone.id?n+1:n})),extraStandalone:step.extraStandalone?{...step.extraStandalone,sets:n+1}:undefined};
 });
}
function v25MakeupCandidate(tag){
 const biceps=tag==="biceps";
 return {title:biceps?"Extra DB Hammer Curl":"Extra Close-Grip DB Floor Press",id:"makeup-"+tag,tier:"T2",type:"work",
 mode:"reps",sets:2,reps:biceps?"10–15":"8–15",workSec:50,restSec:75,slotSec:330,tags:[tag],adaptive:true,
 comment:biceps?"2 papildomos serijos namuose, neutralus hantelių suėmimas, 3 s lėtas leidimas.":"2 papildomos serijos hantelių spaudimo gulint, alkūnės 30–45°, iškvėpk stumdamas.",
 makeupTag:tag};
}
function v25MakeupEligible(tag,date){
 const week=adaptWeekStartKey(),due=adaptPendingArmMakeup(date);
 if(!due.some(d=>d.tag===tag&&d.date>=week&&d.date<date))return false;
 const sessions=savedJson(ADAPT_SESSION_LOG_KEY,{});
 for(const [d,log] of Object.entries(sessions)){
  if(dayDiff(date,d)<0||dayDiff(date,d)>=2)continue;
  if((log.steps||[]).some(s=>s.status!=="skipped"&&(s.tags||[]).includes(tag)))return false;
 }
 // Pull-ups in the evening are not a reason to do extra biceps earlier that day.
 if(tag==="biceps"&&gymDates().some(d=>dayDiff(date,d)>=0 && dayDiff(date,d)<2))return false;
 // Incomplete or unlogged sessions are NOT evidence of a true training deficit.
 // Require user-confirmed missed sets before showing make-up recommendations.
 const confirmed=savedJson("workoutConfirmedMissedV26",{})[date]?.[tag]||0;
 if(confirmed<=0)return false;
 const todayGym=adaptGymEntry(date);
 if(tag==="biceps" && todayGym)return false;
 return true;
}
adaptBuildDay=function(dayKey){
 const source=PROGRAM?.days?.[dayKey];if(!source)return source;
 const date=adaptDateForDayKey(dayKey),isToday=date===localDateKey();
 const template=adaptWithGymCalendar(source,dayKey,date);
 let day=adaptNormalizeDay(template);
 if(!isToday)return day;
 adaptInfo=null;
 const gym=adaptGymEntry(date);
 let steps=day.steps.map(s=>({...s})),added=[],removed=[];
 if(gym){
  const old=steps;steps=v25GymBicepsRule(steps);
  if(steps.some((s,i)=>s.title!==old[i]?.title))removed.push("Bicepsų blokas – salės dieną jo nekompensuoti");
  steps=v25TrimByTier(steps,document.getElementById("gymMorningReduce")?.checked);
 }
 if(gymNearby(date,2,1)){
  const prior=steps.length;steps=steps.filter(s=>s.id!=="split-home");
  if(steps.length<prior)removed.push("Split Squat namuose – dėl artimos salės kojų treniruotės");
 }
 if(v25StateOfFatigue().value){steps=v25FatigueReduce(steps);added.push("Po vieną seriją mažiau; prasta savijauta");}
 const choice=savedJson(V25_MAKEUP,{});const choiceForDay=choice[date]||[];
 for(const tag of choiceForDay){if(v25MakeupEligible(tag,date)){
   if(!steps.some(s=>adaptStepMeta(s).tags.includes(tag))){
    const extra=v25MakeupCandidate(tag);steps.push(extra);added.push(extra.title);
   }
 }}
 day=adaptNormalizeDay({...day,steps,focus:day.focus,totalSec:steps.reduce((n,s)=>n+s.slotSec,0)});
 if(added.length||removed.length)adaptInfo={tags:[],added,removed,reason:"Pagal salės laiką, savijautą ir pasirinktą kompensavimą pritaikyta treniruotė."};
 return day;
};
// Keep the preview in Lithuanian, including comments, priorities and set/rest times.
const oldHome=renderHome;
renderHome=function(){
 oldHome();
 const preview=document.getElementById("previewList");
 if(preview){
  const day=adaptGetDisplayDay();
  preview.innerHTML=(day.steps||[]).map(s=>'<li class="'+(s.type==="rest"?"rest-preview":"")+'"><strong>'+s.title+'</strong> <span class="muted"> · '+fmt(s.slotSec)+' · '+(s.tier||"T2")+'</span>'+
   (s.type==="rest"?"":'<div class="tiny muted">'+(s.sets?s.sets+' ser. × '+s.reps+' · darbas '+(s.workSec||0)+' s · poilsis '+(s.restSec||0)+' s':'Laikoma / tęsiama '+fmt(s.slotSec))+'</div><div class="tiny muted">'+(s.comment||s.details||"")+'</div>')+'</li>').join("");
 }
 const count=document.getElementById("exerciseCount");if(count)count.textContent=nonRestSteps(adaptGetDisplayDay()).length+" blokų";
 const start=document.getElementById("startBtn");if(start)start.textContent="PRADĖTI "+fmt(adaptGetDisplayDay().totalSec);
 const fatigue=document.getElementById("v25Fatigue");if(fatigue)fatigue.value=v25StateOfFatigue().value||"";
 const toggle=document.getElementById("gymMorningReduce");if(toggle)toggle.checked=localStorage.getItem("gymReduceMorningV25")==="yes";
 const week=adaptWeekStartKey(),today=localDateKey(),chosen=savedJson(V25_MAKEUP,{})[today]||[];
 const oldBackfill=document.getElementById("missedArmBackfill");if(oldBackfill)oldBackfill.classList.add("hidden");
 const card=document.getElementById("v25MakeupCard");
 if(card){
  let shown=false;
  for(const tag of ["biceps","triceps"]){
   const b=document.getElementById(tag==="biceps"?"v25MakeupBiceps":"v25MakeupTriceps");
   const eligible=v25MakeupEligible(tag,today);
   b.classList.toggle("hidden",!eligible);
   b.textContent=(chosen.includes(tag)?"✓ Atsisakyti ":"+ Pasirinkti ")+(tag==="biceps"?"bicepsų":"tricepsų")+" kompensavimą";
   if(eligible)shown=true;
  }
  card.classList.toggle("hidden",!shown);
  const backfill=document.getElementById("missedArmBackfill");if(backfill)backfill.classList.add("hidden");
 }
 const message=document.getElementById("v25DeloadAlert");
 if(message){const data=savedJson(V25_RESULTS,{});message.textContent=data.deload?"Siūloma lengvesnė savaitė: serijas mažink 40–50 %, svorį išlaikyk.":"";
   message.classList.toggle("hidden",!data.deload);}
};
const gymBase=adaptGetDisplayDay;
adaptGetDisplayDay=function(){
 const day=gymBase();
 if(!gymRun)return day;
 const entry=adaptGymEntry(localDateKey());
 return entry?.template?.gymPlan ? {...day,steps:entry.template.gymPlan.steps,totalSec:entry.template.gymPlan.totalSec,
 focus:entry.template.gymPlan.title}:day;
};
// Preserve existing morning log when gym is run as an independent evening session.
const saveReview=adaptSaveSessionReview;
adaptSaveSessionReview=function(){
 if(!gymRun)return saveReview();
 const log=savedJson("workoutGymSessionLogV25",{});
 const rows=(adaptPendingReview||adaptReviewRows()).map(x=>({...x}));
 log[localDateKey()]={template:adaptGymEntry(localDateKey())?.template?.key,rows,savedAt:new Date().toISOString()};
 saveJson("workoutGymSessionLogV25",log);
 commitCompletedProgressForDay();
 adaptPendingReview=null;
 exitSession();gymRun=false;adaptCurrentSessionDate=null;
 adaptMarkGymDoneToday();
 renderHome();
};
// UI for rep-by-rep manual completion, timed holds, and proper A/B supersets.
function activeStep(){return steps?.[stepIndex];}
function v25Part(step,state){
 if(step.mode!=="superset")return step;
 if(state.extra)return step.extraStandalone;
 return step.parts?.[state.part]||step.parts?.[0];
}

function v25Timeline(step){
 if(!step || !["reps","superset"].includes(step.mode))return [];
 const segments=[];
 const add=(part,kind,round,sec)=>{
   if(sec>0)segments.push({part,kind,round,weight:sec});
 };
 const count=Math.max(1,Number(step.sets)||1);
 if(step.mode==="superset"){
  for(let i=0;i<count;i++){
   add(step.parts[0],"work",i,step.parts[0].workSec||40);
   add(null,"transition",i,step.transitionSec||10);
   add(step.parts[1],"work",i,step.parts[1].workSec||40);
   if(i<count-1||step.extraStandalone)add(null,"rest",i,step.restSec||45);
  }
  if(step.extraStandalone)add(step.extraStandalone,"work",count,step.extraStandalone.workSec||48);
 }else{
  for(let i=0;i<count;i++){
   add(step,"work",i,step.workSec||45);
   if(i<count-1)add(null,"rest",i,step.restSec||60);
  }
 }
 const weight=segments.reduce((n,x)=>n+x.weight,0),slot=step.slotSec;
 let last=0;
 return segments.map((segment,i)=>{
   const end=i===segments.length-1?slot:Math.round((segments.slice(0,i+1).reduce((n,x)=>n+x.weight,0)/weight)*slot);
   const item={...segment,start:last,end};last=end;return item;
 });
}
function v25Init(){
 const step=activeStep();
 if(!step||v25StepRef===step)return;
 v25StepRef=step;v25PartRef=null;
 v25State=["reps","superset"].includes(step.mode)
  ? {timeline:v25Timeline(step),lastStage:-1}
  : null;
}
function v25SyncTimeline(){
 const step=activeStep();
 if(!step||!v25State)return;
 const prep=v32Prep(),elapsed=Math.min(step.slotSec,Math.max(0,Math.round((stepElapsed-prep)*step.slotSec/Math.max(1,step.slotSec-prep)))),timeline=v25State.timeline;
 // Completed work phases are approximate until reviewed. Never count future sets.
 timeline.forEach(item=>{
   if(item.kind!=="work"||elapsed<item.end)return;
   const key=String(stepIndex)+":"+(item.part.id||item.part.title);
   v25Done[key]=Math.max(v25Done[key]||0,item.round+1);
 });
 const index=Math.max(0,timeline.findIndex(item=>elapsed<item.end));
 const active=timeline[index===-1?timeline.length-1:index];
 if(!active)return;
 if(v25State.lastStage!==index){
   v25State.lastStage=index;
   v25PartRef=null;
 }
 v25State.phase=active.kind;
 v25State.part=active.part;
 v25State.round=active.round;
 v25State.phaseRemaining=Math.max(0,active.end-elapsed);
}

// Preparation is INCLUDED in each block's existing slot, so the session
// duration stays unchanged. Existing REST blocks already provide transition.
function v32Prep(){
 const step=activeStep();
 return step&&step.type!=="rest"&&stepIndex>0&&steps[stepIndex-1]?.type!=="rest"
   ?Math.min(10,Math.floor(step.slotSec/4)):0;
}
// Dynamic Vinyasa: connected postures are one repeated flow, no artificial
// ten-second silence between each yoga pose. The 10 s preparation applies
// only when arriving from another exercise, never between consecutive asanas.
function v32PoseSchedule(step){
 const seg=step?.segments||[],prep=v32Prep();if(!seg.length)return [];
 const usable=Math.max(seg.length,step.slotSec-prep),base=seg.reduce((n,x)=>n+(x.sec||1),0)||1;
 let cursor=prep,allocated=0;
 return seg.map((pose,i)=>{
  const length=i===seg.length-1 ? Math.max(1,usable-allocated):
    Math.max(1,Math.floor(usable*(pose.sec||1)/base));
  const result={pose,start:cursor,end:cursor+length};
  cursor+=length;allocated+=length;return result;
 });
}

function v25SetLabel(){
 const step=activeStep();if(!step)return;
 const panel=document.getElementById("v25SetPanel"),stage=document.getElementById("v25YogaStage");
 if(panel)panel.classList.toggle("hidden",!v25State||step.type==="rest");

 const prep=v32Prep(),inPrep=prep>0&&stepElapsed<prep;
 const stepTitle=document.getElementById("stepTitle");
 const mainTimer=document.getElementById("stepTimer");
 const details=document.getElementById("stepDetails");
 if(inPrep){
   stepTitle.textContent="PASIRUOŠK: "+step.title;
   mainTimer.textContent=fmt(prep-stepElapsed);
   details.textContent="Pereik į kitą poziciją. Darbo laikas prasidės pasibaigus pasiruošimui.";
 }else if(stepTitle?.textContent?.startsWith("PASIRUOŠK:")){
   stepTitle.textContent=step.title;details.textContent=step.comment||step.details||"";
 }
 if(stage){
   const parts=step.id?.startsWith("yoga-")?(step.segments||[]):[];
   stage.classList.toggle("hidden",!parts.length);
   if(parts.length){
     const schedule=v32PoseSchedule(step),t=stepElapsed;
     let item=schedule[schedule.length-1],transition=false,remaining=0;
     for(const candidate of schedule){
       if(t<candidate.end){item=candidate;break;}
     }
     transition=t<item.start;
     remaining=transition?item.start-t:Math.max(0,item.end-t);
     const phaseKey=step.id+":"+schedule.indexOf(item)+":"+(item.pose.round||1)+":"+item.pose.name+(transition?":paruošti":":dirbti");
     if(stage.dataset.activePose!==phaseKey){
       stage.dataset.activePose=phaseKey;
       stage.innerHTML='<div class="v26-phase-clock"></div>'+
        (window.v26StageMarkup?window.v26StageMarkup(item.pose):
         '<strong>'+item.pose.name+'</strong><p>'+(item.pose.cue||"")+'</p>');
       const externalPhoto=stage.querySelector(".v32-photo");
       if(externalPhoto)externalPhoto.onerror=()=>{
         const wrapper=externalPhoto.closest(".v32-photo-wrap");
         if(!wrapper)return;
         wrapper.classList.add("is-photo-missing");
         const source=wrapper.nextElementSibling?.href;
         const fallback=document.createElement("a");
         fallback.className="v32-photo-missing-link";
         fallback.href=source||"https://www.youtube.com/results?search_query="+encodeURIComponent(item.pose.name+" yoga pose tutorial");
         fallback.target="_blank";fallback.rel="noopener noreferrer";
         fallback.textContent="Photo unavailable · Open pose demonstration";
         wrapper.replaceChildren(fallback);
       };
     }
     const clock=stage.querySelector(".v26-phase-clock");
     if(clock)clock.textContent=(transition?"PEREIK Į POZĄ · ":"DABAR · ")+fmt(remaining);
     const main=stage.querySelector(".v26-pose-head");
     if(main)main.classList.toggle("is-transition",transition);
     if(!inPrep && !transition && stepTitle)stepTitle.textContent=item.pose.name;
     // Announce every new pose exactly once, including repeated rounds.
     if(!transition&&t>=item.start&&stage.dataset.lastAnnounced!==phaseKey){
       stage.dataset.lastAnnounced=phaseKey;
       window.workoutVoiceSay?.(item.pose.name,phaseKey);
     }
     if(!inPrep && details)details.textContent=item.pose.cue||step.comment||"";
   }
 }
 const warning=document.getElementById("v25ImageWarning");
 if(warning){warning.classList.toggle("hidden",!!step.segments?.length||!step.imageReview);warning.textContent=step.imageReview?"Iliustracijos patikra: "+step.imageReview:"";}
 if(!v25State||step.type==="rest")return;
 v25SyncTimeline();
 const active=v25State.part,kind=v25State.phase;
 const label=document.getElementById("v25SetLabel"),timer=document.getElementById("v25SubTimer"),
 following=document.getElementById("v25Following"),btn=document.getElementById("v25DoneSetBtn");
 if(label)label.textContent=active?(active.title+" · serija "+(v25State.round+1)):"Perėjimas / poilsis";
 if(timer)timer.textContent=(kind==="work"?"Darbas":kind==="transition"?"Pusių / pratimų keitimas":"Poilsis")+" · "+fmt(v25State.phaseRemaining);
 if(following)following.textContent="Pratimai ir serijos keičiami automatiškai. Nieko spausti nereikia.";
 if(btn)btn.classList.add("hidden");
 if(kind==="work"&&step.mode==="superset"&&active){
   if(v25PartRef!==active){v25PartRef=active;
     window.workoutVoiceSay?.(active.title,step.id+":"+v25State.round+":"+active.id+":"+stepIndex);
     renderProgression({...active,type:"work",mode:"reps",sets:active.sets||step.sets,reps:active.reps});
     renderPoseGuide({...active,type:"work"});}
   document.getElementById("stepTitle").textContent=active.title;
   document.getElementById("stepDetails").textContent=active.comment||step.comment||"";
 }else if(step.mode==="superset"){
   document.getElementById("stepTitle").textContent=kind==="rest"?"Poilsis":kind==="transition"?"Perėjimas":"Pratimas";
   document.getElementById("stepDetails").textContent=kind==="rest"?"Atsikvėpk ir pasiruošk kitam ratui.":"Pakeisk pratimą pagal supersetą.";
 }
}
function v25DoneSet(){
 // Optional manual confirmation is not required for timed progress.
 // The next stage always starts when its allocated time expires.
}
const baseRenderStep=renderStep;
renderStep=function(){baseRenderStep();v25Init();v25SetLabel();};
const baseTimer=renderTimers;
renderTimers=function(){baseTimer();v25SetLabel();};
const baseAdvance=advanceStep;
advanceStep=function(){
 // Include the final automatic work set before advancing at 00:00.
 if(v25State && activeStep() && stepElapsed>=activeStep().slotSec) v25SyncTimeline();
 v25State=null;v25StepRef=null;v25PartRef=null;baseAdvance();
};
const baseTick=tick;
tick=function(){
 if(!running)return;
 if(v25State) v25SyncTimeline();
 // Exactly three gentle countdown tones at 3, 2 and 1 seconds.
 if(stepRemaining>=1&&stepRemaining<=3&&steps[stepIndex]?.type!=="rest")beep("countdown");
 baseTick(); // ALWAYS advance at zero; never hold at 00:01.
};
const originalAutosave=adaptAutosaveSessionProgress;
adaptAutosaveSessionProgress=function(){if(gymRun)return;return originalAutosave.apply(null,arguments);};
const baseReview=adaptReviewRows;
adaptReviewRows=function(){
 const normal=baseReview(),result=[];let idx=0;
 for(const step of steps||[]){
  if(step.type==="rest")continue;
  const row=normal[idx++];if(!row)continue;
  if(step.mode!=="superset" && step.mode!=="reps"){result.push(row);continue;}
  const parts=step.mode==="superset"?(step.parts||[]):[step];
  for(const p of parts){
   const key=String((steps||[]).indexOf(step))+":"+(p.id||p.title);
   const sets=p.sets||step.sets||0;
   const count=Math.min(sets,v25Done[key]||0);
   const tags=p.tags||step.tags||[];
   result.push({...row,title:p.title,plannedSets:sets,completedSets:count,
    status:count>=sets?"full":count>0?"partial":"skipped",tags,protected:step.tier==="T1",
    makeupFor:step.makeupFor||null,makeupTag:step.makeupTag||null});
  }
 }
 return result;
};
const baseCommit=commitCompletedProgressForDay;
commitCompletedProgressForDay=function(){
 baseCommit();
 const drafts=savedJson(PROGRESS_DRAFT_KEY,{}),history=savedJson(PROGRESS_HISTORY_KEY,{});
 const prefix=localDateKey()+"::"+currentDayKey+"::";
 for(const [key,draft] of Object.entries(drafts)){
  if(!key.startsWith(prefix))continue;
  const title=key.slice(prefix.length);
  const part=(steps||[]).flatMap(s=>[s,...(s.parts||[]),...(s.extraStandalone?[s.extraStandalone]:[])]).find(p=>p.title===title);
  if(!part)continue;
  const n=part.sets||0,reps=(draft.reps||[]).map(Number);
  if(n && reps.length===n && reps.every(n=>n>0))history[exerciseKey(currentDayKey,title)]={date:localDateKey(),weight:draft.weight||"",reps,rir:draft.rir??"",pain:draft.pain??""};
 }
 saveJson(PROGRESS_HISTORY_KEY,history);
};
function v25SaveResults(){
 const drafts=savedJson(PROGRESS_DRAFT_KEY,{}),results=savedJson(V25_RESULTS,{});
 const prefix=localDateKey()+"::"+currentDayKey+"::",recent=results.entries||{};
 for(const [key,draft] of Object.entries(drafts)){
  if(!key.startsWith(prefix))continue;
  const clean=(draft.reps||[]).map(Number).filter(x=>x>0);if(!clean.length)continue;
  const title=key.slice(prefix.length);recent[title]=(recent[title]||[]).filter(x=>x.date!==localDateKey());
  recent[title].push({date:localDateKey(),weight:String(draft.weight||""),total:clean.reduce((a,b)=>a+b,0)});
  recent[title].sort((a,b)=>a.date.localeCompare(b.date));recent[title]=recent[title].slice(-4);
 }
 let deload=false;
 for(const list of Object.values(recent)){if(list.length<3)continue;
   const last=list.slice(-3);if(last.every(x=>x.weight===last[0].weight)&&last[0].total>last[1].total&&last[1].total>last[2].total)deload=true;
 }
 results.entries=recent;results.deload=deload;saveJson(V25_RESULTS,results);
}
const savedReview=adaptSaveSessionReview;
adaptSaveSessionReview=function(){v25SaveResults();savedReview();localStorage.removeItem(V25_FATIGUE);gymRun=false;v25Done={};};
const v25PreviousButton=document.getElementById("v25DoneSetBtn");
if(v25PreviousButton)v25PreviousButton.onclick=v25DoneSet;
const changeFatigue=document.getElementById("v25Fatigue");
if(changeFatigue)changeFatigue.onchange=e=>{saveJson(V25_FATIGUE,{value:e.target.value,date:localDateKey()});renderHome();};
const changeGymToggle=document.getElementById("gymMorningReduce");
if(changeGymToggle)changeGymToggle.onchange=e=>{localStorage.setItem("gymReduceMorningV25",e.target.checked?"yes":"no");renderHome();};
for(const tag of ["biceps","triceps"]){
 const button=document.getElementById(tag==="biceps"?"v25MakeupBiceps":"v25MakeupTriceps");
 if(button)button.onclick=()=>{
  const data=savedJson(V25_MAKEUP,{}),date=localDateKey(),arr=data[date]||[];
  data[date]=arr.includes(tag)?arr.filter(x=>x!==tag):[...arr,tag];
  saveJson(V25_MAKEUP,data);renderHome();
 };
}
const gymBtn=document.getElementById("startGymBtn");
if(gymBtn)gymBtn.onclick=()=>{if(!adaptGymEntry(localDateKey()))return;gymRun=true;v25Done={};startSession();};

// Explicit arm-set logging: records only user-confirmed work, never guesses.
const V26_ARM_LOG="workoutManualArmSetsV26";
function v26ArmWeekSummary(){
  const data=savedJson(V26_ARM_LOG,{}),sessions=savedJson(ADAPT_SESSION_LOG_KEY,{});
  const end=localDateKey();let arms={biceps:0,triceps:0};
  for(let n=0;n<7;n++){
    const date=adaptDateKeyForOffset(-n);
    for(const tag of ["biceps","triceps"])arms[tag]+=Math.max(0,Number(data[date]?.[tag]||0));
    const log=sessions[date];
    for(const step of log?.steps||[]){
      if(step.status==="skipped")continue;
      for(const tag of ["biceps","triceps"]){
        if((step.tags||[]).includes(tag))
          arms[tag]+=Math.max(0,Number(step.completedSets||0));
      }
    }
  }
  return arms;
}
function v26RenderArmSummary(){
  const el=document.getElementById("v26ArmSummary");
  if(!el)return;
  const n=v26ArmWeekSummary();
  el.textContent="Patvirtinta per 7 d.: bicepsai "+n.biceps+" ser., tricepsai "+n.triceps+" ser. Neužregistruotos treniruotės nėra laikomos praleistomis.";
  // The legacy 14-day coverage heuristic is not an authoritative arm-volume deficit.
  const rows=document.querySelectorAll("#weeklyBalanceList .balance-row");
  for(const [index,tag] of [[1,"biceps"],[2,"triceps"]]){
    const row=rows[index];if(!row)continue;
    const count=row.querySelector(".balance-count"),status=row.querySelector(".balance-state");
    if(count)count.textContent=n[tag]+" patvirtintos ser. / 7 d.";
    if(status){status.textContent="Pagal įrašus";status.className="balance-state ok";}
  }
}
const v26PrevRenderHome=renderHome;
renderHome=function(){v26PrevRenderHome();v26RenderArmSummary();};
const armSubmit=document.getElementById("v26ArmSave");
if(armSubmit)armSubmit.onclick=()=>{
 const date=document.getElementById("v26ArmDate")?.value||localDateKey();
 const b=Number(document.getElementById("v26ArmBiceps")?.value||0),t=Number(document.getElementById("v26ArmTriceps")?.value||0);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>localDateKey()||date<adaptDateKeyForOffset(-13)||b<0||t<0||b>30||t>30){alert("Patikrink datą ir serijų skaičių.");return;}
 const data=savedJson(V26_ARM_LOG,{});
 // Each submission replaces (not adds to) that day's manually logged arm sets.
 data[date]={biceps:b,triceps:t};
 saveJson(V26_ARM_LOG,data);renderHome();
};
const armDate=document.getElementById("v26ArmDate");if(armDate)armDate.value=localDateKey();

const oldStart=startSession;
startSession=async function(){v25StepRef=null;v25PartRef=null;v25State=null;v25Done={};v25MorningDay=localDateKey();const stage=document.getElementById("v25YogaStage");if(stage){stage.dataset.activePose="";stage.dataset.lastAnnounced="";}await oldStart();if(!gymRun)beep("start");};
const begin=document.getElementById("startBtn");if(begin)begin.onclick=()=>{gymRun=false;startSession();};
const oldSave=adaptSaveSessionReview;
// Return the existing session review to its save button, now wrapped above.
const saveBtn=document.getElementById("doneBtn");if(saveBtn)saveBtn.onclick=()=>adaptSaveSessionReview();
const yogaStage=document.getElementById("v25YogaStage");
const phaseCard=document.getElementById("phaseCard");
const timerNode=document.getElementById("stepTimer"),poseGuide=document.getElementById("poseGuide");
// For ALL exercises keep the timer above the photo. The active yoga stage
// goes below the timer; the legacy poseGuide stays hidden for yoga.
if(phaseCard&&timerNode&&poseGuide&&timerNode.parentElement===phaseCard)phaseCard.insertBefore(timerNode,poseGuide);
if(yogaStage&&phaseCard&&poseGuide)phaseCard.insertBefore(yogaStage,poseGuide);
if(PROGRAM)renderHome();
})();
