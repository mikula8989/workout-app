# Treniruotės v2

Papildomas adresas `https://mikula8989.github.io/workout-app/v2/`

Pagrindiniu adresu `/workout-app/` atidaroma ta pati V2 su tuo pačiu žurnalu. Ankstesnė versija pasiekiama per nustatymus arba `/workout-app/classic.html`.

## v3: treniruotė be savaitės dienų

**Rytinė treniruotė sudaroma kiekvieną dieną iš naujo** (`v2/planner.js`, nustatymai – `planner.json`):
- Nebėra pirmadienio, antradienio ir t. t. Pratimai sudėti į blokus (esami pratimai ir supersetai iš `program-overrides.json`).
- Kiekvieną rytą skaičiuojama, kiek serijų kiekvienai raumenų grupei atlikta per paskutines 7 dienas (rytai + sporto salė + rankinis įrašas), ir lyginama su savaitės tikslu. Tikslai kol kas tokie patys kaip senojo savaitės šablono + Gym A + Gym B.
- Treniruotė: kvėpavimas ir dubens dugnas → vienas pagrindinis jėgos blokas (rankos, pečiai, kojos namuose), kur trūksta daugiausia → kiti blokai pagal naudą per minutę → joga pabaigoje. Visada 25–30 min.
- Atsigavimas: tie patys rankų raumenys ne dvi dienas iš eilės, keturgalviai – ne anksčiau nei po 3 d. nuo salės, salės dieną be bicepsų. Po ~6 dienų iš eilės – lengvesnė diena (daugiau mobilumo).
- Privalomi pasikartojimai (ab wheel 2×, SLL 2×, hamstring sweeps 3× per savaitę ir pan.) gauna pirmenybę, kol neįvykdyti.
- Planas tą dieną nesikeičia; „↻ Kitas variantas“ sudaro kitą derinį. Pažymėjus salę (šiandien ar vakar) planas iškart persiskaičiuoja. Rodomas ir rytojaus preliminarus planas.
- Sporto salė – kada nori: A/B tik siūlomi pagal eilę, jokių priminimų.

**Laikmatis ir joga (v3.1)**
- Vienpusiai pratimai (Copenhagen, šoninė lenta, SLL, tiltelis, band march, išorinė rotacija, Turkish Get-Up, airplanes): kairė → 12 s pakeisti pusę → dešinė, tada trumpas poilsis prieš kitą seriją. Copenhagen – 2 serijos kiekvienai kojai, ~25 s pusei, 25 s poilsio.
- Jogos flow perrašyti: judesio pozos (lenta, nusileidimas, kobra) – ~1 kvėpavimas (8 s), laikomos pozos – 3 kvėpavimai (15–20 s), gulimos atsistatymo pozos – ~30 s. Kiekviena užuomina pasako, kaip pereiti iš ankstesnės pozos.

**v3.2**
- Treniruotė įrašoma į istoriją iškart, kai baigiasi (nebereikia spausti „Išsaugoti“ – peržiūros ekranas tik pataiso). Nebaigta ir apleista treniruotė kitą dieną įrašoma kaip „dalinai“.
- Joks blokas nekartojamas dvi dienas iš eilės. Pratimai su savaitės norma (ab wheel, SLL, Copenhagen, handstand, chin tuck, wall slides, sweeps) įtraukiami, kai ateina jų eilė (iki 3 per dieną).
- Joga sudaroma kasdien iš naujo iš 25 dalių (`planner.json → yoga.modules`): kiekviena dalis prasideda ir baigiasi žinomoje pozicijoje (keturpėsčia, šuo žemyn, stovint, gulint), todėl perėjimai logiški; vakarykštės dalys beveik nekartojamos; 3,5–5 min (lengvą dieną ilgiau).

**v3.3 – joga kaip tikra pamoka**
- Stilius: lėta vinjasa / hatha. Kiekviena joga turi pamokos lanką: įšilimas → saulės pasveikinimas → pagrindinė serija abiem pusėm → atvėsimas ant grindų (`planner.json → yoga.phases`).
- Fazės jungiamos tikrais perėjimais (`yoga.glue`: pvz., iš šuns – „eik pėdomis prie delnų → pusiau pakilk“). Nebėra „Mountain“ tarp pozų, ta pati poza niekada nekartojama dukart iš eilės, įtūpsčiai – daugiausia vienoje fazėje.
- Kryptis pagal dieną: rankų ir pečių dieną – kojoms, klubams ir nugarai, beveik be atramos ant rankų; kojų dieną (ar po sporto salės) – stuburui, pečiams ir pasyviam klubų tempimui; kitaip – visam kūnui.
- Vakarykštė pagrindinė serija nekartojama, o pozų, kurios sutampa su vakarykštėmis (be jungiamųjų: šuo žemyn, pasilenkimas, keturpėsčia, vaiko poza), – daugiausia 2.
- Laikai: judesio poza 8 s (1 kvėpavimas), laikoma 20–26 s (3–4 kvėpavimai), gulima ~30 s. Laikmatyje „Toliau“ rodo kitą pozą.

**v3.9 – pasiruošimas ir komentarai**
- Prieš kiekvieną pratimą ir kiekvieną jogos pozą yra pasiruošimo laikas (tarp pratimų – poilsis, tarp pozų – 5 s, `yoga.moveSec`). Kito pratimo pavadinimas, nuotrauka ir balsas – pasiruošimo pradžioje, ne pratimo pradžioje. Mygtukas „atgal“ irgi pradeda nuo pasiruošimo.
- Perėjimai tarp pozų pridedami prie suplanuotos treniruotės (iki ~2 min), pratimų neišstumia.
- „Komentuoti“ – per treniruotę (laikmatis palaukia) ir peržiūroje po jos: kiekvienam pratimui ir kiekvienai pozai. Komentarai sinchronizuojami į privačią istorijos repozitoriją (`history.json → comments`, `HISTORY.md`).

