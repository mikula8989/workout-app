/* Shared, offline technique diagrams. Coordinates in centimetre-like units, y up.
   Near limbs are drawn last. L/R always refer to the athlete. */
(() => {
"use strict";
const guides = Object.create(null);
const ink="#192e45", far="#8598aa", skin="#f2bc93", shade="#bd8064", teal="#007f80", hot="#fe502a";
const g=(t,body)=>'<g transform="'+t+'">'+body+'</g>';
const dot=(x,y,r,c=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const path=(d,c,s="none",w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const line=(x,y,u,v,w=2,c=ink)=>path('M'+x+' '+y+'L'+u+' '+v,'none',c,w);
const rect=(x,y,w,h,c=far,r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const rot=(x,y,a,b)=>g('translate('+x+' '+y+') rotate('+a+')',b);
const angle=(x,y)=>Math.atan2(y,x)*180/Math.PI;
const flip=b=>g("scale(-1 1)",b);
function arrow(x,y,u,v,bend=0){
  const a=angle(u-x,v-y), l=Math.hypot(u-x,v-y);
  const d="M0 0 Q"+l/2+" "+bend+" "+l+" 0";
  const tip=rot(l,0,angle(l/2,-bend),path("M-6 4L1 0L-6 -4Z",teal));
  return rot(x,y,a,path(d,"none","white",4)+path(d,"none",teal,2.4)+tip);
}
function weight(x,y,a=0){
  return rot(x,y,a,rect(-11,-1.7,22,3.4,ink)+[-11,6].map(i=>rect(i,-7,5,14,ink,1.4)+line(i+1.5,-4,i+1.5,4,1,far)).join(""));
}
const pad=(x,y,u,v)=>line(x,y,u,v,8,"#425c72")+line(x,y+2,u,v+2,1.5,"#9cb3c4");
const stand=(x,h)=>line(x,2,x,h,4,far)+line(x-9,2,x+9,2,4,far);
const bench=(x,w,h)=>stand(x+6,h-4)+stand(x+w-6,h-4)+pad(x,h-4,x+w,h-4);
const wall=(x,h)=>rect(x,0,5,h,"#bbcbd3",1)+line(x,0,x,h,1,far);
const band=(x,y,u,v)=>line(x,y,u,v,2.4,"#008d92");
const block=(x,h,w=18)=>rect(x-w/2,0,w,h,"#6b879b")+rect(x-w/2,h-4,w,4,ink);
const top=(x,y)=>dot(x,y,7,ink)+dot(x,y,4,far)+dot(x,y,1.6,"#fff");
function muscle(d){return path(d,hot,"#fff4de",.85)}
function segment(x,y,u,v,r,t,color,which,sign=1){
  const l=Math.hypot(u-x,v-y);
  const outline='M0 '+r+' Q'+l*.4+' '+r*1.35+' '+l+' '+t+' A'+t+' '+t+' 0 0 0 '+l+' '+(-t)+' Q'+l*.35+' '+(-r*1.25)+' 0 '+(-r)+' A'+r+' '+r+' 0 0 0 0 '+r;
  let m="";
  if(which) m=g("scale(1 "+sign+")",muscle('M0 0 Q'+l*.25+' '+r*1.65+' '+l*.92+' '+t*.65+' Q'+l*.43+' '+(-r*.36)+' 0 0'));
  return rot(x,y,angle(u-x,v-y),path(outline,color,ink,.75)+m);
}
function figure(p={}){
  const {h:[x,y]=[0,94],s:[u,v]=[0,147],front=false,back=false,focus="",curve=0, head=0, look=0, turn=0}=p;
  const wide=front||back, a=angle(u-x,v-y)-90, len=Math.hypot(u-x,v-y);
  const on=(key,n)=>focus.split(" ").some(k=>k===key||k===key+n);
  const hip=(n)=>[x+(wide?(n?8:-8):0),y];
  const shoulder=n=>p["sh"+n]||[u+(wide?(n?17:-17):0),v];
  function leg(n){
    const [hx,hy]=p["hip"+n]||hip(n);
    const d=p["l"+n]||p.l||[hx,50,hx,8,hx+(wide?(n?10:-10):15),3];
    if(!d.length)return "";
    const [k,j,b,c,t,z]=d;
    const distant=!wide&&!n, col=distant?"#647d93":"#2d4d69";
    const side=wide?(n?1:-1):1;
    const from=on("ham",n)||on("inner",n)?-side:side;
    const marks=on("quad",n)||on("ham",n)||on("inner",n)||on("outer",n);
    const off=p.offset&&!n?p.offset:0;
    return g("translate("+off+" 0)",
      segment(k,j,b,c,6,3.5,distant?shade:skin,on("calf",n),-1)+
      segment(hx,hy,k,j,9,5.6,col,marks,from)+
      line(b,c,t,z,6,ink)+dot(b,c,4,ink)+line(b,c,t,z,1.2,"#698297")+
      (on("ankle",n)?dot(b,c,4.2,hot):""));
  }
  function arm(n){
    const [sx,sy]=shoulder(n);
    const d=p["a"+n]||p.a||[sx+(wide?(n?5:-5):0),sy-30,sx+(wide?(n?7:-7):6),sy-59];
    if(!d.length)return "";
    const [i,j,b,c,w]=d;
    const col=!wide&&!n?shade:skin;
    const active=on("bi",n)||on("tri",n);
    const delt=on("delt",n)||on("cuff",n);
    return segment(sx,sy,i,j,6,4.2,col,active,(on("tri",n)?-1:1)*(wide&&!n?-1:1))+
      segment(i,j,b,c,4.5,2.9,col,on("fore",n))+
      dot(sx,sy,6.6,ink)+dot(sx,sy,5.9,delt?hot:col)+
      (delt?path("M"+(sx-5)+" "+sy+"q3 8 10 2","none","#fff",.8):"")+
      (w===undefined?"":w==="end"?top(b,c):weight(b,c,w))+
      (w==="end"?"":dot(b,c,3.8,ink)+dot(b,c,3.1,col));
  }
  const bw=wide?16:10;
  const trunk='M-10 0 Q'+(-8+curve)+' 20 '+(-bw)+' 43 Q'+(-bw-3)+' 55 -5 56 L5 56 Q'+(bw+4)+' 53 '+(bw-1)+' 38 Q'+(7+curve)+' 18 10 0Z';
  let shirt=path(trunk,"url(#shirt)",ink,1)+path("M-9 4Q"+(-5+curve)+" 22 "+(-bw+2)+" 44L-2 5Z","#aabfce");
  if(on("abs"))shirt+=muscle(wide?"M-7 32Q0 35 7 32L5 8H-5Z":"M2 32L9 32Q7 21 9 8H3Z");
  if(on("side"))shirt+=muscle(wide?"M-13 34L-6 30L-6 8H-10Z M13 34L6 30L6 8H10Z":"M-5 34L5 29L4 10H-4Z");
  if(on("rib"))shirt+=muscle("M-6 39L9 36L7 26L-6 28Z");
  if(on("pec"))shirt+=muscle(wide?"M-14 48H14L11 37H-11Z":"M4 51Q15 48 9 36H3Z");
  if(on("scap"))shirt+=muscle(wide?"M-15 51L0 55L15 51L7 38L0 32L-7 38Z":"M-10 53Q-14 45 -7 33L-1 48Z");
  if(on("lat"))shirt+=muscle(wide?"M-15 46L-2 36L-7 16L-13 31Z M15 46L2 36L7 16L13 31Z":"M-9 46Q-11 38 -6 21L3 41Z");
  if(on("spine"))shirt+=muscle('M-9 51 Q'+(-8+curve)+' 24 -9 9L-4 9 Q'+(-3+curve)+' 24 -3 51Z');
  if(on("serr"))shirt+=muscle("M-4 42L7 38L2 37L7 33L2 33L5 28L-5 32Z");
  const shorts=path(wide?"M-11 8H11L15 -4Q0 -13 -15 -4Z":"M-10 8L10 6L10 -5Q-4 -14 -12 -3Z","#243f56",ink,.8);
  const body=rot(x,y,a,g("scale(1 "+len/53+")",shirt+shorts));
  let face=path("M-8 0Q-10 11 0 11Q9 11 8 1L10 -2L8 -3L7 -9Q4 -11 -3 -8L-8 -3Z",skin,ink,.8)+
    path("M-7 -4Q-14 12 0 12Q8 14 10 8L7 5L0 6L-2 0L-5 -3Z",ink)+dot(-2,0,2,skin)+dot(6,1,.95);
  if(wide&&!look) face=path("M-8 1Q-9 11 0 11Q9 11 8 1L7 -6Q0 -15 -7 -6Z",skin,ink,.8)+
    (back?path("M-8 -3Q-12 12 0 12Q12 12 8 -3L5 -7H-5Z",ink):path("M-8 -1Q-12 13 0 12Q11 14 8 -2L5 5L-5 4Z",ink)+dot(-3,0,.9)+dot(3,0,.9)+line(-1,-5,1,-5,.8));
  const neck=rot(u,v,a,line(0,1,turn,16,10,ink)+line(0,1,turn,16,8,skin)+(on("neck")?line(4,6,turn+4,12,3,hot):"")+
    rot(turn,21,head,look<0?flip(face):face));
  let pelvis="";
  if(on("glute")||on("hip")||on("flex")){
    const side=on("flex")?1:-1;
    pelvis=rot(x,y,a,g("scale("+side+" 1)",muscle("M1 6Q14 9 11 -3Q8 -10 1 -7Z")));
    if(wide&&!p.one)pelvis+=rot(x,y,a,muscle("M-1 6Q-14 9 -11 -3Q-8 -10 -1 -7Z M1 6Q14 9 11 -3Q8 -10 1 -7Z"));
  }
  return (p.under||"")+(!wide?arm(0):"")+leg(0)+body+leg(1)+pelvis+(p.hideHead?"":neck)+(wide?arm(0):"")+arm(1)+(p.over||"");
}
// Each frame has explicit crop, ground and callout, independent of screen pixels.
function frame(label,box,pose,extra=""){
  const svg=typeof pose==="string"?pose:figure(pose);
  return {label,box,svg:svg+extra};
}
function pair(box,fn,labels=["Pradžia","Judesys"]){
  return labels.map((label,i)=>frame(label,box,fn(i)));
}
function add(key,area,cue,frames,mode="Dirba"){
  guides[key]={key,area,cue,frames,mode};
}
function mirror(key,source,area,cue){
  const a=guides[source];
  add(key,area||a.area,cue||a.cue,a.frames.map(({label,box:[x,y,w,h],svg})=>frame(label.replace("po dešine","po kaire").replace("Kairė","Dešinė"),[-x-w,y,w,h],flip(svg))),a.mode);
}
const zone="Zona", stretch="Tempiama";
const above=(h=186,w=118,x=0)=>[x-w/2,-3,w,h+3];
const still=(label,box,pose,extra)=>[frame(label,box,pose,extra)];
const side={a0:[],l0:[]}, straight=[44,10,86,8,95,4], bent=[34,43,61,8,77,3], tableLeg=[0,55,43,55,54,51];
const lying={...side,h:[0,11],s:[-53,11],l:bent,a:[-25,5,4,4]};
const seat={...side,h:[0,10],s:[0,63],l:straight,a:[-8,34,-8,4]};
const knee={...side,h:[0,50],s:[0,103],l:[0,6,-42,5,-55,3]};
const kneeUp=[44,51,44,8,59,3];

const both=(arm)=>({a0:[-arm[0],arm[1],-arm[2],arm[3],...arm.slice(4)],a1:arm});
const sym=(leg)=>({l0:[-leg[0],leg[1],-leg[2],leg[3],-leg[4],leg[5]],l1:leg});


// Floor work
add("breathing","Apatiniai šonkauliai","Įkvėpk į šonus. Iškvėpęs atsipalaiduok.",
  pair([-90,-3,175,76],i=>({...lying,focus:"rib",a:[-35,3,-12,16],
    over:line(-31,18,-23,18,4,hot)+(i?arrow(-24,42,-24,29)+arrow(-52,33,-40,26):arrow(-24,31,-24,47)+arrow(-43,28,-55,37))}),["Įkvėpk","Iškvėpk"]),zone);
add("chin_tucks","Gilieji kaklo lenkiamieji","Lengvai linktelk. Pakaušis lieka ant atramos.",
  pair([-90,-3,66,50],i=>({...lying,focus:"neck",head:i?-13:0,turn:i?-1:0,a:[],l:[],
    under:rect(-88,0,29,2,"#8fa6b6"),over:i?arrow(-76,32,-60,26,6):""}),["Atsigulk","Linktelk"]));
add("ab_wheel","Pilvo raumenys","Riedėk tik tiek, kiek išlaikai stabilų juosmenį.",
  pair([-62,-3,217,104],i=>{
    const wheel=i?138:69;
    return {...knee,h:i?[34,33]:[0,50],s:i?[86,29]:[38,69],a:i?[112,20,138,11]:[54,40,69,11],
      focus:"abs",over:dot(wheel,11,11)+dot(wheel,11,7.5,"#afc1cb")+dot(wheel,11,3)+
      (i?arrow(109,42,146,34):"")};
  },["Klūpėk","Riedėk"]));
add("reverse_crunch","Pilvo raumenys","Užriesk dubenį. Kojų neįsiūbuok.",
  pair([-92,-3,159,99],i=>({...lying,focus:"abs",h:i?[-6,25]:[0,11],curve:i?-13:0,
    l:i?[-25,65,13,81,24,80]:tableLeg,over:i?arrow(17,10,7,33,-8):""}),["Keliai 90°","Kelk dubenį"]));
add("glute_bridge","Atraminės kojos sėdmuo","Spausk kulnu. Kelk dubenį iki tiesios linijos.",
  pair([-92,-3,177,106],i=>({...lying,focus:"glute",h:i?[-6,36]:[0,11],l1:i?[34,56,35,8,50,3]:[35,39,35,8,50,3],
    l0:i?[2,78,43,86,52,93]:[8,54,49,62,58,69],over:i?arrow(-2,6,-2,23):""}),["Viena atrama","Kelk klubus"]));
add("hamstring_stretch","Šlaunies galas","Diržas ant pėdos. Kita koja lieka ant grindų.",
  pair([-92,-3,198,120],i=>{
    const foot=i?[21,98]:[74,51];
    return {...lying,l0:straight,l1:i?[15,52,30,93,...foot]:[40,27,81,42,...foot],
      a:[-27,24,0,36],focus:"ham1",over:band(-4,37,...foot)+band(0,35,foot[0]+4,foot[1])+ (i?arrow(72,69,44,97,-7):"")};
  },["Užkabink","Kelk tiesią"]),stretch);
add("seated_straight_leg_lift","Klubo lenkiamieji","Kelk vieną tiesią koją per žemą kliūtį.",
  pair([-30,-3,140,106],i=>({...seat,l0:straight,l1:i?[42,22,82,34,81,46]:[43,12,84,11,83,23],
    focus:"flex",over:block(70,13,10)+(i?arrow(96,10,96,39):"")}),["Atsisėsk","Kelk koją"]));
add("tuck_lsit","Pilvas ir klubų lenkiamieji","Spausk blokus. Pakelk dubenį ir abi pėdas.",
  pair([-39,-3,123,128],i=>({...seat,focus:"abs flex",h:[0,i?29:11],s:[-6,i?81:64],
    l:i?[26,63,52,28,65,23]:[27,46,46,8,60,3],a:i?[-3,51,0,21]:[-23,42,0,21],
    under:block(0,18),over:i?arrow(-21,10,-21,28):""}),["Delnai ant blokų","Pėdos ore"]));
add("deadbug_heeltaps","Pilvo raumenys","Nuleisk vieną kulną, išlaikyk liemenį stabilų.",
  pair([-91,-3,184,85],i=>({...lying,focus:"abs",a:[-53,41,-53,71],l0:tableLeg,l1:i?[32,42,56,7,67,13]:[5,54,47,54,59,48],over:i?arrow(74,38,74,13):""})));
add("pullover_deadbug","Pilvo raumenys","Leisk hantelį atgal ir tiesk vieną koją.",
  pair([-128,-3,240,88],i=>({...lying,l0:tableLeg,l1:i?[42,18,85,23,96,27]:tableLeg,focus:"abs lat",
    a:i?[-82,20,-111,26,90]:[-53,41,-53,70,0],over:i?arrow(-72,70,-107,46,-7):""})));
add("floor_press","Tricepsai ir krūtinė","Žastai paliečia grindis. Spausk virš krūtinės.",
  pair([-92,-3,180,92],i=>({...lying,focus:"pec tri",a0:i?[-49,41,-46,71,"end"]:[-26,9,-26,39,"end"],
    a:i?[-53,41,-54,71,"end"]:[-33,6,-33,36,"end"],over:i?arrow(-31,46,-31,73):""}),["Alkūnės žemai","Spausk"]));
add("lying_triceps","Tricepsai","Žastai vietoje. Lenk tik alkūnes ir vėl ištiesk.",
  pair([-100,-3,188,90],i=>({...lying,focus:"tri",a:i?[-54,42,-81,31,"end"]:[-54,42,-54,72,"end"],
    over:i?arrow(-60,74,-90,43,-17):""}),["Ištiesk","Lenk alkūnes"]));
function sidePlank(lift,hold=false){
  return {front:true,h:[0,31],s:[-51,46],sh0:[-54,31],sh1:[-47,58],hip0:[-2,24],hip1:[2,38],
    a0:[-54,4,-28,4],a1:[-16,68,0,43],l0:[38,6,74,4,87,3],
    l1:hold?[41,18,76,15,88,14]:lift?[45,33,87,27,101,25]:[43,22,81,8,97,5],
    focus:hold?"side":"hip side",one:true,over:lift?arrow(96,5,96,18):""};
}
add("sideplank_leg_raise","Šoninis sėdmens raumuo","Apatinis kelis remiasi. Juda viršutinė koja.",
  pair([-92,-3,204,86],i=>sidePlank(i),["Stabili atrama","Kelk koją"]));
add("side_hold","Įstrižiniai pilvo raumenys","Išlaikyk pečius, dubenį ir kelius vienoje linijoje.",
  still("Laikyk ant dilbio ir kelio",[-99,-4,207,96],sidePlank(false,true)));
add("copenhagen_short","Viršutinės šlaunies vidus","Remkis viršutiniu keliu. Dubenį kelk aukštyn.",
  pair([-96,-3,193,96],i=>({...sidePlank(false),h:[0,i?44:23],s:[-52,46],sh1:[-51,61],hip0:[0,i?37:16],hip1:[0,i?51:30],
    l1:[42,50,67,62,79,63],l0:i?[41,32,63,24,76,23]:[41,7,64,5,77,4],
    a1:[-22,72,0,i?53:42],focus:"inner1",under:bench(32,50,44),over:i?arrow(2,7,2,26):""}),["Kelis ant atramos","Kelk dubenį"]));
add("adductor_raise","Apatinės šlaunies vidus","Viršutinė pėda priešais. Kelk apatinę koją.",
  pair([-98,-3,208,75],i=>({front:true,h:[0,14],s:[-53,19],sh0:[-51,9],sh1:[-52,32],a0:[-69,4,-71,19],a1:[-26,22,-12,4],
    hip0:[0,9],hip1:[0,18],l0:i?[43,17,85,26,98,26]:straight,l1:[19,51,32,8,46,4],focus:"inner0",over:i?arrow(95,4,95,17):""})));
add("open_book","Krūtininė nugaros dalis","Keliai kartu. Žvilgsniu sek viršutinę ranką.",
  pair([-75,-82,159,168],i=>({front:true,h:[0,-12],s:[0,41],sh0:[-12,41],sh1:i?[14,41]:[-5,46],
    l0:[-45,-14,-44,-56,-52,-68],l1:[-41,-11,-40,-53,-48,-65],a0:[-41,41,-69,41],a1:i?[42,41,71,41]:[-34,50,-63,50],
    focus:"scap",look:i?1:-1,over:i?arrow(-33,65,37,66,29):""}),["Ant šono","Atverk ranką"]),zone);
const table={...side,h:[0,51],s:[55,60],l:[0,6,-43,5,-56,3],a:[55,32,55,4]};
add("bear_plank_drag","Pilvo raumenys","Keliai vos pakelti. Trauk po savimi nesukdamas klubų.",
  pair([-81,-72,162,165],i=>({back:true,h:[0,0],s:[0,53],...sym([23,-26,26,-51,28,-62]),
    a0:[-25,47,-32,65],a1:i?[38,34,49,22]:[8,25,-20,22],focus:"side",
    over:weight(i?49:-20,22,90)+arrow(-11,14,39,14)}),["Iš viršaus","Trauk į šoną"]));


// Hips, legs, support and machines
function split(i,db=true){
  return {h:i?[-2,54]:[0,88],s:i?[0,107]:[2,141],
    l0:i?[-9,10,-49,19,-37,3]:[-22,50,-49,19,-37,3],l1:i?[40,49,26,8,41,3]:[19,49,26,8,41,3],
    a0:i?[29,93,55,107]:[26,121,55,107],a1:[-9,i?78:112,-10,i?48:82,...(db?[0]:[])],
    focus:"quad1",under:stand(55,126),over:i?arrow(23,66,51,60):arrow(-36,102,-36,70)};
}
add("split_squat_v2","Priekinės kojos keturgalvis","Priekinis kulnas žemėje. Galinis pakeltas.",
  pair(above(180,141,2),i=>split(i),["Trumpas žingsnis","Leiskis"]));
add("split_squat","Priekinės kojos keturgalvis","Laikykis atramos. Kelis juda pėdos kryptimi.",
  pair(above(180,141,2),i=>split(i,false)));
add("ankle_rocks","Čiurna","Keliu siek sienos, kulno nekelk.",
  pair(above(142,145,5),i=>({...knee,h:[i?17:0,i?46:50],s:[i?20:8,i?99:102],
    l0:knee.l,l1:i?[60,47,44,8,59,3]:kneeUp,a:i?[43,80,65,99]:[36,96,65,99],
    focus:"ankle1",under:wall(68,134),over:i?line(39,1,52,1,2.7,teal):arrow(50,60,65,60)}),["Kulnas žemėje","Kelis pirmyn"]),zone);
add("band_march","Klubo lenkiamieji","Guma po atramine pėda ir ant kitos pėdos.",
  pair(above(190,138,20),i=>({h:[0,94],s:[0,147],l0:[-8,50,-9,8,5,3],l1:i?[44,95,45,52,60,49]:[7,50,8,9,23,4],
    a0:[19,124,39,145],a1:[-16,121,6,104],focus:"flex",over:band(-5,1,i?53:16,i?55:9)+band(3,1,i?59:22,i?54:9)+
      (i?arrow(62,67,62,100):"")}),["Užsidėk gumą","Kelk kelį"]));
add("hip_90_90","Klubai","Abu kelius lėtai perkelk į kitą pusę.",
  pair([-81,-62,162,146],i=>{
    // Overhead. Both femur/tibia pairs meet at right angles.
    const f=figure({front:true,h:[0,0],s:[0,13],hideHead:true,sh0:[-16,9],sh1:[16,9],
      l0:[-51,0,-51,-43,-41,-48],l1:[8,43,-35,43,-41,32],
      a0:[-29,-9,-28,-30],a1:[28,-8,31,-29],focus:"hip",over:dot(-12,5,5,hot)+dot(12,5,5,hot)});
    return (i?flip(f):f)+dot(0,8,11)+arrow(-29,58,29,58,18);
  },["Iš viršaus","Keisk pusę"]),zone);
add("hip_airplanes","Atraminės kojos sėdmuo","Suk dubenį. Atraminis kelis lieka vietoje.",
  pair(above(149,207,0),i=>({h:[0,86],s:[51,98],a0:[78,81,92,55],a1:i?[38,123,12,106]:[41,79,12,82],
    l0:i?[-38,107,-79,107,-91,103]:[-43,81,-84,76,-96,71],l1:[10,49,0,8,14,3],focus:"glute",
    under:stand(92,56),over:line(-8,i?107:95,8,i?77:83,3,teal)+(i?arrow(-31,92,-14,123,14):"")}),["Užverk klubus","Atverk dubenį"]));
add("hamstring_sweeps","Priekinės šlaunies galas","Kulnas ant žemės. Lenkis per klubus.",
  pair(above(186,142,17),i=>({h:i?[-21,76]:[-7,86],s:i?[28,91]:[0,139],
    l0:i?[0,41,-10,8,5,3]:[-10,48,-10,8,5,3],l1:i?[9,43,39,9,50,19]:[16,48,39,9,50,19],
    a:i?[29,61,42,33]:[12,111,30,87],a0:[],focus:"ham1",over:i?arrow(13,57,51,27,-11):""})),stretch);
function squat(i,arms){
  return { ...side,h:i?[-32,51]:[0,94],s:i?[-6,98]:[0,147],l:i?[12,49,0,8,15,3]:[0,51,0,8,15,3],focus:"quad glute",a:arms};
}
add("goblet_squat","Keturgalviai ir sėdmenys","Hantelį laikyk prie krūtinės. Remkis visa pėda.",
  pair(above(),i=>squat(i,i?[8,72,16,101,90]:[9,118,16,147,90])));
add("chair_pose","Keturgalviai ir sėdmenys","Klubai atgal. Tiesk rankas aukštyn.",
  still("Laikyk",above(168,136),squat(1,[10,124,26,150]),arrow(-25,69,-55,57)));
add("thruster","Kojos ir pečiai","Stokis iš pritūpimo ir spausk hantelius aukštyn.",
  pair(above(224),i=>({...squat(!i,i?[0,177,0,207,"end"]:[9,73,9,104,"end"]),focus:"quad delt"})));
const widePose={front:true,...sym([32,48,55,8,69,3]),...both([23,118,6,138])};
add("cossack_squat","Kojos ir vidinė šlaunis","Vienas kelis lenkiasi. Kita koja lieka tiesi.",
  pair(above(184,184),i=>({...widePose,h:[i?33:0,i?51:81],s:[i?33:0,i?104:134],
    l0:i?[-15,29,-54,8,-66,15]:widePose.l0,l1:i?[76,48,60,8,75,3]:widePose.l1,
    ...both(i?[54,79,36,101]:[24,106,5,129]),a0:i?[12,79,30,101]:[-24,106,-5,129],focus:"inner0 quad1",over:i?arrow(-25,119,5,98):""}),["Plačiai","Svoris į šoną"]));
const deep={front:true,h:[0,43],s:[0,93],...sym([40,47,34,8,47,3]),...both([26,64,5,81])};
add("deep_squat_reach","Krūtininė nugaros dalis","Kulnai lieka ant žemės. Atverk krūtinę.",
  pair(above(166,127),i=>({...deep,a1:i?[22,123,26,153]:deep.a1,look:i?1:0,focus:"scap",over:i?arrow(47,93,40,141,-13):""})),zone);
add("goddess_squat","Keturgalviai ir sėdmenys","Pėdos į išorę. Keliai seka pėdas.",
  still("Laikyk",above(157,171),{...deep,h:[0,61],s:[0,114],...sym([51,49,55,8,70,3]),...both([47,114,47,143]),focus:"quad glute"}));
const warrior={front:true,h:[0,57],s:[0,110],l0:[-43,32,-79,8,-93,4],l1:[52,51,52,8,67,3],...both([47,110,77,110]),look:1,focus:"quad1"};
add("warrior_ii","Kairysis keturgalvis","Kairė pėda priekyje. Žiūrėk per kairį delną.",still("Kairė priekyje",above(152,192,-9),warrior));
mirror("warrior_right","warrior_ii","Dešinysis keturgalvis","Dešinė pėda priekyje. Žiūrėk per dešinį delną.");
add("extended_side_angle","Kairė šlaunis ir šonas","Dilbis ant šlaunies. Kitą ranką tiesk virš galvos.",
  still("Kairė priekyje",above(146,205),{...warrior,s:[44,86],sh0:[35,100],sh1:[51,74],a0:[62,114,89,128],a1:[41,59,56,35],focus:"quad1 side"}));
mirror("angle_right","extended_side_angle","Dešinė šlaunis ir šonas");
function hinge(i,single){
  return i?{h:[-15,88],s:[34,106],l0:single?[-57,78,-99,68,-110,62]:[],l1:[2,49,-6,8,9,3],
    a0:single?[38,76,38,47,0]:[],a1:single?[61,92,87,81]:[22,79,11,51,0],focus:"ham1 glute",over:arrow(-25,107,-52,107)}:
    {...side,focus:"ham glute",a:[0,116,3,87,0]};
}
add("db_rdl","Šlaunų galas ir sėdmenys","Stumk klubus atgal. Svoriai arti kojų.",pair(above(189,156),i=>hinge(i,false)));
add("single_leg_rdl","Atraminės šlaunies galas","Ištiesk kitą koją atgal. Dubuo lygus.",pair(above(189,218,-10),i=>hinge(i,true)));
add("low_stepups","Keturgalvis ir sėdmuo","Atsistok ant pakylos visa pėda.",pair(above(215,138,20),i=>({h:i?[34,118]:[0,90],s:i?[34,171]:[0,143],
  l0:i?[77,118,77,75,88,70]:[-7,49,-13,8,2,3],l1:i?[34,74,34,32,49,27]:[36,68,34,32,49,27],focus:"quad1 glute",under:block(39,24,44),over:arrow(-29,95,-29,129)})));
add("stairs","Keturgalviai ir sėdmenys","Statyk pėdą ant pakopos. Nesiremk svoriu į rankas.",
  still("Ženk aukštyn",above(185,161,22),{h:[0,86],s:[10,137],a:[34,120,62,125],l0:[-12,44,-20,8,-6,3],l1:[37,63,29,30,43,25],
    focus:"quad1 glute",under:block(31,22,44)+block(75,44,44)+stand(72,125)+pad(49,125,83,125)},arrow(-31,87,-23,122)));
const machine=bench(-7,46,46)+pad(-15,51,-24,111)+stand(8,41);
function seated(i,curl){
  const [x,y]=i?[79,45]:[42,9], b=x+(curl?(i?1:-8):(i?0:8)), z=y+(curl?(i?-6:7):(i?11:8));
  return {...side,h:[0,55],s:[-8,107],a:[5,79,10,49],l:[43,54,x,y,x+13,y+(i?7:-5)],focus:curl?"ham":"quad",
    under:machine+(curl?pad(25,65,37,65):"")+line(43,54,b,z,4,far),over:top(b,z)+dot(43,54,3,ink)+dot(43,54,1.5,"white")+
    (i===Number(!curl)?(curl?arrow(91,33,59,6,-10):arrow(62,6,93,37,-11)):"")};
}
add("leg_extension","Keturgalviai","Keliai ties sukimosi ašimi. Tiesk per kelius.",pair(above(149,147,33),i=>seated(i,false),["Sulenk","Tiesk"]));
add("seated_ham_curl","Šlaunų galas","Volelis už blauzdų. Trauk kulnus žemyn.",pair(above(149,147,33),i=>seated(1-i,true),["Ištiesk","Lenk"]));
add("back_extension","Sėdmenys ir šlaunų galas","Lenkis per klubus. Kilk iki tiesios linijos.",
  pair(above(146,186),i=>({...side,h:[0,72],s:i?[38,110]:[48,50],l:[-31,41,-62,10,-48,3],
    a:i?[34,81,25,109]:[20,40,44,59],focus:"glute ham",
    under:line(-73,2,17,2,5,far)+line(-47,2,-4,52,5,far)+pad(-20,38,1,59)+top(-70,18),
    over:i?line(-48,49,37,134,1.5,teal):arrow(74,53,65,94,-12)}),["Lenkis","Išsitiesk"]));
add("leg_press","Keturgalviai ir sėdmenys","Leisk iki patogaus gylio. Dubuo lieka atramoje.",
  pair(above(139,181,14),i=>({...side,h:[0,32],s:[-36,71],a:[-33,42,-7,26],l:i?[31,62,61,92,51,102]:[1,76,40,60,30,70],
    focus:"quad glute",under:pad(-50,73,-9,23)+pad(-9,23,17,23)+line(28,12,101,105,4,far)+(i?pad(43,116,80,79):pad(23,85,59,49)),
    over:i?arrow(68,44,89,70):""})));
add("hack_squat","Keturgalviai ir sėdmenys","Nugara prie atramos. Stumk visa pėda.",
  pair(above(186,176),i=>({...side,h:i?[1,45]:[-21,80],s:i?[-25,91]:[-47,126],l:i?[44,47,22,8,37,3]:[0,44,22,8,37,3],
    a:i?[-8,67,-16,95]:[-30,102,-38,130],focus:"quad glute",under:line(-76,145,6,3,7,far)+pad(-2,3,55,3)+(i?pad(-44,90,-16,101):pad(-66,125,-38,136))})));


// Use an SVG document per diagram, avoiding collisions with the apps' global icon styles.
const escape=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
function render(key,index=null){
  const guide=guides[key], all=guide.frames;
  const frames=index===null?all:[all[index]];
  const n=frames.length, cols=n>4?Math.ceil(n/2):n, rows=Math.ceil(n/cols);
  const W=360, cell=W/cols;
  const row=rows>1?97:Math.round(Math.max(100,Math.min(index===null?160:325,Math.max(...frames.map(f=>f.box[3]/f.box[2]))*(cell-8)+24)));
  const H=row*rows+42;
  function text(x,y,label,size,color=ink,weight=700){
    return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" fill="'+color+'" font-weight="'+weight+'">'+escape(label)+'</text>';
  }
  let art="";
  frames.forEach(({label,box:[x,y,w,h],svg},i)=>{
    const col=i%cols, left=cell*col, top=row*Math.floor(i/cols), cx=left+cell/2;
    const z=Math.min((cell-9)/w,(row-22)/h);
    const ox=cx-(x+w/2)*z, oy=top+20+(row-22+h*z)/2+y*z;
    const ground=y<=0&&y>=-5?line(left+9,oy,left+cell-9,oy,1.3,"#b5c7ce"):"";
    const title=(n>2?(i+1)+"  ":"")+label;
    art+='<clipPath id="crop'+i+'">'+rect(left,top+17,cell,row-17,"white",0)+'</clipPath>'+
      '<g clip-path="url(#crop'+i+')">'+ground+g('translate('+ox+' '+oy+') scale('+z+' '+(-z)+')',svg)+'</g>'+
      text(cx,top+14,title,Math.min(n>3?10:12,cell*1.7/title.length),teal);
    if(col>0)art+=line(left,top+23,left,top+row-7,1,"#e0e9eb")+rot(left,top+row/2+5,0,dot(0,0,9,"#e1eeec")+path("M-4 0H4M1 -3L4 0L1 3","none",teal,1.8));
  });
  const title=guide.mode+" · "+guide.area;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="'+2*H+'" viewBox="0 0 360 '+H+'" stroke-linecap="round" stroke-linejoin="round" font-family="Arial,sans-serif">'+
    '<defs><linearGradient id="shirt"><stop stop-color="#b3c5d3"/><stop offset="1" stop-color="#edf3f7"/></linearGradient></defs>'+
    rect(0,0,360,H,"#f8fafb",0)+art+rect(0,H-40,W,40,"#fff0e9",0)+
    text(180,H-24,title,Math.min(14,605/title.length),"#ac3518",700)+text(180,H-8,guide.cue,Math.min(12.8,642/guide.cue.length),ink,600)+'</svg>';
}
function src(key,index=null){
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(render(key,index));
}


// Shoulders, arms and pulling
add("neck_rotation","Kaklas ir mentės","Pasuk galvą į abi puses. Tada suvesk mentes.",
  [frame("Pasuk galvą",[-50,95,100,92],{front:true,look:1,focus:"neck",over:arrow(-25,171,-12,178)}),
   frame("Suvesk mentes",[-50,95,100,92],{back:true,focus:"scap",over:arrow(-37,139,-10,139)+arrow(37,139,10,139)})],zone);
add("wall_slides","Mentės ir pečiai","Nugara prie sienos. Slink dilbiais aukštyn.",
  pair([-68,78,136,140],i=>({front:true,...both(i?[34,172,26,201]:[47,147,47,177]),focus:"delt",
    under:rect(-58,83,116,128,"#e0e9ee"),over:i?arrow(52,151,46,192):""}),["W prie sienos","Slink aukštyn"]),zone);
add("serratus","Priekinis dantytasis","Veidu į sieną. Stumk dilbius pirmyn ir aukštyn.",
  pair([-35,76,108,140],i=>({...side,s:i?[12,145]:[1,147],a:i?[36,163,36,193]:[31,139,36,169],focus:"serr",under:wall(40,208),
    over:i?arrow(9,161,29,186):""}),["Dilbiai į sieną","Stumk ir slink"]));
const prone={back:true,focus:"scap",...sym([10,50,12,8,14,3])};
add("prone_ytw","Vidurinė ir apatinė trapecija","Gulėk ant pilvo. Kelk rankas, nykščiai aukštyn.",
  ["Y","T","W"].map((label,i)=>frame(label,[-86,66,172,142],{...prone,...both([[37,170,57,192],[47,147,77,147],[40,127,59,149]][i])})));
add("reverse_snow_angels","Raumenys aplink mentes","Gulėk ant pilvo. Vesk rankas lanku virš galvos.",
  pair([-86,66,172,154],i=>({...prone,...both(i?[23,177,28,207]:[24,118,29,88]),over:i?arrow(57,105,42,188,-52):""})));
add("band_external_rotation","Peties išoriniai rotatoriai","Alkūnė prie šono. Suk tik dilbį į išorę.",
  pair([-89,88,157,101],i=>({front:true,a0:[-19,117,-26,90],a1:[20,117,i?48:0,117],focus:"cuff1",
    over:stand(-76,139)+band(-76,117,i?48:0,117)+dot(20,117,3,ink)+(i?arrow(11,102,45,103,10):"")}),["Alkūnė 90°","Suk į išorę"]));
add("supinating_curl","Bicepsas","Alkūnė ties šonu. Keldamas pasuk delną į viršų.",
  pair([-37,66,116,125],i=>({...side,s:[16,144],a:i?[-1,119,25,136,63]:[-1,119,1,89,0],focus:"bi",
    over:i?arrow(22,92,42,126,-12):""}),["Nuleisk","Pasuk delną"]));
add("hammer_curl","Žastinis raumuo ir bicepsas","Delnai vienas į kitą. Liemuo nejuda.",
  pair([-29,70,100,119],i=>({...side,a:i?[0,117,26,132,"end"]:[0,117,5,87,"end"],focus:"bi fore",over:i?arrow(23,89,42,125,-14):""}),["Neutraliai","Lenk alkūnę"]));
add("overhead_triceps","Tricepsai","Vienas hantelis abiem rankomis. Žastai prie ausų.",
  pair([-63,87,122,142],i=>({...side,a:i?[-2,177,-4,207,90]:[-2,177,-27,160,90],focus:"tri",over:i?arrow(-42,169,-17,209,15):""}),["Už galvos","Tiesk alkūnes"]));
add("triceps_kickback","Tricepsai","Žastas prie liemens. Tiesk alkūnę atgal.",
  pair(above(146,164),i=>({...hinge(1,false),a0:[58,84,66,55],a1:i?[5,103,-25,100,0]:[5,103,3,73,0],
    under:stand(66,52),focus:"tri",over:i?arrow(-16,69,-41,95,10):""})));
add("half_kneeling_press","Petys ir tricepsas","Vienas kelis ant žemės. Ranką tiesk virš peties.",
  pair(above(180,135),i=>({...knee,l0:kneeUp,a0:[26,88,43,62],a1:i?[0,133,0,163,"end"]:[20,83,20,113,"end"],focus:"delt1 tri1",over:i?arrow(22,124,22,157):""})));
add("lateral_raise","Vidurinė deltinių dalis","Kelk į šonus iki pečių. Alkūnės minkštos.",
  pair(above(188,194),i=>({front:true,...both(i?[47,147,76,143,"end"]:[21,117,26,88,"end"]),focus:"delt",over:i?arrow(55,92,81,125,-11):""})));
add("db_halo","Pečių juosta","Lėtai vesk hantelį aplink galvą. Liemuo stabilus.",
  ["Priekyje","Šone","Už galvos"].map((label,i)=>frame(label,[-62,85,124,122],{front:i!==2,back:i===2,focus:"delt",
    a0:[[-31,123,-6,139],[-7,148,19,168],[-35,169,-6,164]][i],a1:[[31,123,6,139],[45,146,30,168],[35,169,6,164]][i],
    over:weight(...[[0,139],[25,168],[0,164]][i])})),zone);
add("db_windmill","Įstrižiniai pilvo raumenys","Klubus stumk į šoną. Svoris virš peties.",
  pair(above(225,181),i=>({...widePose,h:[i?18:0,84],s:i?[-24,116]:[0,137],sh1:i?[-14,129]:[17,137],sh0:i?[-34,103]:[-17,137],
    a1:i?[-14,159,-14,189,0]:[17,167,17,197,0],a0:i?[-43,75,-49,46]:[-25,108,-34,80],focus:"side delt1",over:i?arrow(30,99,59,95):""})));
const bar=pad(-51,213,51,213);
function pull(i,scap=false,assist=true){
  const y=147+(i?(scap?7:57):0), h=y-53;
  return {back:true,h:[0,h],s:[0,y],...both(i&&!scap?[40,184,22,213]:[20,181,22,213]),
    ...sym(assist?[10,h-44,16,h-42,21,h-39]:[10,h-44,10,h-85,14,h-90]),focus:scap?"scap":"lat scap",under:bar+
      (assist?line(-41,1,-41,175,4,far)+pad(-39,h-52,18,h-52):""),
    over:scap?arrow(-33,y+4,-33,y-16)+arrow(33,y+4,33,y-16):arrow(49,113,49,157)};
}
add("pullup","Platieji nugaros raumenys","Keliai ant atramos. Smakras virš skersinio.",
  pair(above(241,121),i=>pull(i),["Su pagalba","Prisitrauk"]));
add("negative_pullup","Platieji nugaros raumenys","Nuo viršaus lėtai leiskis žemyn.",
  pair(above(241,121),i=>({...pull(!i,false,false),over:arrow(48,157,48,113)}),["Viršuje","Leiskis"]));
const bike={h:[0,84],s:[32,126],l0:[18,44,40,9,53,5],l1:[44,78,24,46,38,43],a:[47,99,72,86],a0:[],focus:"quad",
  under:line(-16,3,84,3,5,far)+line(0,77,34,27,6,far)+line(34,27,71,82,6,far)+line(71,82,76,3,5,far)+line(31,27,0,3,6,far)+pad(-12,73,9,73)+pad(60,82,80,82)+dot(34,27,23,ink)+dot(34,27,16,far)+line(46,8,29,40,4,ink)};
add("cardio_bike","Šlaunys","Mink tolygiai. Pečiai atpalaiduoti.",still("Dviratis",above(167,142,30),bike));
add("warmup","Mentės","Po dviračio nuleisk mentes. Alkūnės tiesios.",
  [frame("Dviratis",above(167,142,30),bike),...pair([-60,92,120,143],i=>pull(i,true,false),["Kabėk","Nuleisk"])],zone);
add("one_arm_db_row","Platusis nugaros raumuo","Remkis į suolą. Alkūnę trauk link klubo.",
  pair(above(122,161,24),i=>({h:[0,92],s:[53,96],l0:[0,49,-41,49,-52,47],l1:[-12,50,-21,8,-9,3],
    a0:[75,77,70,47],a1:i?[28,113,21,84,0]:[53,66,53,36,0],focus:"lat",under:bench(-6,86,43),over:i?arrow(56,58,32,78):""})));
add("chest_supported_row","Nugara tarp menčių","Krūtinė ant suolo. Trauk alkūnes atgal.",
  pair(above(149,164),i=>({...side,h:[0,71],s:[41,105],l:[-29,39,-59,8,-45,3],
    a:i?[12,100,22,72,0]:[41,75,41,45,0],focus:"scap lat",
    under:stand(21,62)+pad(-6,50,49,95),over:i?arrow(48,67,30,89):""})));
function face(i,trx){
  const x=trx?(i?-14:-54):0,y=trx?(i?145:137):147;
  const hand=i?[x+12,y+18]:[x+55,y+(trx?24:3)];
  return {h:[x*.62,y*.64],s:[x,y],l0:[],l1:[x*.32,y*.33,0,8,15,3],
    a0:i?[x-11,y+2,x+7,y+20]:[x+26,y+(trx?16:7),hand[0],hand[1]+4],a1:i?[x+29,y-4,...hand]:[x+28,y+(trx?12:0),...hand],
    focus:"delt scap",under:stand(65,trx?218:178)+band(65,trx?218:163,...hand)+band(65,trx?213:159,hand[0]-5,hand[1]+4),
    over:i?arrow(x+61,y-8,x+22,y+5):""};
}
add("trx","Užpakalinė pečių dalis","Išlaikyk kūną tiesų. Trauk rankenas prie smilkinių.",
  pair(above(225,175,-10),i=>face(i,true),["Atsilošk","Trauk"]));
add("facepull_external_rotation","Užpakalinė pečių dalis","Alkūnės plačiai. Delnai abipus veido.",
  [frame("Guma akių lygyje",[-39,82,139,111],face(0,false)),frame("Iš priekio",[-73,82,146,111],
    {front:true,...both([46,147,28,170]),focus:"delt",over:band(-28,170,0,154)+band(28,170,0,154)+arrow(38,162,28,184,-6)})]);


// Support, presses and the seven checkpoints of the get-up
const plank={...side,h:[0,40],s:[50,59],l:[-41,25,-81,12,-73,3],a:[50,32,50,4],focus:"abs"};
add("handstand","Pečiai ir pilvo raumenys","Spausk grindis. Šonkauliai lieka pritraukti.",
  still("Atrama prie sienos",above(225,122),{...side,h:[0,117],s:[0,64],l:[-2,159,-7,202,-16,209],a:[0,34,0,4],focus:"delt abs",under:wall(-21,218),over:arrow(21,46,21,10),turn:7}));
add("close_grip_pushups","Tricepsai ir krūtinė","Delnai ant stabilių hantelių. Alkūnės arti liemens.",
  pair([-95,-3,191,113],i=>({...plank,h:i?[0,21]:[0,46],s:i?[52,28]:[49,66],l:i?[-43,16,-86,12,-77,3]:plank.l,
    a:i?[26,14,52,8,"end"]:[50,38,52,8,"end"],focus:"tri pec",over:i?arrow(83,67,83,36):""})));
const dog={...side,h:[0,79],s:[40,45],l:[-32,49,-49,10,-32,4],a:[62,24,84,4],focus:"ham lat",head:-28};
add("pike_pushups","Pečiai ir tricepsai","Klubai aukštai. Galvą leisk priešais delnus.",
  pair([-70,-3,173,111],i=>({...dog,h:i?[18,68]:[0,79],s:i?[57,29]:[40,45],l:i?[-23,48,-48,11,-33,4]:dog.l,
    a:i?[41,8,69,4]:[59,24,69,4],focus:"delt tri",over:i?arrow(91,56,91,23):""})));
function loaded(p){
  const [x,y]=p.s;
  return {...p,a1:[x,y+30,x,y+60,0],focus:"delt1 side"};
}
const getup=[
  loaded({...lying,l0:straight,l1:bent,a0:[-33,5,-11,4]}),
  loaded({h:[0,11],s:[-45,37],l0:straight,l1:bent,a0:[-47,5,-17,4]}),
  loaded({h:[0,11],s:[-27,57],l0:straight,l1:bent,a0:[-45,33,-53,4]}),
  loaded({h:[0,41],s:[-45,62],l0:[42,24,82,8,91,6],l1:[41,52,46,8,60,3],a0:[-49,34,-53,4]}),
  loaded({h:[0,50],s:[-48,62],l0:[-7,6,-45,6,-58,4],l1:kneeUp,a0:[-51,33,-53,4]}),
  loaded({...knee,l0:knee.l,l1:kneeUp,a0:[13,76,15,46]}),
  loaded({h:[0,94],s:[0,147],l0:[-6,50,-7,8,7,3],l1:[6,50,7,8,21,3],a0:[16,122,16,92]})
];
add("turkish_getup","Petys ir liemuo","Svoris visada virš peties. Grįžk atbuline seka.",
  getup.map((p,i)=>frame(["Gulėk","Alkūnė","Delnas","Tiltas","Koja po savimi","Klūpėk","Atsistok"][i],
    [[-92,-3,197,92],[-85,-3,191,118],[-71,-3,177,139],[-86,-3,191,141],[-91,-3,164,141],above(182,144),above(225,118)][i],p)));

// Timed yoga. Tabletop shares the old "catcow" data key but is a neutral hold.
add("tabletop","Stuburas","Delnai po pečiais. Keliai po klubais.",
  still("Neutrali nugara",[-68,-3,174,103],{...table,s:[53,54],a:[53,29,53,4],focus:"spine"}),zone);
add("catcow","Stuburas","Įkvėpk atverdamas krūtinę. Iškvėpk apvalindamas.",
  pair([-70,-3,174,103],i=>({...table,curve:i?-25:14,head:i?-48:42,turn:i?9:-8,focus:"spine",
    over:i?arrow(25,75,25,95):arrow(25,30,25,15)}),["Įkvėpk","Iškvėpk"]),zone);
add("downward","Nugara ir šlaunų galas","Stumk klubus aukštyn. Kelius gali sulenkti.",
  still("Ilga nugara",above(122,196,10),dog,arrow(-9,90,-21,108)),stretch);
add("plank","Pilvo raumenys","Pečiai virš riešų. Kūnas vienoje linijoje.",
  still("Aukšta lenta",above(99,212),plank));
const lowered={...side,h:[0,13],s:[52,17],l:[-43,6,-84,5,-96,3],a:[24,9,54,4],focus:"tri pec",head:8};
add("lower","Tricepsai ir krūtinė","Keliai ant žemės. Alkūnės prie liemens.",
  pair(above(88,201,-7),i=>i?lowered:{...lowered,h:[0,30],s:[45,58],a:[49,32,54,4]},["Nuleisk kelius","Lenk alkūnes"]));
add("cobra","Nugaros tiesiamieji","Dubuo ant žemės. Alkūnės lieka sulenktos.",
  pair(above(85,201,-7),i=>({...lowered,h:[0,10],s:i?[47,34]:[53,13],a:i?[20,19,45,4]:[24,8,45,4],
    curve:i?9:0,head:i?15:0,focus:"spine",over:i?arrow(89,18,87,46):""}),["Ant pilvo","Žemai kilstelk"]));
const lunge={h:[0,43],s:[0,96],l0:[-25,6,-67,5,-80,3],l1:[43,50,43,8,58,3],a0:[],a1:[23,77,45,56],focus:"",over:dot(-5,38,5,hot)};
add("lungeL","Dešinio klubo priekis","Kairė pėda priekyje. Dešinys kelis ant žemės.",
  still("Kairė priekyje",above(138,170,-11),flip(figure(lunge))),stretch);
mirror("lungeR","lungeL","Kairio klubo priekis","Dešinė pėda priekyje. Kairys kelis ant žemės.");
add("hinge","Šlaunų galas","Lenkis iš klubų. Keliai minkšti.",
  still("Lenkis pirmyn",above(120,156,10),{...side,h:[-15,84],s:[27,52],l:[6,46,-7,8,6,3],a:[18,27,17,4],focus:"ham",head:-12}),stretch);
add("mountain","Laikysena","Paskirstyk svorį abiem pėdoms. Pečiai laisvi.",
  still("Stovėk tiesiai",above(190,122),{front:true,focus:"abs"}),zone);
const restPose={...side,h:[-22,22],s:[30,17],a:[58,5,88,4],turn:-6,l:[18,6,-24,5,-36,3],focus:"lat",head:-9};
add("child","Nugara","Sėsk link kulnų. Rankas tiesk pirmyn.",
  still("Ilsėkis",above(72,157,24),restPose,arrow(-11,44,-37,37)),stretch);
add("puppy","Nugara ir pečiai","Klubai virš kelių. Krūtinę leisk žemyn.",
  still("Tieskis pirmyn",above(86,187,17),{...table,s:[40,19],a:[69,12,98,4],head:29,turn:-7,focus:"lat"},arrow(72,29,97,26)),stretch);
add("threadL","Viršutinė nugaros dalis","Kairę ranką slysk po dešine. Petys leidžiasi.",
  pair([-86,-64,172,173],i=>({back:true,h:[0,0],s:[0,51],...sym([18,-18,18,-43,18,-56]),focus:"scap",
    a0:i?[11,37,41,33]:[-26,37,-33,61],a1:i?[26,39,29,70]:[24,65,28,95],over:i?arrow(-18,20,45,20):""}),["Iš viršaus","Kairė po dešine"]),stretch);
mirror("threadR","threadL",null,"Dešinę ranką slysk po kaire. Petys leidžiasi.");
add("adductorL","Kairės šlaunies vidus","Kairė koja į šoną. Klubai slenka atgal.",
  pair([-116,-37,177,161],i=>({back:true,h:[0,i?17:33],s:[0,i?69:85],l1:[14,8,14,-16,13,-30],l0:[-50,i?13:24,-92,10,-104,10],
    a0:[-25,i?90:99,-29,116],a1:[25,i?90:99,29,116],focus:"inner0",over:i?arrow(40,58,40,21):""}),["Iš viršaus","Klubai atgal"]),stretch);
mirror("adductorR","adductorL","Dešinės šlaunies vidus","Dešinė koja į šoną. Klubai slenka atgal.");
add("halfSplitL","Kairės šlaunies galas","Kairį kulną laikyk ant žemės. Klubus stumk atgal.",
  still("Kairė priekyje",above(119,163,-13),flip(figure({...knee,l0:knee.l,l1:[39,28,77,8,78,22],s:[49,71],a:[49,41,43,12],focus:"ham1"})+arrow(-5,70,-38,70))),stretch);
mirror("halfSplitR","halfSplitL","Dešinės šlaunies galas","Dešinį kulną laikyk ant žemės. Klubus stumk atgal.");
add("twistL","Krūtininė nugaros dalis","Kairė koja priekyje. Kairė ranka kyla aukštyn.",
  still("Kairė priekyje",above(158,194,-6),{...lunge,front:true,s:[44,68],sh0:[42,54],sh1:[46,82],a0:[38,29,34,4],a1:[46,112,46,142],focus:"side",over:"",look:1},arrow(83,75,69,125,-14)),zone);
mirror("twistR","twistL",null,"Dešinė koja priekyje. Dešinė ranka kyla aukštyn.");
add("kneechest","Juosmens sritis","Pritrauk kelius švelniai. Galva lieka ant žemės.",
  still("Keliai prie krūtinės",above(81,156,-27),{...lying,l:[-28,45,12,62,26,62],a:[-47,40,-18,47],focus:"spine"},arrow(7,38,-14,32)),stretch);
const supine={front:true,h:[0,0],s:[0,53],...both([24,24,29,-5])};
add("butterfly","Vidinės šlaunų pusės","Suglausk padus. Leisk keliams nusileisti į šonus.",
  still("Gulint · iš viršaus",[-83,-64,166,156],{...supine,...sym([46,-23,5,-43,4,-55]),focus:"inner"},arrow(48,-6,69,-18)+arrow(-48,-6,-69,-18)),stretch);
add("figureL","Kairysis sėdmuo","Kairė kulkšnis ant dešinės šlaunies virš kelio.",
  still("Gulint · iš viršaus",[-77,-77,154,172],{...supine,l0:[-21,-34,-22,-55,-22,-67],l1:[27,-22,-18,-26,-30,-24],focus:"",over:dot(9,1,7,hot)+arrow(23,-42,-13,-43)}),stretch);
mirror("figureR","figureL","Dešinysis sėdmuo","Dešinė kulkšnis ant kairės šlaunies virš kelio.");
add("supineTwistL","Liemens šonas","Keliai į kairę. Abu pečiai lieka ant žemės.",
  still("Gulint · iš viršaus",[-89,-80,178,174],{...supine,...both([47,53,77,53]),l0:[30,-24,4,-59,1,-70],l1:[43,-16,17,-51,14,-62],focus:"side"},arrow(-32,-26,24,-33,-18)),stretch);
mirror("supineTwistR","supineTwistL",null,"Keliai į dešinę. Abu pečiai lieka ant žemės.");
add("yoga_flow_a","Stuburas ir klubai","Judėk lėtai. Kvėpuok tolygiai.",
  [guides.catcow.frames[0],guides.downward.frames[0],guides.lungeL.frames[0],guides.lungeR.frames[0],guides.cobra.frames[1]],zone);
add("yoga_flow_b","Stuburas ir pečiai","Judėk lėtai. Kvėpuok tolygiai.",
  [guides.threadL.frames[1],guides.threadR.frames[1],guides.puppy.frames[0]],zone);


add("suitcase_march","Šoniniai liemens raumenys","Svoris vienoje rankoje. Kelk priešingą kelį.",
  pair(above(190,138),i=>({front:true,a0:[-23,117,-28,87,0],a1:[24,117,36,93],
    l1:i?[24,92,24,49,38,47]:[13,50,13,8,24,3],focus:"side",over:i?arrow(48,64,48,96):""}),["Stovėk tiesiai","Kelk kelį"]));
// Public API. Resolve the specific movement before a generic, sometimes shared, imageKey.
add("seated_knee_lift","Klubo lenkiamieji","Sėdėk tiesiai. Kelk vieną sulenktą koją.",
  pair(above(146,143,23),i=>({h:[0,54],s:[0,107],l0:[43,53,43,8,56,3],l1:i?[37,78,32,34,46,29]:[40,53,39,8,55,3],
    a:[-12,80,-12,50],a0:[],focus:"flex",under:bench(-16,47,45),over:i?arrow(58,54,58,81):""})));
const names={
  "supine hamstring stretch":"hamstring_stretch","neck rotation + scapular retraction":"neck_rotation",
  "single-leg glute bridge":"glute_bridge","serratus wall slides":"serratus","db lying triceps extension":"lying_triceps",
  "hand-supported split squat":"split_squat","knee-supported side plank hold":"side_hold","side plank hold":"side_hold",
  "stairmaster":"stairs","trx face pull":"trx","bike warm-up + scapular pull-ups":"warmup",
  "warrior ii — right":"warrior_right","extended side angle — right":"angle_right",
  "one-arm bench-supported row":"one_arm_db_row","face pull su guma":"facepull_external_rotation",
  "db overhead triceps extension":"overhead_triceps","strict db curl":"supinating_curl",
  "extra db hammer curl":"hammer_curl","extra close-grip db floor press":"floor_press",
  "zone 2 cycling":"cardio_bike","assisted pull-ups — strength":"pullup","assisted pull-ups — volume":"pullup"
};
function keyFor(item,fallback){
  if(!item||item.type==="rest")return null;
  if(item.pose)return item.name==="Tabletop"?"tabletop":guides[item.pose]?.key;
  const title=String(item.title||"").toLowerCase().trim().replace(/ \(gym day\)$/,"");
  const key=names[title]||item.imageKey||fallback;
  return guides[key]?.key||null;
}
function description(key){
  const g=guides[key];
  return [g.frames.map(f=>f.label).join(" → "),g.mode+" · "+g.area,g.cue].join(". ");
}
function button(item,cls="tech-card",fallback){
  const k=keyFor(item,fallback);
  if(!k)return "";
  const title=escape(item.title||item.name);
  return '<button type="button" class="'+cls+'" data-guide="'+k+'" data-name="'+title+'" aria-label="Padidinti. '+title+'. '+escape(description(k))+'"><img class="tech-image" src="'+src(k)+'" alt="'+escape(description(k))+'"></button>';
}
function links(step,fallback){
  const list=step.parts|| (step.segments?.some(p=>p.pose)?step.segments:[step]);
  const seen=new Set();
  return list.map(item=>{
    const k=keyFor(item,fallback);
    if(!k||seen.has(k))return "";
    seen.add(k);
    const title=escape(item.title||item.name);
    return '<button class="tech-link" type="button" data-guide="'+k+'" data-name="'+title+'">'+(list.length===1?"Rodyti judesį":title)+' ↗</button>';
  }).join("");
}
const phaseHints={
  turkish_getup:[
    "Sulenk koją toje pusėje, kurioje laikai hantelį. Kitą ranką ištiesk įstrižai ant grindų.",
    "Atsispirk sulenkta koja ir persiversk ant priešingo dilbio.",
    "Ištiesk atraminę ranką. Delnas remiasi į grindis.",
    "Remkis delnu ir sulenktos kojos pėda. Pakelk dubenį.",
    "Tiesią koją perkelk po dubeniu. Kelį padėk ant žemės.",
    "Pakelk atraminę ranką nuo grindų ir išsitiesk į pusiau klūpimą padėtį.",
    "Atsispirk priekine pėda ir atsistok. Grįžk per tas pačias padėtis atvirkščia tvarka."
  ],
  chin_tucks:["Pakaušį atremk į plonai sulankstytą rankšluostį. Atpalaiduok žandikaulį.","Vos linktelk lyg sakydamas „taip“. Pakaušis lieka vietoje."],
  copenhagen_short:["Ant suolo remiasi viršutinės kojos kelis, o ant grindų – dilbis po petimi.","Spausk kelį į suolą. Pečiai, dubuo ir viršutinis kelis sudaro tiesią liniją."],
  sideplank_leg_raise:["Apatinę alkūnę laikyk po petimi. Remkis apatiniu keliu.","Išlaikyk dubenį vietoje. Tiesią viršutinę koją kelk iki klubo aukščio."],
  hip_airplanes:["Viena ranka laikykis atramos. Atraminis kelis truputį sulenktas.","Lėtai suk dubenį aplink atraminės kojos klubą. Kelis ir pėda lieka nukreipti pirmyn."],
  prone_ytw:["Gulėk veidu žemyn. Tiesk rankas įstrižai pirmyn, nykščiai aukštyn.","Tiesk rankas į šonus ir truputį pakelk. Pečiai toli nuo ausų.","Sulenk alkūnes ir trauk jas link šonų. Nelaikyk galvos pakeltos."],
  band_march:["Atramine pėda prispausk gumą prie grindų. Kilpa apjuosia kitos pėdos priekį.","Kelį kelk iki klubo aukščio. Išlaikyk 2 s ir lėtai nuleisk."],
  reverse_crunch:["Kelius sulenk stačiu kampu. Rankos ant kilimėlio.","Iškvėpdamas priartink dubenį prie šonkaulių. Nuo kilimėlio pakyla kryžkaulis."],
  hammer_curl:["Nykščiai nukreipti į priekį, delnai į šlaunis.","Nykščiai kyla pirmi, delnai visą laiką atsukti vienas į kitą."],
  supinating_curl:["Lengvai pasvirk pirmyn. Alkūnė truputį už liemens.","Lenk ranką ir suk delną į viršų. Lėtai grįžk per 3 s."],
  warmup:["4 min lengvai mink dviratį.","Suimk skersinį. Laikyk rankas tiesias.","Nuleisk pečius nuo ausų. Kūnas vos pakyla. Išlaikyk 2–3 s."],
  serratus:["Atsistok veidu į sieną. Dilbiais švelniai spausk sieną.","Slink dilbiais aukštyn. Viršuje 2 s stumk sieną nuo savęs ir neįlenk juosmens."],
  seated_straight_leg_lift:["Atsisėsk tiesiai, delnai šalia klubų. Vieną pėdą laikyk greta žemos kliūties.","Ištiesęs kelį perkelk vieną pėdą per kliūtį. Kita koja lieka ant grindų."],
  overhead_triceps:["Vieną hantelį laikyk abiem rankomis. Žastai šalia ausų.","Tiesk alkūnes nekeisdamas žastų padėties."],
  lying_triceps:["Gulint abu hanteliai virš pečių. Riešai tiesūs.","Lėtai lenk abi alkūnes, hantelius leisk kaktos link. Žastai išlieka vertikalūs."]
};
function open(key,title){
  const guide=guides[key]; if(!guide)return;
  const dlg=document.createElement("dialog");
  dlg.className="tech-viewer";
  dlg.setAttribute("aria-label",title);
  dlg.innerHTML='<header><strong></strong><button type="button" aria-label="Uždaryti">✕</button></header>'+
    '<img><p class="tech-hint"></p><footer><button type="button" aria-label="Ankstesnė fazė">←</button><span aria-live="polite"></span><button type="button" aria-label="Kita fazė">→</button></footer>';
  dlg.querySelector("strong").textContent=title;
  const [close,prev,next]=dlg.querySelectorAll("button"),img=dlg.querySelector("img");
  const count=guide.frames.length;
  let idx=0;
  function show(n){
    idx=(n+count)%count;
    img.src=src(key,idx);
    dlg.querySelector(".tech-hint").textContent=phaseHints[key]?.[idx]||"";
    img.alt=guide.frames[idx].label+". "+guide.area+". "+guide.cue;
    dlg.querySelector("span").textContent=(idx+1)+" / "+count+" · "+guide.frames[idx].label;
  }
  if(count===1)dlg.querySelector("footer").hidden=true;
  close.onclick=()=>dlg.close();
  dlg.onclose=()=>dlg.remove();
  dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
  prev.onclick=()=>show(idx-1);
  next.onclick=()=>show(idx+1);
  dlg.onkeydown=e=>{
    if(e.key==="ArrowLeft")prev.click();
    if(e.key==="ArrowRight")next.click();
  };
  let startX;
  img.ontouchstart=e=>{startX=e.touches[0].clientX};
  img.ontouchend=e=>{
    const delta=e.changedTouches[0].clientX-startX;
    if(Math.abs(delta)>48)show(idx-Math.sign(delta));
  };
  document.body.append(dlg); show(0); dlg.showModal();
}
document.addEventListener("click",event=>{
  const btn=event.target.closest("[data-guide]");
  if(btn)open(btn.dataset.guide,btn.dataset.name);
});
window.Technique={keyFor,src,button,links,open,description,guides};
window.v26StageMarkup=stage=>'<div class="v26-pose-head"><strong>'+escape(stage.name)+'</strong><span>Technika</span></div>'+
  button(stage,"v32-photo-wrap tech-card")+'<p class="v26-pose-cue">'+escape(stage.cue)+'</p>';
})();
