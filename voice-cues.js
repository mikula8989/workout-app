"use strict";
/* v33 English exercise + yoga-pose announcements in timed morning workouts.
   Nothing is spoken in the untimed Gym journal. */
(function(){
let lastSpoken="",unlocked=false;
const supported=()=>"speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const shouldSpeak=()=>typeof soundEnabled!=="undefined"&&soundEnabled&&
  typeof running!=="undefined"&&running&&
  !!document.getElementById("sessionView")&&!document.getElementById("sessionView").classList.contains("hidden");
function chooseVoice(){
 const voices=window.speechSynthesis?.getVoices?.()||[];
 return voices.find(v=>v.lang.toLowerCase().startsWith("en-us"))||
  voices.find(v=>v.lang.toLowerCase().startsWith("en"))||null;
}
function say(label,uniqueKey){
 if(!supported()||!shouldSpeak()||!label)return;
 const key=uniqueKey||String(label);
 if(key===lastSpoken)return;
 lastSpoken=key;
 try{
  const synth=window.speechSynthesis;
  synth.cancel();
  const msg=new SpeechSynthesisUtterance(String(label).replace(/\bDB\b/g,"dumbbell").replace(/\bTRX\b/g,"T R X"));
  msg.lang="en-US";msg.rate=1.07;msg.pitch=1;msg.volume=1;
  const voice=chooseVoice();if(voice)msg.voice=voice;
  synth.speak(msg);
 }catch(e){console.warn("Voice cue unavailable",e);}
}
window.workoutVoiceSay=(label,key)=>say(label,key);
const oldRender=renderStep;
renderStep=function(){
 oldRender();
 const step=steps?.[stepIndex];
 if(!step||step.type==="rest"){window.speechSynthesis?.cancel?.();return;}
 if(step.id?.startsWith("yoga-")||step.mode==="superset")return;
 // Announce the exercise once when it begins, not every timer tick.
 say(step.title,String(currentDayKey)+":"+stepIndex+":"+step.title);
};
const oldStart=startSession;
startSession=async function(){
 lastSpoken="";
 // Browsers require voice playback to originate in a user gesture.
 // Warm up voice service when the user presses the real Start button.
 if(supported()){
   try{window.speechSynthesis.getVoices();unlocked=true;}catch(e){}
 }
 await oldStart();
};
const oldExit=exitSession;
exitSession=function(){
 try{window.speechSynthesis?.cancel?.();}catch(e){}
 oldExit();
};
window.addEventListener("pagehide",()=>{try{window.speechSynthesis?.cancel?.();}catch(e){}});
})();
