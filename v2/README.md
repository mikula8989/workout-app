# Treniruotės v2

Papildomas adresas `https://mikula8989.github.io/workout-app/v2/`

Pagrindiniu adresu `/workout-app/` atidaroma ta pati V2 su tuo pačiu žurnalu. Ankstesnė versija pasiekiama per nustatymus arba `/workout-app/classic.html`.

## Kas naujo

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
- GitHub sinchronizacija su prieigos raktu (privatumas) – vietoj jos atsarginės kopijos failas.
- Automatinis praleistų bicepsų/tricepsų „kompensavimas“ – vietoj jo aiški savaitės apimtis ir rankinis serijų įrašas.
