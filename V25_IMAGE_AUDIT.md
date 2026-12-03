# v25 — treniruočių programa ir iliustracijų auditas

## Tikslas
2026-12-03 v25 struktūra pagal vartotojo pateiktą planą. Pratimų modelis išplečiamas `tier` (T1/T2/T3), `mode` (reps/timed/superset), `workSec`, `restSec`, `comment`, `tags`, `parts`, `transitionSec` ir neprivalomu `imageReview`. Ankstesni žurnalų ir progreso `localStorage` raktai išsaugomi. `v25-runtime.js` veikia po `adaptive.js` ir taiko naujas adaptacijos taisykles.

## Skaičiuojamos trukmės
| Diena | Deklaruota | Blokų suma | Skirtumas |
|---|---:|---:|---:|
| Pirmadienis | 30:00 | 30:00 | 0:00 |
| Antradienis | 28:00 | 27:30 | -0:30 |
| Trečiadienis | 26:00 | 26:00 | 0:00 |
| Ketvirtadienis | 25:45 | 25:45 | 0:00 |
| Penktadienis | 23:30 | 23:30 | 0:00 |
| Šeštadienis | 34:15 | 33:45 | -0:30 |
| Sekmadienis | 19:00 | 19:00 | 0:00 |
| Sporto salė A | 58:00 | 58:00 | 0:00 |
| Sporto salė B | 58:45 | 58:45 | 0:00 |

Blokų trukmės yra orientacinės, skirtos įtraukti darbą, poilsį ir perėjimus; paspaudus „Atlikta“ faktinis laikas gali skirtis. Jei serijos viršija prognozuotą bloką, laikmatis turi leisti užbaigti jas prieš pereinant.

## Serijų tikrinimas
Sporto salėje keturgalviai: Split Squat A 3 + B 3 = 6; Leg Extension A 3 + B 4 = 7; iš viso 13.
Bicepsai tiesiogiai namuose: antradienis 4 + šeštadienis 3 Strict Curl + 3 Hammer Curl = 10.
Tricepsai tiesiogiai namuose: antradienis 4 + ketvirtadienis 3 Floor Press + šeštadienis 3 Lying Triceps = 10.
Prisitraukimai: A 3 + B 4 = 7. TRX Face Pull: A 2 + B 3 = 5 (B – 2 poros su Hamstring Curl ir 1 atskira Face Pull serija).
Seated Straight-Leg Lift: trys dienos × 2 serijos = 6; Copenhagen: du kartai × 2 serijos = 4; Side Plank 2 + 2 = 4; Ab Wheel 2+3+2 = 7; Reverse Crunch 2+2 = 4; Back Extension 2+2 = 4.

## Jogos iliustracijų neatitikimai / patikros būklė
Nekeisti ir netrinti paveikslėlių be vartotojo patvirtinimo. Paveikslėlio buvimas savaime nereiškia, kad jis tikslus.

- **Joga B1** naudojamas bendras `yoga_flow_b.webp`, kuriame yra **Tall Kneeling Side Reach**, tačiau B1 sekoje turi būti tik *Thread the Needle* kairė/dešinė (30+30 s) ir *Puppy Pose* (30 s). Tai konkretus visos sekos ir iliustracijos neatitikimas.
- **Joga B2** naudoja tą patį bendrą `yoga_flow_b.webp`, tačiau B2 prasideda 20 s *Cat–Cow* — ši poza bendrame B paveiksle neįtraukta. Taip pat reikia patikrinti, kad *Thread the Needle* ranka iš tikrųjų slystų po atramine ranka, tarp atraminės rankos ir kelių, nes ankstesniame variante kryptis buvo pavaizduota klaidingai.
- **Joga A** `yoga_flow_a.webp`: bendrame paveiksle parodyti Cat–Cow, Downward Dog, abiejų pusių Low Lunge ir Cobra. Vis dėlto ankstesnėje generuotoje kompozicijoje **Cobra matoma gana ištiesintomis alkūnėmis**, o v25 aprašymas aiškiai reikalauja švelnaus varianto su sulenktomis alkūnėmis. Konkretaus `webp` vaizdo atitikimą šiai naujai instrukcijai reikia patvirtinti vizualiai.
- Atskiros pozų iliustracijos, jei naudojamos bendro paveikslėlio vietoje, turi būti patikrintos individualiai; vien failų pavadinimai nėra technikos įrodymas.

## Įgyvendinimo ribos
Naujas įrašymo UI seka svorį, pakartojimus, RIR, skausmą ir ankstesnį rezultatą atliekant pratimus su pakartojimais. Laikymo ir jogos blokams rodomas atvirkštinis laikmatis; supersetai rodo A → 10 s → B → poilsis. Galimas pasirenkamas kompensavimas iki 2 serijų kiekvienam raumeniui tik tos pačios savaitės laikotarpiu; tai ne automatinė skola. 14 dienų balansas rodo tendenciją, nėra tikslaus serijų žurnalo pakaitalas.

Prieš skelbiant „patikrinta gyvame telefone“ būtinas praktinis bandymas Android PWA. Automatinė kodo ir schemos patikra nepatvirtina faktinių naršyklės wake-lock bei visų UI scenarijų.
