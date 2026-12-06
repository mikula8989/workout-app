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
  // 2. Gym: the existing Gym A/B journal buttons remain primary and untimed.
  const gym=el("section","card compact-gym");gym.id="compactGym";
  const launcher=get("gymJournalLaunch");
  move(gym,launcher);
  const gymDetails=disclosure("Sporto salės grafikas ir planas","Keisti dieną / peržiūrėti");
  gymDetails.details.id="compactGymDetails";
  gym.append(gymDetails.details);
  moveCard(gymDetails.content,"gymFlexCard");
  moveCard(gymDetails.content,"gymPlanCard");
  moveCard(gymDetails.content,"v25GymAdaptCard");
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
    const status=get("gymFlexDetails")?.textContent?.trim();
    gymDetails.meta.textContent=status&&status.length<65?status:"Keisti dieną / peržiūrėti";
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
