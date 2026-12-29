/* Photo guides shared by the timer, gym log, classic app and technique gallery.
   Coordinates refer to the unmirrored source. Left/right always mean the athlete's side. */
(() => {
"use strict";
const base = new URL("assets/",document.currentScript.src);
const guides = Object.create(null);
const escape=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
function guide(key,mode,area,cue){
  guides[key]={key,mode,area,cue,frames:[]};
}
guide("breathing", "Zona", "Šonkauliai ir dubens dugnas", "Įkvėpk į šonus. Iškvėpęs atsipalaiduok.");
guide("chin_tucks", "Dirba", "Gilieji kaklo lenkiamieji", "Lengvai linktelk. Pakaušis lieka ant atramos.");
guide("ab_wheel", "Dirba", "Pilvo raumenys", "Riedėk tik tiek, kiek išlaikai stabilų juosmenį.");
guide("reverse_crunch", "Dirba", "Pilvo raumenys", "Užriesk dubenį. Kojų neįsiūbuok.");
guide("glute_bridge", "Dirba", "Atraminės kojos sėdmuo", "Spausk kulnu. Kelk dubenį iki tiesios linijos.");
guide("hamstring_stretch", "Tempiama", "Šlaunies galas", "Diržas ant pėdos. Kita koja lieka ant grindų.");
guide("seated_straight_leg_lift", "Dirba", "Klubo lenkiamieji", "Kelk vieną tiesią koją per žemą kliūtį.");
guide("tuck_lsit", "Dirba", "Pilvas ir klubų lenkiamieji", "Spausk blokus. Pakelk dubenį ir abi pėdas.");
guide("deadbug_heeltaps", "Dirba", "Pilvo raumenys", "Nuleisk vieną kulną, išlaikyk liemenį stabilų.");
guide("pullover_deadbug", "Dirba", "Pilvo raumenys", "Leisk hantelį atgal ir tiesk vieną koją.");
guide("floor_press", "Dirba", "Tricepsai ir krūtinė", "Žastai paliečia grindis. Spausk virš krūtinės.");
guide("lying_triceps", "Dirba", "Tricepsai", "Žastai vietoje. Lenk tik alkūnes ir vėl ištiesk.");
guide("sideplank_leg_raise", "Dirba", "Šoninis sėdmens raumuo", "Apatinis kelis remiasi. Juda viršutinė koja.");
guide("side_hold", "Dirba", "Įstrižiniai pilvo raumenys", "Pečius, dubenį ir kelius išlaikyk vienoje linijoje.");
guide("copenhagen_short", "Dirba", "Viršutinės šlaunies vidus", "Remkis viršutiniu keliu. Dubenį kelk aukštyn.");
guide("adductor_raise", "Dirba", "Apatinės šlaunies vidus", "Viršutinė pėda priešais. Kelk apatinę koją.");
guide("open_book", "Zona", "Krūtininė nugaros dalis", "Keliai kartu. Žvilgsniu sek viršutinę ranką.");
guide("bear_plank_drag", "Dirba", "Pilvo raumenys", "Keliai vos pakelti. Trauk po savimi nesukdamas klubų.");
guide("split_squat_v2", "Dirba", "Priekinės kojos keturgalvis", "Priekinis kulnas žemėje. Galinis pakeltas.");
guide("split_squat", "Dirba", "Priekinės kojos keturgalvis", "Laikykis atramos. Kelis juda pėdos kryptimi.");
guide("ankle_rocks", "Zona", "Čiurna", "Keliu siek sienos, kulno nekelk.");
guide("band_march", "Dirba", "Klubo lenkiamieji", "Guma po atramine pėda ir ant kitos pėdos.");
guide("hip_90_90", "Zona", "Klubai", "Abu kelius lėtai perkelk į kitą pusę.");
guide("hip_airplanes", "Dirba", "Atraminės kojos sėdmuo", "Suk dubenį. Atraminis kelis lieka vietoje.");
guide("hamstring_sweeps", "Tempiama", "Priekyje esančios kojos šlaunies galas", "Kulnas ant žemės. Lenkis per klubus.");
guide("goblet_squat", "Dirba", "Keturgalviai ir sėdmenys", "Hantelį laikyk prie krūtinės. Remkis visa pėda.");
guide("chair_pose", "Dirba", "Keturgalviai ir sėdmenys", "Klubai atgal. Tiesk rankas aukštyn.");
guide("thruster", "Dirba", "Kojos ir pečiai", "Stokis iš pritūpimo ir spausk hantelius aukštyn.");
guide("cossack_squat", "Dirba", "Kojos ir vidinė šlaunis", "Vienas kelis lenkiasi. Kita koja lieka tiesi.");
guide("deep_squat_reach", "Zona", "Krūtininė nugaros dalis", "Kulnai lieka ant žemės. Atverk krūtinę.");
guide("goddess_squat", "Dirba", "Keturgalviai ir sėdmenys", "Pėdos į išorę. Keliai seka pėdas.");
guide("warrior_ii", "Dirba", "Kairysis keturgalvis", "Kairė pėda priekyje. Žiūrėk per kairį delną.");
guide("warrior_right", "Dirba", "Dešinysis keturgalvis", "Dešinė pėda priekyje. Žiūrėk per dešinį delną.");
guide("lizardL", "Tempiama", "Dešinio klubo priekis ir kairės kojos vidus", "Kairė pėda priekyje. Abu dilbiai ant grindų.");
guide("lizardR", "Tempiama", "Kairio klubo priekis ir dešinės kojos vidus", "Dešinė pėda priekyje. Abu dilbiai ant grindų.");
guide("seated_fold", "Tempiama", "Užpakalinė šlaunų dalis", "Kojos tiesios. Lenkis per klubus.");
guide("upward_salute", "Zona", "Pečiai ir šonai", "Įkvėpdamas kelk rankas virš galvos. Šonkauliai žemyn.");
guide("half_lift", "Tempiama", "Šlaunų galas ir nugara", "Delnai ant blauzdų. Ištiesk nugarą.");
guide("high_lungeL", "Tempiama", "Dešinio klubo priekis", "Kairė pėda priekyje. Rankos aukštyn, dubuo pirmyn.");
guide("high_lungeR", "Tempiama", "Kairio klubo priekis", "Dešinė pėda priekyje. Rankos aukštyn, dubuo pirmyn.");
guide("side_bendL", "Tempiama", "Dešinys liemens šonas", "Lenkis į kairę. Klubai lieka vietoje.");
guide("side_bendR", "Tempiama", "Kairys liemens šonas", "Lenkis į dešinę. Klubai lieka vietoje.");
guide("reverse_warriorL", "Tempiama", "Kairys liemens šonas", "Kairys kelis sulenktas. Kairė ranka aukštyn ir atgal.");
guide("reverse_warriorR", "Tempiama", "Dešinys liemens šonas", "Dešinys kelis sulenktas. Dešinė ranka aukštyn ir atgal.");
guide("wide_fold", "Tempiama", "Šlaunų galas ir vidus", "Kojos plačiai. Lenkis per klubus.");
guide("extended_side_angle", "Dirba", "Kairė šlaunis ir šonas", "Dilbis ant šlaunies. Kitą ranką tiesk virš galvos.");
guide("angle_right", "Dirba", "Dešinė šlaunis ir šonas", "Dilbis ant šlaunies. Kitą ranką tiesk virš galvos.");
guide("db_rdl", "Dirba", "Šlaunų galas ir sėdmenys", "Stumk klubus atgal. Svoriai arti kojų.");
guide("single_leg_rdl", "Dirba", "Atraminės šlaunies galas", "Ištiesk kitą koją atgal. Dubuo lygus.");
guide("low_stepups", "Dirba", "Keturgalvis ir sėdmuo", "Atsistok ant pakylos visa pėda.");
guide("stairs", "Dirba", "Keturgalviai ir sėdmenys", "Statyk pėdą ant pakopos. Nesiremk svoriu į rankas.");
guide("leg_extension", "Dirba", "Keturgalviai", "Keliai ties sukimosi ašimi. Tiesk per kelius.");
guide("seated_ham_curl", "Dirba", "Šlaunų galas", "Volelis už blauzdų. Trauk kulnus žemyn.");
guide("back_extension", "Dirba", "Sėdmenys ir šlaunų galas", "Lenkis per klubus. Kilk iki tiesios linijos.");
guide("leg_press", "Dirba", "Keturgalviai ir sėdmenys", "Leisk iki patogaus gylio. Dubuo lieka atramoje.");
guide("hack_squat", "Dirba", "Keturgalviai ir sėdmenys", "Nugara prie atramos. Stumk visa pėda.");
guide("neck_rotation", "Zona", "Kaklas ir mentės", "Pasuk galvą į abi puses. Tada suvesk mentes.");
guide("wall_slides", "Zona", "Mentės ir pečiai", "Nugara prie sienos. Slink dilbiais aukštyn.");
guide("serratus", "Dirba", "Priekinis dantytasis", "Veidu į sieną. Stumk dilbius pirmyn ir aukštyn.");
guide("prone_ytw", "Dirba", "Vidurinė ir apatinė trapecija", "Gulėk ant pilvo. Kelk rankas, nykščiai aukštyn.");
guide("reverse_snow_angels", "Dirba", "Raumenys aplink mentes", "Gulėk ant pilvo. Vesk rankas lanku virš galvos.");
guide("band_external_rotation", "Dirba", "Peties išoriniai rotatoriai", "Alkūnė prie šono. Suk tik dilbį į išorę.");
guide("supinating_curl", "Dirba", "Bicepsas", "Alkūnė ties šonu. Keldamas pasuk delną į viršų.");
guide("hammer_curl", "Dirba", "Žastinis raumuo ir bicepsas", "Delnai vienas į kitą. Liemuo nejuda.");
guide("overhead_triceps", "Dirba", "Tricepsai", "Vienas hantelis abiem rankomis. Žastai prie ausų.");
guide("triceps_kickback", "Dirba", "Tricepsai", "Žastas prie liemens. Tiesk alkūnę atgal.");
guide("half_kneeling_press", "Dirba", "Petys ir tricepsas", "Vienas kelis ant žemės. Ranką tiesk virš peties.");
guide("lateral_raise", "Dirba", "Vidurinė deltinių dalis", "Kelk į šonus iki pečių. Alkūnės minkštos.");
guide("db_halo", "Zona", "Pečių juosta", "Lėtai vesk hantelį aplink galvą. Liemuo stabilus.");
guide("db_windmill", "Dirba", "Įstrižiniai pilvo raumenys", "Klubus stumk į šoną. Svoris virš peties.");
guide("pullup", "Dirba", "Platieji nugaros raumenys", "Keliai ant atramos. Smakras virš skersinio.");
guide("negative_pullup", "Dirba", "Platieji nugaros raumenys", "Nuo viršaus lėtai leiskis žemyn.");
guide("cardio_bike", "Dirba", "Šlaunys", "Mink tolygiai. Pečiai atpalaiduoti.");
guide("warmup", "Zona", "Mentės", "Po dviračio nuleisk mentes. Alkūnės tiesios.");
guide("one_arm_db_row", "Dirba", "Platusis nugaros raumuo", "Remkis į suolą. Alkūnę trauk link klubo.");
guide("chest_supported_row", "Dirba", "Nugara tarp menčių", "Krūtinė ant suolo. Trauk alkūnes atgal.");
guide("trx", "Dirba", "Užpakalinė pečių dalis", "Išlaikyk kūną tiesų. Trauk rankenas prie smilkinių.");
guide("facepull_external_rotation", "Dirba", "Užpakalinė pečių dalis", "Alkūnės plačiai. Delnai abipus veido.");
guide("handstand", "Dirba", "Pečiai ir pilvo raumenys", "Spausk grindis. Šonkauliai lieka pritraukti.");
guide("close_grip_pushups", "Dirba", "Tricepsai ir krūtinė", "Delnai ant stabilių hantelių. Alkūnės arti liemens.");
guide("pike_pushups", "Dirba", "Pečiai ir tricepsai", "Klubai aukštai. Galvą leisk priešais delnus.");
guide("turkish_getup", "Dirba", "Petys ir liemuo", "Svoris visada virš peties. Grįžk atbuline seka.");
guide("tabletop", "Zona", "Stuburas", "Delnai po pečiais. Keliai po klubais.");
guide("catcow", "Zona", "Stuburas", "Įkvėpdamas atverk krūtinę. Iškvėpdamas suapvalink nugarą.");
guide("downward", "Tempiama", "Nugara ir šlaunų galas", "Stumk klubus aukštyn. Kelius gali sulenkti.");
guide("plank", "Dirba", "Pilvo raumenys", "Pečiai virš riešų. Kūnas vienoje linijoje.");
guide("lower", "Dirba", "Tricepsai ir krūtinė", "Keliai ant žemės. Alkūnės prie liemens.");
guide("cobra", "Dirba", "Nugaros tiesiamieji", "Dubuo ant žemės. Alkūnės lieka sulenktos.");
guide("lungeL", "Tempiama", "Dešinio klubo priekis", "Kairė pėda priekyje. Dešinys kelis ant žemės.");
guide("lungeR", "Tempiama", "Kairio klubo priekis", "Dešinė pėda priekyje. Kairys kelis ant žemės.");
guide("hinge", "Tempiama", "Užpakalinė šlaunų dalis", "Lenkis iš klubų. Keliai minkšti.");
guide("mountain", "Zona", "Laikysena", "Paskirstyk svorį abiem pėdoms. Pečiai laisvi.");
guide("child", "Tempiama", "Nugara", "Sėsk link kulnų. Rankas tiesk pirmyn.");
guide("puppy", "Tempiama", "Nugara ir pečiai", "Klubai virš kelių. Krūtinę leisk žemyn.");
guide("threadL", "Tempiama", "Viršutinė nugaros dalis", "Kairę ranką slysk po dešine. Petys leidžiasi.");
guide("threadR", "Tempiama", "Viršutinė nugaros dalis", "Dešinę ranką slysk po kaire. Petys leidžiasi.");
guide("adductorL", "Tempiama", "Kairės šlaunies vidus", "Kairė koja į šoną. Klubai slenka atgal.");
guide("adductorR", "Tempiama", "Dešinės šlaunies vidus", "Dešinė koja į šoną. Klubai slenka atgal.");
guide("halfSplitL", "Tempiama", "Kairės šlaunies galas", "Kairį kulną laikyk ant žemės. Klubus stumk atgal.");
guide("halfSplitR", "Tempiama", "Dešinės šlaunies galas", "Dešinį kulną laikyk ant žemės. Klubus stumk atgal.");
guide("twistL", "Zona", "Krūtininė nugaros dalis", "Kairė koja priekyje. Kairė ranka kyla aukštyn.");
guide("twistR", "Zona", "Krūtininė nugaros dalis", "Dešinė koja priekyje. Dešinė ranka kyla aukštyn.");
guide("kneechest", "Tempiama", "Juosmens sritis", "Pritrauk kelius švelniai. Galva lieka ant žemės.");
guide("butterfly", "Tempiama", "Vidinės šlaunų pusės", "Suglausk padus. Leisk keliams nusileisti į šonus.");
guide("figureL", "Tempiama", "Kairysis sėdmuo", "Kairė kulkšnis ant dešinės šlaunies virš kelio.");
guide("figureR", "Tempiama", "Dešinysis sėdmuo", "Dešinė kulkšnis ant kairės šlaunies virš kelio.");
guide("supineTwistL", "Tempiama", "Liemens šonas", "Keliai į kairę. Abu pečiai lieka ant žemės.");
guide("supineTwistR", "Tempiama", "Liemens šonas", "Keliai į dešinę. Abu pečiai lieka ant žemės.");
guide("yoga_flow_a", "Zona", "Stuburas ir klubai", "Judėk lėtai. Kvėpuok tolygiai.");
guide("yoga_flow_b", "Zona", "Stuburas ir pečiai", "Judėk lėtai. Kvėpuok tolygiai.");
guide("suitcase_march", "Dirba", "Šoniniai liemens raumenys", "Svoris vienoje rankoje. Kelk priešingą kelį.");
guide("seated_knee_lift", "Dirba", "Klubo lenkiamieji", "Sėdėk tiesiai. Kelk vieną sulenktą koją.");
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
// Each frame has a crop, focus (x, y, optional radii and rotation) and numbered technique cues.
const sheets = {floor:[1536,1024],supine:[1536,1024],stretch:[1254,1254],gym:[1254,1254],fixes:[1536,1024],getup:[1536,1024]};
function photo(file,box,focus,...pins){
  const size=sheets[file]||[280,158];
  return {file:(sheets[file]?"poses/":"exercises/")+file+".webp",size,box,focus,pins};
}
function set(key,frames,labels,main=frames.length-1){
  const g=guides[key];
  g.frames=frames.map((frame,i)=>({...frame,label:labels[i]}));
  g.main=main;
}
function single(k,frame,label="Padėtis"){set(k,[frame],[label])}
function pair(k,edge,a,b,labels=["Pradžia","Judesys"]){
  const [end,start]=edge;
  const [top,h]=({breathing:[43,97],ab_wheel:[5,140],floor_press:[32,107],reverse_crunch:[30,116],
    bear_plank_drag:[16,131],chest_supported_row:[10,144],open_book:[7,133]})[k]||[0,158];
  set(k,[photo(k,[0,top,end,h],...a),photo(k,[start,top,280-start,h],...b)],labels);
}
function mirror(to,from,replace=s=>s){
  const {frames,main}=guides[from];
  guides[to].main=main;
  guides[to].frames=frames.map(f=>({...f,flip:!f.flip,pins:f.pins.map(([x,y,t])=>[x,y,replace(t)])}));
}
pair("wall_slides",[124,152],
 [[56,49],[35,52,"Sulenk alkūnes ir atremk dilbius į sieną."],[71,79,"Išlaikyk šonkaulius virš dubens."]],
 [[219,48],[233,25,"Slink rankomis aukštyn tiek, kiek patogu."],[209,78,"Neišriesk juosmens."]],["W prie sienos","Slink aukštyn"]);
pair("ab_wheel",[104,105],
 [[46,70,11,14],[45,109,"Remkis keliais."],[75,117,"Ratuką laikyk po pečiais."]],
 [[188,88,21,11,-16],[154,89,"Išlaikyk dubenį stabilų."],[258,116,"Riedėk pirmyn tik tol, kol neįlinksta juosmuo."]],["Klūpėk","Riedėk pirmyn"]);
pair("ankle_rocks",[127,131],
 [[93,127],[51,142,"Galinį kelį padėk ant žemės."],[96,141,"Priekinę pėdą laikyk tiesiai."]],
 [[236,128],[256,95,"Keliu siek sienos pėdos kryptimi."],[230,141,"Priekinio kulno nekelk."]],["Atsiklaupk","Kelis pirmyn"]);
pair("back_extension",[127,149],
 [[53,73],[57,83,"Atramos kraštas turi būti žemiau klubų linkio."],[93,49,"Laikyk kaklą vienoje linijoje su nugara."]],
 [[198,79,15,9,-45],[191,81,"Kilimą pradėk tiesdamas klubus."],[238,42,"Sustok, kai liemuo sutaps su kojų linija."]],["Pasilenk","Išsitiesk"]);
pair("band_external_rotation",[120,145],
 [[62,43],[62,60,"Alkūnę priglausk prie liemens."],[82,61,"Sulenk ranką stačiu kampu."]],
 [[230,42],[236,61,"Alkūnė lieka prie šono."],[246,59,"Pasuk dilbį į išorę, riešą išlaikyk tiesų."]],["Įtempk gumą","Suk į išorę"]);
pair("bear_plank_drag",[140,145],
 [[63,66],[37,93,"Vos pakelk kelius nuo grindų."],[110,124,"Hantelį padėk prie vienos rankos."]],
 [[208,66],[188,62,"Dubuo lieka lygiagretus grindims."],[221,113,"Priešinga ranka pertrauk hantelį po savimi."]]);
pair("breathing",[132,143],
 [[58,96,12,10],[62,98,"Delnais pajusk, kaip šonkauliai plečiasi į šonus."],[22,92,"Atpalaiduok kaklą."]],
 [[199,97,12,10],[202,98,"Lėtai iškvėpk. Neįtempk pečių."],[229,108,"Po švelnaus dubens dugno įtempimo visiškai atsipalaiduok."]],["Įkvėpk","Iškvėpk"]);
single("cardio_bike",photo("cardio_bike",[52,0,171,158],[113,84,12,7,36],[100,69,"Sėdėk stabiliai."],[177,57,"Rankenos nespausk. Nuleisk pečius."]));
single("chair_pose",photo("chair_pose",[56,0,168,158],[121,97,14,9,24],[109,92,"Klubus stumk atgal."],[130,145,"Svorį paskirstyk per visą pėdą."]));
pair("chest_supported_row",[128,153],
 [[73,51],[84,61,"Krūtine remkis į suolą."],[83,118,"Leisk rankoms laisvai nusvirti."]],
 [[211,46],[192,48,"Trauk alkūnes atgal."],[233,58,"Krūtinės neatkelk nuo suolo."]],["Nuleisk hantelius","Trauk atgal"]);
pair("cossack_squat",[122,141],
 [[60,89],[68,70,"Liemenį išlaikyk ilgą."],[22,138,"Pėdas statyk plačiai."]],
 [[190,114,15,7,-24],[249,106,"Sulenk kelį pėdos kryptimi."],[158,133,"Kitą koją palik tiesią."]],["Plačiai","Svoris į šoną"]);
pair("deep_squat_reach",[128,145],
 [[63,69],[72,80,"Delnus suglausk prieš krūtinę."],[51,138,"Kulnai lieka ant grindų."]],
 [[208,80],[190,48,"Tiesk ranką aukštyn ir sek ją žvilgsniu."],[205,114,"Išlaikyk klubus žemai."]],["Pritūpk","Atverk krūtinę"]);
pair("facepull_external_rotation",[137,154],
 [[27,38],[76,37,"Laikyk gumą akių lygyje."],[26,77,"Neatsilošk."]],
 [[193,34],[157,38,"Alkūnes vesk plačiai."],[191,21,"Trauk gumą link veido, plaštakos prie smilkinių."]]);
pair("floor_press",[139,146],
 [[47,107],[41,116,"Žastais lengvai paliesk grindis."],[40,84,"Laikyk riešus virš alkūnių."]],
 [[180,89],[188,52,"Spausk hantelius virš krūtinės."],[219,111,"Klubų nekelk."]],["Nuleisk","Spausk"]);
single("goddess_squat",photo("goddess_squat",[29,0,222,158],[106,95,17,9],[190,96,"Kelius nukreipk ten pat, kur pėdas."],[142,64,"Išlaikyk liemenį vertikalų."]));
pair("half_kneeling_press",[131,144],
 [[53,57],[56,134,"Vieną kelį padėk ant žemės."],[51,48,"Hantelį laikyk ties petimi."]],
 [[191,59],[191,12,"Spausk hantelį tiesiai virš peties."],[208,82,"Neatsilošk ir neišriesk juosmens."]],["Klūpėk","Spausk aukštyn"]);
pair("hammer_curl",[120,150],
 [[61,56],[60,88,"Delnus atsuk į šlaunis."],[72,61,"Liemenį laikyk ramiai."]],
 [[183,54],[181,63,"Alkūnes laikyk prie šonų."],[190,42,"Kelk nykščiais į viršų, dilbių nesuk."]]);
pair("hamstring_sweeps",[124,151],
 [[71,105,6,12,-32],[98,138,"Remkis priekiniu kulnu, pirštus pakelk."],[52,94,"Atraminį kelį šiek tiek sulenk."]],
 [[193,101,12,6,40],[181,83,"Lenkis per klubus išlaikydamas ilgą nugarą."],[218,120,"Rankomis brauk link pakeltų pirštų."]]);
single("handstand",photo("handstand",[60,0,155,158],[135,104],[115,147,"Aktyviai stumk grindis nuo savęs."],[140,12,"Pėdomis lengvai remkis į sieną."]));
pair("hip_90_90",[136,148],
 [[61,113],[62,114,"Sėdėk aukštai, rankomis gali remtis už savęs."],[120,109,"Abu kelius sulenk maždaug stačiu kampu."]],
 [[194,114],[202,98,"Nesuk pečių kartu su keliais."],[247,119,"Abu kelius lėtai perkelk į kitą pusę."]],["Viena pusė","Kita pusė"]);
pair("hip_airplanes",[133,146],
 [[46,65],[116,81,"Viena ranka laikykis atramos."],[49,92,"Atraminį kelį laikyk šiek tiek sulenktą."]],
 [[198,60],[198,62,"Atsuk dubenį į šoną aplink atraminį klubą."],[201,95,"Kelį ir pėdą išlaikyk nukreiptus pirmyn."]],["Užverk klubus","Atverk dubenį"]);
pair("leg_extension",[116,142],
 [[62,85],[82,85,"Kelius sulygiuok su treniruoklio sukimosi ašimi."],[85,122,"Volelis remiasi virš čiurnų."]],
 [[208,85,16,8],[182,88,"Neatkelk dubens nuo sėdynės."],[244,86,"Lėtai ištiesk kojas ir kontroliuok grįžimą."]],["Sulenk","Tiesk kelius"]);
pair("one_arm_db_row",[130,147],
 [[67,55],[109,96,"Delnu remkis į suolą."],[69,116,"Leisk rankai nusvirti."]],
 [[209,46],[192,40,"Trauk alkūnę link klubo."],[228,45,"Nesuk liemens į šoną."]]);
pair("open_book",[130,146],
 [[79,93],[48,99,"Gulėk ant šono suglaudęs kelius."],[103,122,"Ištiesk rankas prieš save."]],
 [[218,92],[186,99,"Kelius laikyk kartu ant grindų."],[242,27,"Sek ranką žvilgsniu ir atverk krūtinę."]],["Ant šono","Atverk ranką"]);
pair("overhead_triceps",[120,150],
 [[62,39],[74,28,"Hantelį laikyk abiem rankomis už galvos."],[62,47,"Žastai šalia ausų."]],
 [[185,39],[187,24,"Tiesk tik alkūnes."],[196,75,"Neišriesk juosmens."]],["Už galvos","Tiesk rankas"]);
pair("reverse_crunch",[134,150],
 [[67,99],[81,61,"Kelius ir klubus sulenk stačiu kampu."],[22,104,"Galvą palik ant grindų."]],
 [[207,99],[225,98,"Iškvėpdamas truputį pakelk kryžkaulį."],[234,60,"Kojų neįsiūbuok."]],["Keliai virš klubų","Užriesk dubenį"]);
pair("seated_ham_curl",[129,147],
 [[71,98],[77,78,"Šlaunis prilaiko viršutinė atrama."],[104,109,"Volelis už blauzdų virš kulnų."]],
 [[207,96],[180,86,"Dubuo lieka ant sėdynės."],[212,135,"Trauk kulnus žemyn ir lėtai grįžk."]],["Ištiesk","Lenk kelius"]);
for(const k of ["split_squat","split_squat_v2"]){
  const short=k.endsWith("v2");
  pair(k,[126,148],[[69,93],[95,76,"Viena ranka laikykis tvirtos atramos."],[31,133,short?"Ženk trumpą žingsnį atgal.":"Galinį kulną pakelk."]],
    [[short?211:216,98],[229,101,"Kelis juda pėdos kryptimi."],[short?215:222,141,"Priekinio kulno nekelk."]],["Pasiruošk","Leiskis"]);
}
pair("supinating_curl",[124,151],
 [[60,60],[58,79,"Nuleisk hantelius kontroliuodamas judesį."],[74,66,"Nesiūbuok liemeniu."]],
 [[183,56],[183,63,"Alkūnė lieka šalia liemens."],[188,42,"Keldamas pasuk delną į viršų."]]);
pair("tuck_lsit",[135,146],
 [[69,90],[52,124,"Delnais spausk stabilias atramas."],[83,91,"Pritrauk kelius."]],
 [[200,85],[193,105,"Atkelk dubenį nuo žemės."],[231,116,"Abi pėdas laikyk ore."]]);
single("warrior_ii",photo("warrior_ii",[17,0,244,158],[168,91,16,8],[184,94,"Priekinį kelį kreipk pėdos kryptimi."],[220,35,"Žiūrėk per priekinį delną."]));
mirror("warrior_right","warrior_ii");
// Single-pose yoga photos (280×158 coordinates).
single("half_lift",photo("yoga_half_lift",[0,0,280,158],[120,39,22,10,-10],[111,100,"Delnai ant blauzdų, keliai minkšti."],[164,34,"Ištiesk nugarą, kaklas ilgas."]),"Pusiau pakilk");
single("high_lungeL",photo("yoga_high_lunge",[0,0,280,158],[150,109,13,9,-30],[131,18,"Rankos aukštyn, pečiai nuo ausų."],[125,142,"Galinį kelį atremk, dubenį leisk pirmyn."]));
mirror("high_lungeR","high_lungeL");
single("upward_salute",photo("yoga_upward_salute",[0,0,280,158],[139,57,13,10],[127,13,"Rankos aukštyn."],[150,144,"Svoris abiem pėdoms."]),"Rankos aukštyn");
single("side_bendL",photo("yoga_side_bend",[0,0,280,158],[120,59,8,15,18],[158,11,"Tiesk ranką lanku virš galvos."],[123,82,"Klubai lieka virš pėdų."]));
mirror("side_bendR","side_bendL");
single("reverse_warriorL",photo("yoga_reverse_warrior",[0,0,280,158],[149,68,9,16,-22],[119,14,"Priekinė ranka kyla aukštyn ir atgal."],[192,99,"Priekinis kelis lieka sulenktas virš čiurnos."]));
mirror("reverse_warriorR","reverse_warriorL");
single("wide_fold",photo("yoga_wide_fold",[0,0,280,158],[140,24,26,11],[140,34,"Lenkis per klubus, nugara ilga."],[112,141,"Delnai ant grindų po pečiais."]));
const floor=(...args)=>photo("floor",...args);
const mat=(...args)=>photo("supine",...args);
const pose=(...args)=>photo("stretch",...args);
const gym=(...args)=>photo("gym",...args);
const detail=(...args)=>photo("fixes",...args);
const table=floor([28,12,460,327],[282,141],[366,309,"Delnai po pečiais."],[237,294,"Keliai po klubais."]);
single("tabletop",table,"Neutrali nugara");
set("catcow",[
 floor([1041,5,488,333],[1294,162,50,27],[1271,170,"Švelniai įgaubk nugarą."],[1351,145,"Stumk krūtinę pirmyn."]),
 floor([521,25,484,310],[776,118,52,30],[780,96,"Lėtai apvalink nugarą."],[905,137,"Švelniai nuleisk smakrą."])
],["Įkvėpk","Iškvėpk"]);
single("downward",floor([16,360,485,300],[158,494,23,48,35],[201,413,"Klubus kelk aukštyn ir atgal."],[417,621,"Stumk grindis delnais ir ilgink nugarą."]));
single("plank",floor([515,353,506,305],[801,493,45,24,-14],[877,473,"Pečiai virš riešų."],[741,514,"Laikyk dubenį vienoje linijoje su pečiais ir pėdomis."]));
single("lower",floor([1026,443,502,240],[1334,547,32,19,-13],[1181,610,"Nuleisk kelius ant grindų."],[1311,558,"Sulenk alkūnes arti liemens ir lėtai leisk krūtinę."]),"Leisk krūtinę");
single("cobra",floor([7,725,491,268],[320,874,33,18,-22],[261,918,"Dubuo lieka ant grindų."],[308,896,"Alkūnės sulenktos. Krūtinę kilstelk tik šiek tiek."]));
single("puppy",floor([520,732,494,253],[749,867,46,22,32],[656,803,"Klubai lieka virš kelių."],[942,939,"Tiesk delnus į priekį, krūtinę leisk žemyn."]));
single("child",floor([1026,751,492,234],[1182,840,56,28],[1118,852,"Sėsk link kulnų."],[1452,944,"Ištiesk rankas ir atpalaiduok kaklą."]));
single("lungeL",pose([4,28,398,381],[207,269],[198,361,"Galinį kelį atremk į grindis."],[294,249,"Priekinį kelį laikyk virš čiurnos."]));
mirror("lungeR","lungeL");
single("lizardL",photo("yoga_lizard",[0,0,280,158],[110,100,14,9,-25],[80,111,"Galinį kelį atremk į grindis."],[171,130,"Abu dilbius nuleisk ant grindų priekinės pėdos vidinėje pusėje."]));
mirror("lizardR","lizardL");
single("seated_fold",photo("yoga_seated_fold",[0,0,280,158],[127,130,23,7],[105,80,"Lenkis per klubus, nugara ilga."],[159,126,"Keliai gali būti šiek tiek sulenkti."]));

guide("kickstand_rdl","Dirba","Sėdmenys ir užpakalinė šlaunies dalis","Svoris ant priekinės kojos. Galinė padeda išlaikyti pusiausvyrą.");
pair("kickstand_rdl",[126,148],
  [[66,83,10,14],[80,143,"Priekinė pėda visa remiasi į grindis."],[36,133,"Galinį kulną pakelk."]],
  [[189,83,11,14],[193,71,"Stumk klubus atgal, nugara tiesi."],[210,110,"Hantelius leisk arti blauzdos."]]);
guide("external_rotation_90","Dirba","Peties išoriniai rotatoriai","Žastą išlaikyk pečių aukštyje.");
pair("external_rotation_90",[129,149],
  [[63,35,7,7],[55,35,"Dilbis nukreiptas pirmyn."],[65,36,"Žastą laikyk horizontaliai."]],
  [[198,35,7,7],[184,35,"Alkūnė lieka pečių aukštyje."],[186,14,"Pasuk dilbį aukštyn ir palaikyk 3 s."]]);
guide("block_pass","Judrumas","Pečiai ir mentės","Perduok kaladėlę už nugaros, tada sukeisk rankas.");
pair("block_pass",[126,148],
  [[59,37,9,10],[74,26,"Nuleisk kaladėlę už galvos."],[69,57,"Kita ranka siek iš apačios."]],
  [[194,42,10,10],[206,38,"Viršutine ranka leisk kaladėlę žemyn."],[205,55,"Perimk ją netempdamas peties per jėgą."]]);
guide("fire_hydrant_extension","Dirba","Šoniniai sėdmenų raumenys","Keldamas koją į šoną išlaikyk dubenį lygų.");
pair("fire_hydrant_extension",[119,137],
  [[56,73,9,9],[31,77,"Sulenktą kelį kelk į šoną."],[72,119,"Delnus laikyk po pečiais."]],
  [[206,71,10,9],[170,68,"Ištiesk koją į šoną klubo aukštyje."],[213,70,"Nepasuk dubens."]]);
single("halfSplitL",pose([423,78,380,334],[654,317,31,16,24],[533,257,"Stumk dubenį atgal."],[750,357,"Priekinis kulnas ant grindų, pirštai aukštyn."]));
mirror("halfSplitR","halfSplitL");
single("twistR",pose([839,0,410,413],[1076,206],[1158,376,"Delnu remkis šalia priekinės pėdos."],[1094,66,"Atverk krūtinę ir tiesk tos pačios pusės ranką į viršų."]));
mirror("twistL","twistR");
single("adductorL",pose([15,441,396,358],[253,661,35,16,29],[294,681,"Vieną koją ištiesk į šoną."],[142,644,"Lėtai stumk klubus atgal."]));
mirror("adductorR","adductorL");
guides.warmup.area="Šlaunys ir mentės";
guides.threadR.cue="Slink dešine ranka po kaire. Suk krūtinę į kairę ir leisk dešinį petį link grindų.";
guides.threadL.cue="Slink kaire ranka po dešine. Suk krūtinę į dešinę ir leisk kairį petį link grindų.";
for(const k of ["threadL","threadR"]){guides[k].mode="Tempiama";guides[k].area="Peties galas ir tarpumentis"}
set("threadR",[table,pose([422,471,404,333],[632,576,54,34,14],[519,599,"Kairę ranką tiesk pirmyn."],[713,624,"Laikyk klubus virš kelių."],[510,692,"Dešinį delną atsuk aukštyn."])],["Keturiomis","Dešinė po kaire"]);
mirror("threadL","threadR",s=>s.replace("Kairę","Dešinę").replace("Dešinį","Kairį"));
guides.threadL.frames[1].label="Kairė po dešine";
single("hinge",pose([859,424,360,390],[982,630,18,29,-17],[965,569,"Stumk klubus atgal ir lenkis pirmyn."],[1000,655,"Kelių neužrakink."]));
single("mountain",pose([20,840,382,413],[202,989],[180,951,"Atpalaiduok pečius."],[208,1212,"Svorį paskirstyk abiem pėdoms."]));
set("serratus",[pose([447,842,371,412],[611,971],[665,978,"Atsiremk į sieną abiem dilbiais."],[607,1032,"Šonkaulius išlaikyk virš dubens."]),
 pose([841,837,408,417],[1034,963],[1086,918,"Slink dilbiais aukštyn ir švelniai stumk sieną."],[1028,1031,"Neišriesk juosmens."])],["Atsiremk","Stumk ir slink"]);
single("kneechest",mat([15,62,467,265],[281,268],[105,254,"Galvą palik ant grindų."],[256,139,"Švelniai pritrauk kelius prie krūtinės."]));
single("butterfly",mat([539,4,451,337],[705,242,30,18],[768,302,"Suglausk padus."],[871,232,"Leisk keliams nusileisti į šonus savo svoriu."]));
single("figureR",mat([1040,5,476,332],[1246,192],[1364,143,"Kulkšnį uždėk ant priešingos šlaunies virš kelio."],[1223,134,"Kelį atverk į šoną jo nespausdamas."]));
mirror("figureL","figureR");
single("supineTwistL",mat([8,345,493,336],[228,505],[198,451,"Abu pečiai lieka ant grindų."],[326,589,"Suglaustus kelius leisk į šoną tiek, kiek patogu."]));
mirror("supineTwistR","supineTwistL");
single("glute_bridge",mat([517,348,483,326],[780,556],[907,621,"Tvirtai spausk atraminį kulną."],[766,533,"Kelk dubenį išlaikydamas abu klubus viename aukštyje."]));
single("side_hold",mat([1045,347,477,327],[1324,530],[1428,616,"Alkūnė po petimi."],[1239,539,"Laikyk pečius, dubenį ir kelius vienoje linijoje."]));
single("hamstring_stretch",mat([5,688,494,327],[266,874,19,37],[247,734,"Apjuosk pėdą diržu arba rankšluosčiu."],[416,950,"Kitą koją palik ant grindų."]));
single("chin_tucks",mat([1065,704,456,319],[1300,882,25,16,-24],[1144,924,"Pakaušį palik ant plonos atramos."],[1314,844,"Vos linktelk lyg sakydamas „taip“. Atpalaiduok žandikaulį."]),"Lengvas linktelėjimas");
single("trx",gym([10,0,400,415],[160,123],[137,112,"Trauk rankenas prie smilkinių, alkūnės plačiai."],[209,212,"Kūną išlaikyk tiesų."]));
single("pullup",gym([839,0,412,417],[1002,148,19,33],[1043,285,"Abiem keliais remkis į judančią atramą."],[1044,69,"Trauk alkūnes žemyn. Leistis skirk 3 sekundes."]));
single("stairs",gym([14,417,395,415],[180,588],[214,689,"Pėdą statyk ant pakopos."],[262,553,"Rankomis tik lengvai prisilaikyk."]));
single("neck_rotation",gym([440,419,377,415],[616,484],[651,460,"Lėtai suk galvą į abi puses, pečiai nejuda."],[612,528,"Grąžink galvą į centrą ir švelniai suvesk mentes."]));
set("warmup",[guides.cardio_bike.frames[0],gym([843,421,403,411],[1042,553,34,21],[1007,501,"Alkūnes palik tiesias."],[1064,548,"Nuleisk pečius nuo ausų. Išlaikyk 2–3 sekundes."])],["4 min dviračiu","Nuleisk mentes"]);
single("copenhagen_short",gym([419,909,412,293],[546,1056,32,17],[493,1047,"Viršutinį kelį atremk į tvirtą suolą."],[611,1067,"Spausk kelį žemyn ir kelk dubenį."]));
single("sideplank_leg_raise",gym([838,917,414,284],[1054,1064],[995,1135,"Remkis apatiniu keliu ir dilbiu."],[889,1032,"Tiesią viršutinę koją kelk iki klubo aukščio."]));
single("seated_straight_leg_lift",detail([28,36,455,474],[203,336],[222,365,"Kelk tiesią koją per žemą kliūtį."],[331,436,"Kitos kojos kulnas lieka ant grindų."]));
single("band_march",detail([533,0,469,492],[746,212],[801,322,"Gumos kilpa turi apjuosti keliamos pėdos priekį."],[740,444,"Kitą gumos galą prispausk atramine pėda."]));
set("lying_triceps",[guides.floor_press.frames[1],detail([1026,166,509,292],[1224,294,17,30],[1220,266,"Žastus išlaikyk vertikalius."],[1134,294,"Lenk alkūnes ir leisk hantelius abipus galvos."])],["Hanteliai virš pečių","Lenk alkūnes"]);
set("prone_ytw",[
 detail([8,512,496,512],[261,679,42,37],[158,565,"Tiesk rankas įstrižai į priekį."],[251,606,"Kaklą laikyk ilgą."]),
 detail([527,512,482,512],[767,660,43,32],[619,648,"Rankas tiesk į šonus."],[789,662,"Švelniai suvesk mentes."]),
 detail([1040,512,484,512],[1280,664,42,33],[1202,665,"Sulenk alkūnes ir trauk jas link šonų."],[1327,639,"Laikyk pečius toliau nuo ausų."])
],["Y","T","W"],0);
set("turkish_getup",[
 photo("turkish_getup",[1,54,94,104],[29,112],[28,74,"Svorį laikyk virš peties."],[59,109,"Sulenk koją toje pusėje, kurioje laikai hantelį."]),
 photo("getup",[523,43,484,450],[796,253],[901,393,"Pasiremk priešingu dilbiu."],[618,398,"Atsispirk sulenkta koja."]),
 photo("getup",[1034,19,498,465],[1290,232],[1430,415,"Ištiesk atraminę ranką."],[1278,104,"Svorį išlaikyk vertikaliai."]),
 photo("getup",[10,518,492,504],[297,708],[393,938,"Remkis delnu ir sulenktos kojos pėda."],[234,800,"Pakelk dubenį, kad po juo liktų vietos kojai."]),
 photo("getup",[528,516,474,502],[770,706],[742,927,"Perkelk tiesią koją po dubeniu ir pastatyk kelį."],[898,949,"Delną kol kas palik ant grindų."]),
 photo("getup",[1040,515,483,506],[1233,700],[1299,955,"Pasiremk keliu ir pakelk liemenį."],[1248,559,"Išlaikyk svorį virš peties."]),
 photo("turkish_getup",[213,0,67,158],[233,42],[236,133,"Atsispirk priekine pėda ir atsistok."],[233,18,"Grįžk per tas pačias padėtis atvirkščia tvarka."])
],["Atsigulk","Dilbis","Delnas","Tiltas","Kelias po dubeniu","Pusiau klūpomis","Atsistok"],4);

guides.turkish_getup.frames[0].flip=true;
// Some saved sessions still refer to the older two-position compositions.
const archive={
  deadbug_heeltaps:[[207,108],[202,115,"Neleisk juosmeniui išsiriesti."],[265,115,"Lėtai paliesk grindis kulnu."]],
  pullover_deadbug:[[189,108],[136,94,"Hantelį leisk tik iki patogios ribos."],[254,102,"Tiesk vieną koją."]],
  adductor_raise:[[195,100],[201,114,"Remkis viršutine pėda."],[159,99,"Kelk tiesią apatinę koją."]],
  goblet_squat:[[184,103],[204,84,"Hantelis arti krūtinės."],[181,141,"Remkis visa pėda."]],
  thruster:[[58,113],[77,83,"Hanteliai ties pečiais."],[186,21,"Stodamasis spausk svorius virš galvos."]],
  extended_side_angle:[[169,99],[179,100,"Priekinės rankos dilbiu remkis į šlaunį."],[207,15,"Kitą ranką tiesk virš galvos."]],
  db_rdl:[[178,96],[177,71,"Stumk klubus atgal."],[194,118,"Laikyk svorį arti blauzdų."]],
  single_leg_rdl:[[197,92],[195,72,"Klubus laikyk viename aukštyje."],[149,69,"Kitą koją tiesk atgal."]],
  low_stepups:[[76,87],[91,126,"Visą pėdą dėk ant pakylos."],[192,43,"Išsitiesk ant atraminės kojos."]],
  leg_press:[[203,90],[80,118,"Neatkelk dubens."],[237,66,"Stumk platformą visa pėda."]],
  hack_squat:[[207,103],[204,70,"Remkis nugara."],[225,131,"Kulnai prigludę prie platformos."]],
  reverse_snow_angels:[[208,96],[62,99,"Pečiai toli nuo ausų."],[234,117,"Plačiu lanku vesk rankas pirmyn."]],
  triceps_kickback:[[193,45],[201,46,"Žastas lygiagretus liemeniui."],[159,50,"Tiesk alkūnę atgal."]],
  lateral_raise:[[181,32],[172,32,"Rankas kelk iki pečių lygio."],[201,63,"Liemuo lieka tiesus."]],
  db_halo:[[194,39],[188,18,"Vesk svorį aplink galvą."],[200,67,"Išlaikyk liemenį stabilų."]],
  db_windmill:[[202,78],[210,27,"Svoris lieka virš peties."],[193,95,"Klubus stumk į šoną."]],
  negative_pullup:[[65,41],[70,26,"Pradėk virš skersinio."],[208,64,"Lėtai leiskis žemyn."]],
  close_grip_pushups:[[211,93],[222,116,"Remkis į stabilius hantelius."],[206,90,"Alkūnės prie liemens."]],
  pike_pushups:[[218,87],[197,49,"Klubus laikyk aukštai."],[247,105,"Galvą leisk priešais delnus."]],
  yoga_flow_a:[[141,109],[41,75,"Lenkis per klubus."],[147,127,"Atremk galinį kelį."]],
  yoga_flow_b:[[118,55],[51,70,"Suk krūtinę."],[245,64,"Gulėdamas ant šono atverk ranką."]],
  suitcase_march:[[195,59],[177,93,"Laikyk svorį vienoje rankoje."],[208,76,"Kelk priešingą kelį."]],
  seated_knee_lift:[[205,86],[194,41,"Atsisėsk tiesiai."],[227,77,"Pakelk sulenktą koją."]]
};
for(const [k,markers] of Object.entries(archive))single(k,photo(k,[0,0,280,158],...markers));
mirror("angle_right","extended_side_angle");
function src(key,index){
  const g=guides[key];
  return new URL(g.frames[index??g.main].file,base).href;
}
function description(k){
  const g=guides[k];
  return [g.mode+" · "+g.area,g.cue,...g.frames.map(f=>f.label)].join(" ");
}
const oldGutters={};
for(const [name,box] of Object.entries({
  ab_wheel:[105,22],ankle_rocks:[129,22],bear_plank_drag:[127,19],breathing:[130,15],
  cossack_squat:[116,23],floor_press:[127,23],hip_90_90:[125,23],deep_squat_reach:[128,23],
  half_kneeling_press:[128,23],seated_ham_curl:[125,22],tuck_lsit:[126,21],
  reverse_crunch:[132,17],facepull_external_rotation:[140,18],open_book:[129,20],
  split_squat:[129,21],split_squat_v2:[129,21],one_arm_db_row:[129,19],turkish_getup:[93,20]
}))oldGutters["exercises/"+name+".webp"]=box;
let sequence=0;
function view(key,i,expanded=false){
  const g=guides[key],f=g.frames[i];
  const [x,y,w,h]=f.box, [width,height]=f.size;
  const id="heat-"+(++sequence);
  const unit=Math.max(w,h)/320;
  let image='<image href="'+escape(src(key,i))+'" width="'+width+'" height="'+height+'" preserveAspectRatio="none"/>';
  // Hide old directional icons in the gutter of paired studio photos.
  if(width===280){
    const gutter=oldGutters[f.file];
    if(gutter) image+='<rect x="'+gutter[0]+'" y="66" width="'+gutter[1]+'" height="24" fill="#fcf5f3"/>';
  }
  let focus="";
  if(f.focus){
    const [cx,cy,rx=unit*18,ry=unit*20,angle=0]=f.focus;
    focus=`<defs><radialGradient id="${id}"><stop stop-color="#ff9953"/><stop offset=".22" stop-color="#ff5927" stop-opacity=".88"/><stop offset=".56" stop-color="#ff2900" stop-opacity=".72"/><stop offset="1" stop-color="#ff3000" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${cx} ${cy})" fill="url(#${id})"/>`;
  }
  // Position callouts toward the outside of the frame. Keep numbers clear of
  // other targets, the muscle focus and one another, including after a flip.
  const point=([px,py])=>[f.flip?w-px+x:px-x,py-y];
  const taken=f.pins.map(point);
  if(f.focus)taken.push(point(f.focus));
  const pins=expanded?f.pins.map(([px,py],n)=>{
    const [ax,ay]=point([px,py]);
    const choices=[];
    for(const len of [51,69,87]){
      for(let j=0;j<16;j++){
        const theta=Math.PI*j/8;
        const dx=ax+Math.cos(theta)*len*unit,dy=ay+Math.sin(theta)*len*unit;
        if(Math.min(dx,dy,w-dx,h-dy)<14*unit)continue;
        const clearance=Math.min(...taken.map(([u,v])=>Math.hypot(u-dx,v-dy)/unit));
        const score=Math.min(clearance,40)*4+Math.hypot(dx-w/2,dy-h/2)/unit-len*1.1;
        choices.push({dx,dy,score});
      }
    }
    const {dx,dy}=choices.sort((a,b)=>b.score-a.score)[0];
    taken.push([dx,dy]);
    return `<g transform="translate(${dx} ${dy}) scale(${unit})"><path d="M0 0 L${(ax-dx)/unit} ${(ay-dy)/unit}" stroke="white" stroke-width="3.5"/><path d="M0 0 L${(ax-dx)/unit} ${(ay-dy)/unit}" stroke="#066e6a" stroke-width="1.8"/><circle cx="${(ax-dx)/unit}" cy="${(ay-dy)/unit}" r="3" fill="#08716a" stroke="white"/><circle r="11" fill="#006962" stroke="white" stroke-width="1.6"/><text y="4.3" text-anchor="middle" fill="#fff" style="font:bold 13px Arial">${n+1}</text></g>`;
  }).join(""):"";
  return `<svg role="img" aria-label="${escape(f.label+" · "+g.area)}" class="tech-image" viewBox="0 0 ${w} ${h}"><svg width="${w}" height="${h}" overflow="hidden"><g transform="${f.flip?"translate("+w+" 0) scale(-1 1)":""} translate(${-x} ${-y})">${image}${focus}</g>${pins}</svg></svg>`;
}
function area(g){
  return `<span class="tech-zone"><b>${escape(g.mode==="Tempiama"?"Tempimas":g.mode)}</b> ${escape(g.area)}</span>`;
}
function button(item,cls="tech-card",fallback){
  const key=keyFor(item,fallback);
  if(!key)return "";
  const g=guides[key],title=escape(item.title||item.name||key);
  return `<button type="button" class="${cls}" data-guide="${key}" data-name="${title}" aria-label="Technika. ${title}. ${escape(description(key))}">
    ${view(key,g.main)}<span class="tech-strip">${area(g)}<span class="tech-more">${g.frames.length>1?g.frames.length+" fazės":"Technika"}</span></span></button>`;
}
function open(key,title){
  const g=guides[key];if(!g)return;
  const dlg=document.createElement("dialog"),count=g.frames.length;
  dlg.className="tech-viewer";
  dlg.setAttribute("aria-label",title);
  dlg.innerHTML=`<header><strong>${escape(title)}</strong><button type="button" aria-label="Uždaryti">✕</button></header>
    <div class="tech-stage"></div><footer><button type="button" aria-label="Ankstesnė fazė">←</button><span aria-live="polite"></span><button type="button" aria-label="Kita fazė">→</button></footer>
    <div class="tech-info">${area(g)}<p>${escape(g.cue)}</p><ol></ol></div>`;
  const [close,prev,next]=dlg.querySelectorAll("button"),stage=dlg.querySelector(".tech-stage");
  let idx=0;
  function show(n){
    idx=(n+count)%count;
    const f=g.frames[idx];
    stage.innerHTML=view(key,idx,true);
    dlg.querySelector("footer span").textContent=(idx+1)+" / "+count+" · "+f.label;
    dlg.querySelector("ol").innerHTML=f.pins.map((p,j)=>`<li><b>${j+1}</b>${escape(p[2])}</li>`).join("");
  }
  dlg.querySelector("footer").hidden=count===1;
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
  stage.ontouchstart=e=>{startX=e.touches[0].clientX};
  stage.ontouchend=e=>{
    const delta=e.changedTouches[0].clientX-startX;
    if(Math.abs(delta)>48)show(idx-Math.sign(delta));
  };
  document.body.append(dlg); show(key==="threadR"||key==="threadL"?g.main:0); dlg.showModal();
}
document.addEventListener("click",event=>{
  const btn=event.target.closest("[data-guide]");
  if(btn)open(btn.dataset.guide,btn.dataset.name);
});
window.Technique={keyFor,src,button,links,open,description,guides};
window.v26StageMarkup=stage=>'<div class="v26-pose-head"><strong>'+escape(stage.name)+'</strong><span>Technika</span></div>'+
  button(stage,"v32-photo-wrap tech-card")+'<p class="v26-pose-cue">'+escape(stage.cue)+'</p>';
})();
