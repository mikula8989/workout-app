"use strict";
(function(){
const REPO="mikula8989/workout-app",PATH="data/gym-history.json",API="https://api.github.com/repos/"+REPO+"/contents/"+PATH;
let token="",sha=null,connected=false,busy=false,pending=false,timer=null;
const el=id=>document.getElementById(id);
function read(){
 let journal={records:{},baseline:{}},calendar={};
 try{journal=JSON.parse(localStorage.getItem("gymJournalV27"))||journal;}catch(e){}
 try{calendar=JSON.parse(localStorage.getItem("workoutGymLogV1"))||calendar;}catch(e){}
 return {schema:1,journal,calendar};
}
function writeCalendar(remote){
 let local={};try{local=JSON.parse(localStorage.getItem("workoutGymLogV1"))||{};}catch(e){}
 for(const [date,value] of Object.entries(remote||{})){
  if(!local[date]||String(value.loggedAt||"")>String(local[date].loggedAt||""))local[date]=value;
 }
 localStorage.setItem("workoutGymLogV1",JSON.stringify(local));
}
const encoder=new TextEncoder(),decoder=new TextDecoder();
function encode(text){
 const bytes=encoder.encode(text);let binary="";
 for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.slice(i,i+8192));
 return btoa(binary);
}
function decode(text){const bytes=Uint8Array.from(atob(text.replace(/\s/g,"")),x=>x.charCodeAt(0));return decoder.decode(bytes);}
async function api(method,body){
 if(!token)throw new Error("GitHub dar neprijungtas");
 const response=await fetch(API+(method==="GET"?"?ref=main":""),{
  method,cache:"no-store",
  headers:{"Accept":"application/vnd.github+json","Authorization":"Bearer "+token,
   "X-GitHub-Api-Version":"2022-11-28",
   ...(method==="PUT"?{"Content-Type":"application/json"}:{})},
  ...(body?{body:JSON.stringify(body)}:{})
 });
 if(response.status===404&&method==="GET")return {sha:null,data:{schema:1,journal:{records:{}},calendar:{}}};
 const json=await response.json().catch(()=>({}));
 if(!response.ok){const err=new Error("GitHub "+response.status+": "+(json.message||response.statusText));err.status=response.status;throw err;}
 return method==="GET"?{sha:json.sha,data:JSON.parse(decode(json.content))}:{sha:json.content?.sha};
}
function status(text,state){
 for(const id of ["gymCloudSyncStatus","gymGitHubCloudStatus"]){
  const node=el(id);if(node){node.textContent=text;node.dataset.state=state||"";}
 }
}
function mergeCloud(cloud){
 if(cloud?.journal)window.WorkoutGymJournal?.mergeFromCloud(cloud.journal);
 if(cloud?.calendar)writeCalendar(cloud.calendar);
}
function snapshot(){
 const state=read();return {schema:1,updatedAt:new Date().toISOString(),
  description:"Gym workouts: exercises, weights, reps, sets, date and completion status",
  journal:state.journal,calendar:state.calendar};
}
async function connect(){
 const input=el("gymCloudToken"),value=input?.value?.trim();
 if(!value){status("Įvesk GitHub prieigos raktą.","error");return;}
 token=value;input.value="";status("Tikrinama GitHub prieiga…","loading");
 try{
  const remote=await api("GET");sha=remote.sha;mergeCloud(remote.data);connected=true;
  el("gymCloudConnect").disabled=true;
  el("gymCloudConnect").textContent="Prijungta";
  el("gymCloudSave").classList.remove("hidden");
  el("gymCloudDisconnect").classList.remove("hidden");
  pending=true;await sync();
  if(typeof renderHome==="function")renderHome();
 }catch(e){connected=false;token="";status("Nepavyko prisijungti: "+e.message,"error");}
}
async function sync(){
 if(!connected||!token){pending=true;status("Telefono įrašai dar nėra GitHub. Prijunk paskyrą.","warning");return;}
 if(busy){pending=true;return;}
 busy=true;pending=false;status("Sinchronizuojama su GitHub…","loading");
 try{
  for(let attempt=0;attempt<3;attempt++){
   const body={message:"Update gym history "+new Date().toISOString().slice(0,10),
    content:encode(JSON.stringify(snapshot(),null,2)+"\n"),branch:"main",
    ...(sha?{sha}:{})};
   try{
    const result=await api("PUT",body);sha=result.sha||sha;
    status("✓ Išsaugota GitHub · "+new Date().toLocaleTimeString("lt-LT",{hour:"2-digit",minute:"2-digit"}),"ok");
    break;
   }catch(e){
    if((e.status===409||e.status===422)&&attempt<2){
     const remote=await api("GET");sha=remote.sha;mergeCloud(remote.data);continue;
    }
    throw e;
   }
  }
 }catch(e){pending=true;status("Nepavyko išsaugoti GitHub: "+e.message,"error");}
 finally{busy=false;if(pending&&connected){clearTimeout(timer);timer=setTimeout(sync,5000);}}
}
function changed(){
 pending=true;status(connected?"Keitimai laukiami sinchronizavimo…":
  "Įrašyta telefone, bet ne GitHub. Prijunk GitHub.","warning");
 if(connected){clearTimeout(timer);timer=setTimeout(sync,1400);}
}
function disconnect(){
 token="";connected=false;sha=null;
 el("gymCloudConnect").disabled=false;el("gymCloudConnect").textContent="Prijungti GitHub";
 el("gymCloudSave").classList.add("hidden");el("gymCloudDisconnect").classList.add("hidden");
 status("GitHub atjungtas. Raktas nebuvo išsaugotas.","warning");
}
async function publicPull(){
 try{
  const response=await fetch(API+"?ref=main",{cache:"no-store",
   headers:{"Accept":"application/vnd.github+json"}});
  if(!response.ok)return;
  const remote=await response.json();
  if(remote.content){const data=JSON.parse(decode(remote.content));mergeCloud(data);
   if(!connected)status("GitHub istorija atkurta (skaitymo režimu). Įrašymui prijunk GitHub.","warning");
  }
 }catch(e){if(!connected)status("Nepavyko nuskaityti GitHub istorijos. Telefono kopija nepakeista.","warning");}
}
function initialize(){
 const mount=el("compactExtras")?.querySelector(".compact-disclosure-content")||el("homeView");
 const section=document.createElement("section");section.className="card gym-cloud-panel";section.id="gymCloudPanel";
 section.innerHTML='<h3>GitHub treniruočių istorija</h3>'+
 '<p class="tiny muted">Svoriai, serijos ir pakartojimai rašomi į <code>'+REPO+'/'+PATH+
 '</code>. <strong>Ši repozitorija vieša, todėl šiuos įrašus galės matyti kiti.</strong> Jei reikia privatumo, naudok privačią repozitoriją.</p>'+
 '<label for="gymCloudToken">GitHub fine-grained token (tik šiai repozitorijai, Contents: Read and write)</label>'+
 '<input id="gymCloudToken" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…" />'+
 '<div class="gj-buttons"><button id="gymCloudConnect" class="ghost" type="button">Prijungti GitHub</button>'+
 '<button id="gymCloudSave" class="ghost hidden" type="button">Sinchronizuoti dabar</button>'+
 '<button id="gymCloudDisconnect" class="ghost hidden" type="button">Atjungti</button></div>'+
 '<p id="gymCloudSyncStatus" role="status" class="tiny muted">Neprijungta. Telefono duomenys dar nėra automatiškai saugomi GitHub.</p>'+
 '<p class="tiny muted">Prieigos raktas tik operatyviojoje atmintyje. Perkrovus puslapį reikės prijungti iš naujo.</p>';
 mount.append(section);
 el("gymCloudConnect").onclick=connect;el("gymCloudSave").onclick=sync;el("gymCloudDisconnect").onclick=disconnect;
}
window.addEventListener("gymJournalChanged",changed);
window.addEventListener("gymAttendanceChanged",changed);
window.addEventListener("online",()=>{if(pending&&connected)sync();});
window.GymCloud={saveNow:sync,connected:()=>connected,pending:()=>pending};
initialize();
publicPull();
})();
