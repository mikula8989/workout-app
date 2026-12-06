"use strict";
/* v28: compact, action-first homepage. Reuses all original live elements and IDs,
   moving rather than duplicating controls; all existing listeners and logs remain. */
(function(){
  const home=document.getElementById("homeView");
  if(!home||document.getElementById("compactHomeV28"))return;
  const get=id=>document.getElementById(id);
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
  // 2. Gym history is shown first. Do not invite another gym session straight
  // after a completed workout; keep manual access in the expanded details.
  const gym=el("section","card compact-gym");gym.id="compactGym";
  const gymStatus=el("div","compact-gym-status");
  gymStatus.id="compactGymStatus";
  const gymStatusTitle=el("div","compact-gym-status-title");
  const gymStatusLine=el("div","compact-gym-status-line");
  const gymStatusNext=el("div","compact-gym-status-next");
  const gymStatusCheck=el("span","compact-gym-check","✓");
  gymStatusTitle.textContent="SPORTO SALĖ";
  gymStatus.append(gymStatusTitle,gymStatusLine,gymStatusNext);
  gym.prepend(gymStatus);
  const launcher=get("gymJournalLaunch");
  const gymLaunchArea=el("div","compact-gym-launch-area");
  gymLaunchArea.id="compactGymLaunchArea";
  move(gymLaunchArea,launcher);
  gym.append(gymLaunchArea);
  const gymDetails=disclosure("Sporto salės grafikas ir planas","Keisti dieną / peržiūrėti");
  gymDetails.details.id="compactGymDetails";
  gym.append(gymDetails.details);
  moveCard(gymDetails.content,"gymFlexCard");
  moveCard(gymDetails.content,"gymPlanCard");
  moveCard(gymDetails.content,"v25GymAdaptCard");
  // An additional launcher in details provides intentional manual access on
  // recovery days; both actions use the same Gym A/B journal, with no timer.
  const manualAccess=el("div","compact-gym-manual-access");
  const manualCaption=el("p","tiny muted","Treniruotę gali atidaryti ir išimties tvarka. Patikrink, ar jau atsistatei.");
  const accessButtons=el("div","gj-buttons");
  for(const type of ["A","B"]){
    const button=el("button","ghost","Atidaryti Gym "+type);
    button.type="button";
    button.addEventListener("click",()=>{
      const original=get(type==="A"?"gjOpenA":"gjOpenB");
      original?.click();
    });
    accessButtons.append(button);
  }
  manualAccess.append(manualCaption,accessButtons);
  gymDetails.content.appendChild(manualAccess);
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
  host.append(morning,gym,balance.details,extra.details);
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
    const today=typeof localDateKey==="function"?localDateKey():"";
    const daysSince=recent&&today?Math.round(
      (new Date(today+"T12:00:00")-new Date(recent.date+"T12:00:00"))/86400000):null;
    const recovery=recent && daysSince>=0 && daysSince<3;
    const tomorrowType=recent?.type==="A"?"B":"A";
    gymStatusCheck.classList.toggle("hidden",!recent);
    const formatDate=date=>{
      const d=new Date(date+"T12:00:00");
      return Number.isNaN(d.getTime())?date:
        new Intl.DateTimeFormat("lt-LT",{month:"short",day:"numeric"}).format(d);
    };
    gymStatusLine.replaceChildren();
    if(recent){
      gymStatusLine.append(gymStatusCheck,document.createTextNode(
        (daysSince===0?"Šiandien":daysSince===1?"Vakar":formatDate(recent.date))+
        " atlikta Gym "+recent.type));
      gymStatusNext.textContent=recovery
        ? "Atsistatymas · kita treniruotė Gym "+tomorrowType+
          " ne anksčiau kaip "+formatDate(new Date(new Date(recent.date+"T12:00:00").getTime()+3*86400000).toISOString().slice(0,10))
        : "Kita rekomenduojama treniruotė: Gym "+tomorrowType;
    }else{
      gymStatusLine.textContent="Dar nėra užregistruotos sporto salės treniruotės";
      gymStatusNext.textContent="Gali pasirinkti Gym A arba Gym B";
    }
    gymLaunchArea.classList.toggle("hidden",!!recovery);
    manualAccess.classList.toggle("hidden",!recovery);
    gymDetails.meta.textContent=recovery?"Istorija ir koregavimas":"Grafikas · istorija";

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