**v3.8 – sporto salės svoriai**
- Kiekvienos serijos kg iš praeito karto rodomas jau įrašytas (pvz. 25/30/35).
- Nepaspaudus „Baigti“, kitą dieną atliktos serijos įskaitomos pačios, todėl svoriai ir A/B eilė nepasimeta.
- Pagrindinis irklavimas – Bent-Over One-Arm Row (Unsupported); su atrama – alternatyvos.
- Fire Hydrant ir Band External Rotation būna maždaug bent kas dvi savaites (`everyDays`).
- Hack Squat vietoj Split Squat (jis liko alternatyva); namų Split Squat iš rytinių planų išimtas.

**v3.6 – pike push-ups**
- Half-Kneeling One-Arm DB Press išimtas, vietoj jo Pike Push-Ups (3 × 6–10): bent kartą per savaitę, dažniau – kai trūksta pečių krūvio.
- Ne tą pačią dieną kaip Wall Handstand, o handstand – ne rytą po pike push-ups (`apart`).

**v3.5 – nauji pratimai**
- Kickstand DB RDL: kartą per savaitę, niekada ne rytą po sporto salės (`maxPerWeek`, `notAfterGym`).
- DB Triceps Kickback: ketvirtas tricepsų variantas, ne dažniau kaip kartą per savaitę; tą dieną pirmiau siūlomas hammer curl (`prefer`).
- Peties blokas (90° išorinė rotacija 10×3 s + kaladėlės perdavimas už nugaros): 1–2 kartus per savaitę, kitomis dienomis – Band External Rotation; ne tą pačią dieną (`group`).
- Fire Hydrant su ištiesta koja: kartais vietoj Side Plank Leg Raise (ne dažniau kaip kartą per savaitę, ne tą pačią dieną).
- Joga: nauja pagrindinė serija „Lizard Pose, Forearms Down“; šlaunų galo tempimas su diržu pakeistas pasilenkimu sėdint.
- Išimta: Supine Hamstring Stretch ir „Standing yoga“ blokai.
- Naujus pratimus galima aprašyti tiesiai `planner.json` bloke (`steps`).

**Istorija GitHub** (Nustatymai → Istorija GitHub):
- Su fine-grained raktu (tik privačiai `workout-history` repozitorijai, Contents: Read and write) po kiekvienos treniruotės automatiškai įrašoma `data/HISTORY.md` (skaitoma lentelė: data, pratimai, serijos, kg × kartai, savaitės balansas) ir `data/history.json` (pilni duomenys).
- „Atkurti iš GitHub“ – istorija naujame telefone. Raktas saugomas tik telefone ir neįtraukiamas į atsarginę kopiją.
- Numatytoji repozitorija – privati `workout-history` (veikia ir visiškai tuščia). Po treniruotės pataisytos pastabos taip pat įsirašo; jei įrašyti nepavyksta, programėlė parodo pranešimą.

## Ankstesni pakeitimai (v2)

**Rytinė treniruotė (su laikmačiu)**
- Vienas didelis laikmatis dabartinei fazei (darbas / poilsis / pasiruošk / keisk pratimą / joga) ir „Liko“ viršuje. Trukmė visada sutampa su mygtuku „Pradėti“.
- **„Kiek turi laiko?“** – Visa / 20 min / 15 min. Pirmiausia išimami papildomi (T3), tada mažiau prioritetiniai pratimai; „Svarbiausia“ (T1) niekada neišimami. Pasirinkimas galioja tik tą dieną.
- **„Kaip jautiesi?“** – matomas poveikis (po 1 seriją mažiau, sutrumpėja laikas).
- Pirmas pratimas nebėra tuščias; laikmatis paremtas realiu laiku, todėl nesivėlina.
- Nutrūkusią treniruotę galima **tęsti** (net perkrovus puslapį).
- Neprivalomas rezultato įrašas (svoris + pakartojimai) su patarimu, kiek kelti.
- Pabaigoje – peržiūra: Atlikta / Dalinai / Praleista.

**Sporto salė (be laikmačio)**
- Visi pratimai viename sąraše; ✓ prie serijos užpildo svorį ir pakartojimus iš pasiūlymo.
- Patarimas kiekvienam pratimui: dviguba progresija, svorio mažinimas po skausmo ≥4/10 arba dviejų nesėkmių, atvirkštinė logika asistuotiems prisitraukimams.
- „Užimta – vėliau“, alternatyvos (vienos rankos trauka, face pull su guma), skausmo žyma, pastabos.
- Rekomenduojama A/B pagal paskutinę atliktą; perspėjimas, jei < 72 val.

**Progresas**
- 4 savaičių pastovumo kalendorius, savaitės serijos pagal raumenų grupes (palyginti su planu), kiekvieno pratimo istorija.
- Lengvesnės savaitės pasiūlymas, kai rezultatai krenta, kartojasi skausmas arba 6+ savaitės be pertraukos.

**Duomenys**
- v2 naudoja savo raktus (`wa2.*`). Pirmą kartą atidarius, istorija iš senos versijos **nukopijuojama** (sena nekeičiama).
- Veikia be interneto (service worker), atsarginė kopija – JSON failas (Nustatymai).
- Programos turinys imamas iš tų pačių `../program.json`, `../program-overrides.json`, `../gym-overrides.json` ir `../assets/`, todėl pratimų pakeitimai galioja abiem versijoms.

## Sąmoningai išimta
- Automatinis praleistų bicepsų/tricepsų „kompensavimas“ – vietoj jo aiški savaitės apimtis ir rankinis serijų įrašas.
