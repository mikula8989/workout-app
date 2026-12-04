"use strict";
/* v26: phase-specific instructional movement drawings.
   No older, mismatched flow photo is ever shown for these steps.
   Drawings share the exact same stage keys as the written instructions. */
(function(){
const posePoints={
catcow:{h:[175,145],neck:[197,156],sh:[215,160],el:[218,210],hand:[218,272],hip:[374,156],knee:[373,226],foot:[400,276],torso:"M213 157 Q294 137 372 160",hint:"Keturpėda – apvalink ir atverk krūtinę"},
downward:{h:[205,215],neck:[219,209],sh:[227,197],el:[175,228],hand:[125,272],hip:[345,67],knee:[435,196],foot:[480,274],torso:"M227 197 L345 67",hint:"Dubuo aukštai, rankos ant kilimėlio"},
lungeL:{h:[279,46],neck:[279,72],sh:[272,90],el:[260,45],hand:[258,12],hip:[285,172],knee:[405,221],foot:[419,276],backKnee:[174,256],backFoot:[118,279],torso:"M272 90 L285 172",hint:"Kairė pėda priekyje, užpakalinis kelis žemėje"},
lungeR:{h:[279,46],neck:[279,72],sh:[272,90],el:[260,45],hand:[258,12],hip:[285,172],knee:[405,221],foot:[419,276],backKnee:[174,256],backFoot:[118,279],torso:"M272 90 L285 172",flip:true,hint:"Dešinė pėda priekyje"},
cobra:{h:[162,136],neck:[187,156],sh:[206,185],el:[232,223],hand:[237,272],hip:[352,250],knee:[446,251],foot:[510,257],torso:"M206 185 Q280 242 352 250",hint:"Alkūnės sulenktos, lengvai pakelk krūtinę"},
eagleR:{h:[295,55],neck:[294,80],sh:[290,100],el:[325,123],hand:[262,130],hip:[294,195],knee:[279,242],foot:[270,272],torso:"M290 100 L294 195",hint:"Sukryžiuok alkūnes prieš krūtinę"},
eagleL:{h:[295,55],neck:[294,80],sh:[290,100],el:[258,120],hand:[325,133],hip:[294,195],knee:[279,242],foot:[270,272],torso:"M290 100 L294 195",hint:"Sukeisk rankas"},
scapopen:{h:[280,58],neck:[280,83],sh:[285,99],el:[210,108],hand:[175,145],hip:[293,190],knee:[278,252],foot:[255,280],torso:"M285 99 L293 190",hint:"Lėtai atverk rankas ir mentes"},
adductorL:{h:[264,122],neck:[279,139],sh:[293,147],el:[275,208],hand:[275,258],hip:[370,158],knee:[384,226],foot:[392,273],backKnee:[447,258],backFoot:[513,263],torso:"M293 147 Q335 150 370 158",hint:"Viena koja tiesi į šoną, klubai juda atgal"},
adductorR:{h:[264,122],neck:[279,139],sh:[293,147],el:[275,208],hand:[275,258],hip:[370,158],knee:[384,226],foot:[392,273],backKnee:[447,258],backFoot:[513,263],torso:"M293 147 Q335 150 370 158",flip:true,hint:"Pakeisk tiesią koją"},
halfSplitL:{h:[215,95],neck:[245,114],sh:[258,136],el:[225,180],hand:[200,248],hip:[356,158],knee:[375,238],foot:[395,273],backKnee:[162,260],backFoot:[120,270],torso:"M258 136 L356 158",hint:"Priekinė koja tiesi, dubuo juda atgal"},
halfSplitR:{h:[215,95],neck:[245,114],sh:[258,136],el:[225,180],hand:[200,248],hip:[356,158],knee:[375,238],foot:[395,273],backKnee:[162,260],backFoot:[120,270],torso:"M258 136 L356 158",flip:true,hint:"Pakeisk kojas"},
squatstand:{h:[300,94],neck:[300,116],sh:[300,138],el:[240,150],hand:[205,180],hip:[300,204],knee:[228,230],foot:[202,277],backKnee:[372,230],backFoot:[398,277],torso:"M300 138 L300 204",hint:"Atsistok iš pritūpimo"},
threadL:{h:[217,238],neck:[249,223],sh:[272,209],el:[215,243],hand:[145,256],hip:[382,147],knee:[394,225],foot:[418,268],backKnee:[360,234],backFoot:[340,275],torso:"M272 209 Q345 170 382 147",hint:"Kairė ranka eina po dešine, petys ant kilimėlio"},
threadR:{h:[217,238],neck:[249,223],sh:[272,209],el:[215,243],hand:[145,256],hip:[382,147],knee:[394,225],foot:[418,268],backKnee:[360,234],backFoot:[340,275],torso:"M272 209 Q345 170 382 147",flip:true,hint:"Dešinė ranka eina po kaire, petys ant kilimėlio"},
puppy:{h:[178,235],neck:[211,223],sh:[236,213],el:[174,255],hand:[116,270],hip:[377,117],knee:[378,215],foot:[411,269],torso:"M236 213 Q305 190 377 117",hint:"Klubai virš kelių, rankos toli priekyje"},
kneelSideL:{h:[221,62],neck:[232,85],sh:[250,99],el:[178,53],hand:[145,22],hip:[308,193],knee:[297,252],foot:[310,274],torso:"M250 99 Q270 145 308 193",hint:"Aukštai klūpėdamas siek virš galvos į šoną"},
kneelSideR:{h:[221,62],neck:[232,85],sh:[250,99],el:[178,53],hand:[145,22],hip:[308,193],knee:[297,252],foot:[310,274],torso:"M250 99 Q270 145 308 193",flip:true,hint:"Kitas šonas"},
hinge:{h:[181,105],neck:[208,120],sh:[240,148],el:[210,195],hand:[185,240],hip:[358,171],knee:[371,233],foot:[395,279],torso:"M240 148 L358 171",hint:"Neutralus liemuo, judesys iš klubo"},
twistL:{h:[275,83],neck:[277,102],sh:[267,128],el:[215,85],hand:[175,35],hip:[305,179],knee:[412,225],foot:[429,276],backKnee:[172,253],backFoot:[135,271],torso:"M267 128 L305 179",hint:"Įtūpstas – atverk krūtinę ir kairę ranką"},
twistR:{h:[275,83],neck:[277,102],sh:[267,128],el:[215,85],hand:[175,35],hip:[305,179],knee:[412,225],foot:[429,276],backKnee:[172,253],backFoot:[135,271],torso:"M267 128 L305 179",flip:true,hint:"Įtūpstas – dešinė ranka aukštyn"},
figureL:{h:[145,227],neck:[174,231],sh:[195,231],el:[230,212],hand:[281,214],hip:[335,230],knee:[386,182],foot:[429,196],backKnee:[365,246],backFoot:[422,263],torso:"M195 231 L335 230",hint:"Gulint viena kulkšnis ant priešingo kelio"},
figureR:{h:[145,227],neck:[174,231],sh:[195,231],el:[230,212],hand:[281,214],hip:[335,230],knee:[386,182],foot:[429,196],backKnee:[365,246],backFoot:[422,263],torso:"M195 231 L335 230",flip:true,hint:"Pakeisk kulkšnį"},
butterfly:{h:[165,231],neck:[195,231],sh:[215,232],el:[236,260],hand:[258,268],hip:[336,233],knee:[387,207],foot:[415,249],backKnee:[387,255],backFoot:[415,249],torso:"M215 232 L336 233",hint:"Gulėdamas suglausk padus ir atverk kelius"},
kneechest:{h:[150,232],neck:[182,232],sh:[210,233],el:[276,209],hand:[338,184],hip:[333,234],knee:[370,171],foot:[343,191],torso:"M210 233 L333 234",hint:"Švelniai pritrauk kelius prie krūtinės"},
supineTwistL:{h:[140,231],neck:[182,232],sh:[207,233],el:[210,193],hand:[162,178],hip:[330,236],knee:[380,193],foot:[430,232],backKnee:[380,254],backFoot:[429,250],torso:"M207 233 L330 236",hint:"Pečiai lieka ant grindų, keliai į kairę"},
supineTwistR:{h:[140,231],neck:[182,232],sh:[207,233],el:[210,193],hand:[162,178],hip:[330,236],knee:[380,193],foot:[430,232],backKnee:[380,254],backFoot:[429,250],torso:"M207 233 L330 236",flip:true,hint:"Keliai į dešinę"}
};
function esc(v){return String(v||"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");}
function svg(key){
 const d=posePoints[key];if(!d)return "";
 const point=(p)=>p?p.join(","):"";
 const line=(from,to,col,width)=>from&&to?'<line x1="'+from[0]+'" y1="'+from[1]+'" x2="'+to[0]+'" y2="'+to[1]+'" stroke="'+col+'" stroke-width="'+width+'" stroke-linecap="round"/>':"";
 const leg="#243b58",arm="#d6aa8a";
 const body=d.torso?'<path d="'+d.torso+'" fill="none" stroke="#718fa5" stroke-width="31" stroke-linecap="round"/>':"";
 return '<svg viewBox="0 0 600 330" role="img" aria-label="'+esc(d.hint)+'" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="598" height="328" rx="20" fill="#faf7f2"/><path d="M66 281 H542" stroke="#a8b8b2" stroke-width="5"/><g transform="'+(d.flip?"translate(600 0) scale(-1 1)":"translate(0 0)")+'">'+
 body+line(d.h,d.neck,arm,16)+line(d.sh,d.el,arm,15)+line(d.el,d.hand,arm,13)+line(d.hip,d.knee,leg,22)+line(d.knee,d.foot,leg,18)+line(d.hip,d.backKnee||d.knee,leg,19)+line(d.backKnee||d.knee,d.backFoot||d.foot,leg,17)+
 '<circle cx="'+d.h[0]+'" cy="'+d.h[1]+'" r="23" fill="#d6aa8a"/><circle cx="'+(d.h[0]+7)+'" cy="'+(d.h[1]-3)+'" r="2" fill="#333"/>'+
 '</g><text x="300" y="314" text-anchor="middle" fill="#36556a" font-family="system-ui,sans-serif" font-size="15">'+esc(d.hint)+'</text></svg>';
}
const oldStage=window.v26StageMarkup||null;
window.v26StageMarkup=function(stage){
 return '<div class="v26-pose-head"><strong>'+esc(stage.name)+'</strong><span>Judėjimo schema</span></div>'+
 svg(stage.pose)+
 '<p class="v26-pose-cue">'+esc(stage.cue)+'</p>';
};
})();
