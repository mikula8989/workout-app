"use strict";
/* v28: compact, action-first homepage. Reuses all original live elements and IDs,
   moving rather than duplicating controls; all existing listeners and logs remain. */
(function(){
  const home=document.getElementById("homeView");
  if(!home||document.getElementById("compactHomeV28"))return;
  const get=id=>document.getElementById(id);
  const escapeHTML=value=>String(value??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
  const el=(tag,cls,text)=>{
    const node=document.createElement(tag);if(cls)node.className=cls;
    if(text!==undefined)node.textContent=text;return node;
  };
  const host=el("div","compact-home-v28");host.id="compactHomeV28";
  const move=(target,node)=>{if(node)target.appendChild(node)};
  const moveCard=(target,id)=>move(target,get(id));
  function disclosure(title,summary){
    const details=el("details","compact-disclosure");
    const head=el("summary","compact-disclosure-heading");
    const titleSpan=el("strong","",title);
    const sub=el("span","compact-disclosure-meta",summary);
    const arrow=el("span","compact-chevron","⌄");arrow.setAttribute("aria-hidden","true");
    head.append(titleSpan,sub,arrow);
    details.appendChild(head);
    const content=el("div","compact-disclosure-content");details.append(content);
    return {details,content,meta:sub};
  }
  // 1. Morning: one clear CTA, with optional day/equipment/exercise details.
  const morning=el("section","card compact-morning");
  morning.id="compactMorning";
  const mHeading=el("div","compact-card-heading");
  mHeading.append(el("span","compact-card-eyebrow","RYTINĖ TRENIRUOTĖ"),el("span","compact-mode","Su laikmačiu"));
  morning.appendChild(mHeading);
  const oldHero=home.querySelector(".hero-card");
  if(oldHero){
    const time=oldHero.querySelector(".big-time");
    if(time){time.id="compactMorningTime";morning.appendChild(time);}
  }
  const now=el("p","compact-focus");
  now.id="compactMorningFocus";morning.appendChild(now);
  // IMPORTANT: adaptive.js continues updating #laterText on every render.
  // Move it out of the legacy hero BEFORE deleting that hero.
  const later=get("laterText");
  if(later){later.classList.add("compact-later");morning.appendChild(later);}
  const start=get("startBtn");
  if(start){start.classList.add("compact-main-start");morning.appendChild(start);}
  const morningDetail=disclosure("Šios dienos pratimai","Peržiūrėti");
  morningDetail.details.id="compactMorningDetails";
  morning.appendChild(morningDetail.details);
  const equipment=get("equipmentList")?.closest("section.card");
  const sequence=get("previewList")?.closest("section.card");
  move(morningDetail.content,equipment);move(morningDetail.content,sequence);
  const adaptive=get("adaptiveCard");
  move(morningDetail.content,adaptive);
  // 2. Gym A/B are always available. Recovery is advisory only.
  // Never gate manual gym training behind attendance, date or collapsed details.
  const gym=el("details","card compact-gym");gym.id="compactGym";
  const gymSummary=el("summary","compact-gym-summary");
  const gymSummaryLeft=el("span","compact-gym-summary-label","SPORTO SALĖ");
  const gymSummaryState=el("strong","compact-gym-summary-state","Sporto salės istorija");
  gymSummary.append(gymSummaryLeft,gymSummaryState,el("span","compact-chevron","⌄"));
  gym.appendChild(gymSummary);
  const gymStatus=el("div","compact-gym-status");
  gymStatus.id="compactGymStatus";
  const gymStatusTitle=el("div","compact-gym-status-title");
  const gymStatusLine=el("div","compact-gym-status-line");
  const gymStatusNext=el("div","compact-gym-status-next");
  gymStatusTitle.textContent="SPORTO SALĖ";
  const yesterdayToggle=el("label","compact-gym-yesterday");
  yesterdayToggle.id="gymYesterdayLabel";
  const yesterdayCheck=el("input");yesterdayCheck.type="checkbox";yesterdayCheck.id="gymYesterdayDone";
  yesterdayToggle.append(yesterdayCheck,el("span","","Vakar buvau sporto salėje"));
  const yesterdayTable=el("details","compact-gym-yesterday-table");yesterdayTable.id="gymYesterdayTable";
  const yesterdayHead=el("summary","compact-gym-table-header");
  yesterdayHead.append(el("strong","","Vakar atlikti pratimai – įvesti duomenis"),el("span","compact-chevron","⌄"));
  const yesterdayBody=el("div","compact-gym-table-body");
  yesterdayBody.id="gymYesterdayBody";
  yesterdayTable.append(yesterdayHead,yesterdayBody);
  const yesterdayHint=el("p","tiny muted","Svoris ir pakartojimai įrašomi čia pat. Tuščias laukas su „0“ reiškia, kad duomenų dar neįvedei.");
  const cloudStatus=el("span","tiny muted");cloudStatus.id="gymGitHubCloudStatus";
  gymStatus.append(gymStatusTitle,yesterdayToggle,gymStatusLine,gymStatusNext,yesterdayTable,yesterdayHint,cloudStatus);
  gym.append(gymStatus);
  const launcher=get("gymJournalLaunch");
  const gymLaunchArea=el("section","card compact-gym-launch-area");
  gymLaunchArea.id="compactGymLaunchArea";
  move(gymLaunchArea,launcher);
  // Keep the live A/B launch buttons OUTSIDE the collapsed gym history panel.
  // Reusing the original nodes preserves their click handlers and session state.
  const gymDetails=disclosure("Sporto salės grafikas ir planas","Keisti dieną / peržiūrėti");
  gymDetails.details.id="compactGymDetails";
  gym.append(gymDetails.details);
  moveCard(gymDetails.content,"gymFlexCard");
  moveCard(gymDetails.content,"gymPlanCard");
  moveCard(gymDetails.content,"v25GymAdaptCard");
  // Legacy schedule controls are kept mounted but not displayed during
  // next-day recovery. This avoids distracting CTA buttons.
  const legacyGymControls=el("div","compact-gym-legacy-hidden");
  legacyGymControls.hidden=true;
  move(legacyGymControls,get("gymFlexCard"));
  move(legacyGymControls,get("gymPlanCard"));
  move(legacyGymControls,get("v25GymAdaptCard"));
  gymDetails.content.appendChild(legacyGymControls);
  // 3. Balance: keep it closed by default, but allow full review on demand.
  const balance=disclosure("Savaitės balansas","Išskleisti");
  balance.details.id="compactBalance";
  balance.details.classList.add("compact-secondary");
  moveCard(balance.content,"weeklyBalanceCard");
  const armSummary=get("v26ArmSummary");
  const compactBalanceMeta=balance.meta;
  // 4. Everything non-essential is in one optional section.
  const extra=disclosure("Papildomi nustatymai","Savijauta · apskaita");
  extra.details.id="compactExtras";
  extra.details.classList.add("compact-secondary");
  moveCard(extra.content,"v25RecoveryCard");
  moveCard(extra.content,"v25MakeupCard");
  moveCard(extra.content,"v26ArmLogCard");
  moveCard(extra.content,"missedArmBackfill");
  const tinyNote=home.querySelector("#startBtn + p.tiny");
  move(extra.content,tinyNote);
  // The legacy static hero is removed after moving its live time element.
  if(oldHero)oldHero.remove();
  // Put the compact surface directly below the day switcher.
  const tabs=get("dayTabs");
  if(tabs&&tabs.parentNode===home)tabs.after(host);
  else home.append(host);
  host.append(morning,gymLaunchArea,gym,balance.details,extra.details);
  function refresh(){
    const day=typeof adaptGetDisplayDay==="function"?adaptGetDisplayDay():window.PROGRAM?.days?.[window.currentDayKey];
    const duration=day?.totalSec ?? day?.steps?.reduce((a,s)=>a+(Number(s.slotSec)||0),0);
    const time=get("compactMorningTime");
    if(time && Number.isFinite(duration)&&typeof fmt==="function")time.textContent=fmt(duration);
    now.textContent=get("focusText")?.textContent||"";
    const count=get("exerciseCount")?.textContent;
    morningDetail.meta.textContent=count?count+" · išskleisti":"Peržiūrėti";
    const allLogs=(typeof readJson==="function"&&typeof ADAPT_GYM_LOG_KEY!=="undefined")
      ?readJson(ADAPT_GYM_LOG_KEY,{}):{};
    let journal={};
    try{journal=JSON.parse(localStorage.getItem("gymJournalV27"))?.records||{};}catch(_){}
    // Known, user-reported Gym A from 2026-12-05. Initialize only when no
    // authoritative log for that date exists, without modifying saved weights.
    const knownDay="2026-12-05";
    const seededFlag="gymKnown20261205SeedV29";
    if(typeof localDateKey==="function" && localDateKey()>=knownDay
        && localStorage.getItem(seededFlag)!=="yes"
        && !allLogs[knownDay] && !journal[knownDay]?.A?.completed && !journal[knownDay]?.B?.completed){
      const recorded={...allLogs};
      recorded[knownDay]={
        dayKey:"saturday",templateKey:"A",status:"done",
        label:"Gym A – keturgalviai ir prisitraukimai",
        coverage:(typeof ADAPT_GYM_TEMPLATES!=="undefined"
          ?{...ADAPT_GYM_TEMPLATES.A.coverage}:{}),
        loggedAt:"2026-12-05T20:32:00+02:00",source:"user-reported-gym-a"
      };
      if(typeof writeJson==="function")writeJson(ADAPT_GYM_LOG_KEY,recorded);
      allLogs[knownDay]=recorded[knownDay];
    }
    if(typeof localDateKey==="function" && localDateKey()>=knownDay && localStorage.getItem(seededFlag)!=="yes")localStorage.setItem(seededFlag,"yes");
    const completed=new Map();
    for(const [date,log] of Object.entries(allLogs)){
      if(log?.status!=="done")continue;
      completed.set(date,{date,type:log.templateKey==="B"?"B":"A"});
    }
    for(const [date,byType] of Object.entries(journal)){
      for(const type of ["A","B"]){
        if(byType?.[type]?.completed)completed.set(date,{date,type});
      }
    }
    const recent=[...completed.values()].sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
    const yesterday=typeof adaptDateKeyForOffset==="function"?adaptDateKeyForOffset(-1):"";
    const yesterdayGym=completed.get(yesterday)||null;
    const gymAPI=window.WorkoutGymJournal;
    if(yesterdayGym && gymAPI && !gymAPI.hasSession(yesterday,yesterdayGym.type))
      gymAPI.ensureReportedDay(yesterday,yesterdayGym.type);
    yesterdayCheck.checked=!!yesterdayGym;
    yesterdayCheck.dataset.lastType=yesterdayGym?.type||recent?.type||"A";
    yesterdayCheck.onchange=()=>{
      const type=yesterdayCheck.dataset.lastType||"A";
      const logs=readJson(ADAPT_GYM_LOG_KEY,{});
      if(yesterdayCheck.checked){
        logs[yesterday]={...(logs[yesterday]||{}),status:"done",templateKey:type,
          dayKey:adaptDayKeyForDateKey(yesterday),label:adaptGymTemplate(type).label,
          coverage:{...adaptGymTemplate(type).coverage},loggedAt:new Date().toISOString()};
      }else logs[yesterday]={...(logs[yesterday]||{}),status:"cancelled",templateKey:type,loggedAt:new Date().toISOString()};
      writeJson(ADAPT_GYM_LOG_KEY,logs);
      gymAPI?.setCompleted?.(yesterday,type,yesterdayCheck.checked);
      window.dispatchEvent(new CustomEvent("gymAttendanceChanged"));
      renderHome();
    };
    const today=typeof localDateKey==="function"?localDateKey():"";
    const daysSince=recent&&today?Math.round(
      (new Date(today+"T12:00:00")-new Date(recent.date+"T12:00:00"))/86400000):null;
    const tomorrowType=recent?.type==="A"?"B":"A";

    const formatDate=date=>{
      const d=new Date(date+"T12:00:00");
      return Number.isNaN(d.getTime())?date:
        new Intl.DateTimeFormat("lt-LT",{month:"short",day:"numeric"}).format(d);
    };
    gymStatusLine.replaceChildren();
    yesterdayToggle.classList.remove("hidden");
    const hasGymYesterday=!!yesterdayGym;
    gymStatusLine.textContent=hasGymYesterday
      ? "Vakar atlikta Gym "+yesterdayGym.type
      : recent ? "Paskutinį kartą: Gym "+recent.type+" · "+formatDate(recent.date)
        : "Neužregistruota sporto salės treniruotė";
    const recovery=recent && daysSince>=0 && daysSince<3;
    gymStatusNext.textContent=hasGymYesterday
      ? "Atsistatymas · kita treniruotė Gym "+(yesterdayGym.type==="A"?"B":"A")+
        " ne anksčiau kaip "+formatDate(new Date(new Date(yesterday+"T12:00:00").getTime()+3*86400000).toISOString().slice(0,10))
      : recovery ? "Atsistatymas po paskutinės treniruotės" :
        "Kita rekomenduojama treniruotė: Gym "+tomorrowType;
    // Do not block gym training even if yesterday was Gym A/B.
    gymLaunchArea.classList.remove("hidden");
    gymDetails.details.classList.add("hidden");
    yesterdayTable.classList.toggle("hidden",!hasGymYesterday);
    gymSummaryState.textContent=hasGymYesterday?"✓ Vakar Gym "+yesterdayGym.type:
      recovery?"Atsistatymas · galima rinktis":recent?"Paskutinė: Gym "+recent.type:"Istorija";
    yesterdayHint.classList.toggle("hidden",!hasGymYesterday);
    cloudStatus.classList.toggle("hidden",!hasGymYesterday);
    if(hasGymYesterday){
      const recorded=gymAPI?.getSession(yesterday,yesterdayGym.type);
      const flatten=[];
      const gymPlan=typeof adaptGymTemplate==="function"?adaptGymTemplate(yesterdayGym.type).gymPlan:null;
      const canonical=id=>({"split-gym":"split","leg-a":"leg","leg-b":"leg","row":"row","trx":"trx","back":"back","pull-a":"pullA","pull-b":"pullB","ham-curl":"ham"}[id]||id);
      for(const step of gymPlan?.steps||[]){
        if(step.id==="transition")continue;
        for(const p of step.parts?.length?step.parts:[step]){
          const id=canonical(p.id),alias=recorded?.variants?.[id]||id;
          const weightId=alias==="row1"?"row1":id;
          const result=recorded?.items?.[weightId];
          const reference={split:"12",leg:"30",row1:"16"};
          const kg=result?.sets?.[0]?.kg||(yesterday==="2026-12-05"?reference[weightId]:"")||"";
          const sets=result?.sets?.length||Number(p.sets||step.sets||0);
          const count=(result?.sets||[]).map(x=>x.reps||((x.left||x.right)?(x.left||"–")+"/"+(x.right||"–"):"")).filter(Boolean).join(" / ");
          flatten.push({id,weightId,title:alias==="row1"?"One-Arm Bench-Supported Row":p.title,
            weight:kg,sets,reps:count||"—"});
        }
      }
      const esc=escapeHTML;
      yesterdayBody.innerHTML=flatten.map(ex=>{
        const stored=recorded?.items?.[ex.weightId]||{};
        const special=ex.id==="split"||ex.id==="row1";
        const defaultSets=Math.max(1,ex.sets||1);
        const rowCount=Math.min(8,Math.max(defaultSets,stored.sets?.length||0));
        let html='<div class="compact-gym-exercise"><strong>'+esc(ex.title)+'</strong>';
        if(ex.id==="warm"||ex.id==="bike"||ex.id==="stairs"){
          html+='<div class="tiny muted">Atlikta · trukmės ir laikmačio čia nereikia</div>';
        }else{
          html+='<div class="compact-gym-input-head"><span>Serija</span><span>kg</span><span>'+
            (special?"Kairė":"Kartai")+'</span><span>'+(special?"Dešinė":"RIR")+'</span></div>';
          for(let index=0;index<rowCount;index++){
            const item=stored.sets?.[index]||{};
            const weight=item.kg??(yesterday==="2026-12-05"?ex.weight:"");
            const input=(key,val)=>'<input type="number" inputmode="decimal" min="0" '+
              'step="'+(key==="kg"?"0.5":"1")+'" placeholder="0" value="'+esc(val??"")+
              '" aria-label="'+esc(ex.title)+" – serija "+(index+1)+" "+key+
              '" data-gym-id="'+esc(ex.weightId)+'" data-gym-set="'+index+'" data-gym-field="'+key+'"/>';
            html+='<div class="compact-gym-input-row"><span>'+(index+1)+'</span>'+
              input("kg",weight)+input(special?"left":"reps",special?item.left:item.reps)+
              input(special?"right":"rir",special?item.right:item.rir)+'</div>';
          }
        }
        html+='</div>';return html;
      }).join("");
      yesterdayBody.onchange=event=>{
        const field=event.target.closest("input[data-gym-id]");if(!field)return;
        const id=field.dataset.gymId,index=Number(field.dataset.gymSet),key=field.dataset.gymField;
        gymAPI?.patchSet(yesterday,yesterdayGym.type,id,index,key,field.value);
      };
    }else yesterdayBody.replaceChildren();
        const balanceText=armSummary?.textContent?.trim();
    compactBalanceMeta.textContent=balanceText
      ? balanceText.replace(/^Patvirtinta per 7 d\.:?\s*/,"").split(". Neužregistruotos")[0].slice(0,66)
      : "Išskleisti";
  }
  // Renders across app.js/adaptive.js/v25/gym-journal are already wrapped.
  // Never clone or recreate interactive elements, only update compact summaries.
  const previousRender=renderHome;
  renderHome=function(){previousRender();refresh();};
  refresh();
})();
