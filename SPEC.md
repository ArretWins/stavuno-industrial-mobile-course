# Stavuno — špecifikácia MVP

## Aktuálne mobilné vydanie: bez účtu

Aplikácia po štarte otvorí zoznam projektov, prípadne naposledy zvolený projekt. Nepýta e-mail ani heslo. Lokálna identita je interný kľúč zariadenia, nie účet; údaje sa zachovajú medzi spusteniami v oddelenom úložisku. Serverové funkcie, registrácia a sieťová synchronizácia z FR-01, FR-07 a FR-09–FR-12 nižšie patria do referenčného cloudového variantu; aktuálny klient používa z FR-12 iba trvalé lokálne uloženie. Lokálne sú dostupné projekty, denník, fotografie, ručné účtenky a lokálne PDF.

## 1. Cieľ produktu

Stavuno je mobilný stavebný denník pre malé a stredné stavebné tímy. Spája denné záznamy, fotografie, účtenky a požiadavky pracovníkov do jedného projektu, aby mal stavbyvedúci aktuálny a dohľadateľný prehľad o objekte.

## 2. Používatelia a roly

### Stavbyvedúci

- vytvára a spravuje stavebné projekty;
- zapisuje priebeh dňa a dopĺňa fotografie;
- eviduje účtenky a pripravuje prehľad výdavkov;
- vytvára jednorazovú QR pozvánku pre pracovníka;
- prijíma a spracúva požiadavky na materiál;
- rieši stav synchronizácie.

### Pracovník

- pripojí sa ku konkrétnemu projektu pomocou jednorazového QR kódu;
- uvedie meno, priezvisko a pracovnú pozíciu;
- odosiela vlastné požiadavky na materiál;
- nevidí finančné údaje a nemôže pridávať účtenky ani exportovať PDF.

## 3. Hlavné používateľské scenáre

### UC-01: Vytvorenie projektu

1. Prihlásený stavbyvedúci zadá názov a základné údaje objektu.
2. Aplikácia vytvorí projekt a priradí používateľovi rolu vlastníka.
3. Nový projekt sa zobrazí v zozname projektov.

**Akceptačné kritérium:** projekt zostane dostupný po opätovnom spustení aplikácie a iný používateľ ho bez členstva neuvidí.

### UC-02: Denný záznam

1. Stavbyvedúci vyberie projekt a dátum.
2. Zapíše vykonané práce, počet pracovníkov, poznámku a počasie.
3. Voliteľne pridá fotografie z kamery alebo galérie.
4. Záznam uloží.

**Akceptačné kritérium:** záznam sa dá vytvoriť bez stabilného internetu a po obnovení spojenia sa odošle na server bez vytvorenia duplikátu.

### UC-03: Evidencia účtenky

1. Stavbyvedúci odfotí alebo vyberie fotografiu účtenky.
2. OCR sa pokúsi rozpoznať dátum nákupu, predajcu a celkovú sumu.
3. Používateľ rozpoznané údaje potvrdí alebo opraví ručne.
4. Účtenku priradí ku projektu a kategórii.

**Akceptačné kritérium:** chyba OCR nikdy nezablokuje uloženie; povinné údaje sa dajú doplniť ručne.

### UC-04: Pripojenie pracovníka

1. Stavbyvedúci vygeneruje dočasný jednorazový QR kód pre vybraný projekt.
2. Pracovník kód naskenuje v mobilnom prehliadači alebo aplikácii.
3. Vyplní meno, priezvisko a pracovnú pozíciu.
4. Stavbyvedúci prijatie potvrdí.

**Akceptačné kritérium:** po prvom úspešnom použití alebo po vypršaní platnosti sa QR pozvánka nedá použiť znova.

### UC-05: Požiadavka na materiál

1. Pracovník vyberie svoj projekt.
2. Zadá názov materiálu, množstvo a poznámku.
3. Stavbyvedúci uvidí novú požiadavku a zmení jej stav.

**Akceptačné kritérium:** pracovník vidí iba vlastné požiadavky; stavbyvedúci vidí požiadavky celého projektu.

### UC-06: Export výdavkov

1. Stavbyvedúci vyberie projekt a obdobie.
2. Aplikácia vytvorí jeden PDF dokument s tabuľkou výdavkov a fotografiami účteniek.
3. Používateľ dokument uloží alebo zdieľa cez systémové menu.

**Akceptačné kritérium:** export obsahuje iba účtenky vybraného projektu a obdobia a je dostupný iba oprávnenej role.

## 4. Funkčné požiadavky

Normatívne scenáre Given/When/Then a dôkazy pre všetky FR sú v [ACCEPTANCE.md](./ACCEPTANCE.md).

| ID | Požiadavka | Priorita |
| --- | --- | --- |
| FR-01 | Registrácia, prihlásenie a obnova hesla e-mailom | Must |
| FR-02 | Vytvorenie, zobrazenie a archivácia projektu | Must |
| FR-03 | Denné záznamy s ručne zadaným počasím | Must |
| FR-04 | Fotografie z kamery a galérie | Must |
| FR-05 | Galéria fotografií priradených k projektu | Should |
| FR-06 | Evidencia účteniek, kategórií a súm | Must |
| FR-07 | OCR s možnosťou ručnej opravy | Should |
| FR-08 | PDF export výdavkov a účteniek | Should |
| FR-09 | Jednorazové a dočasné QR pozvánky | Must |
| FR-10 | Potvrdenie nového pracovníka stavbyvedúcim | Must |
| FR-11 | Požiadavky pracovníkov na materiál | Must |
| FR-12 | Trvalé lokálne uloženie; automatická aj manuálna synchronizácia | Must |
| FR-13 | Slovenčina, ukrajinčina a ruština | Should; prepínanie v mobilnej aplikácii plánované |

### 4.1 Overiteľné pravidlá MVP

| FR | Vstup a pravidlá | Výsledok a chybové správanie |
| --- | --- | --- |
| FR-01 | Stavbyvedúci zadá e-mail a heslo. Ak služba vyžaduje potvrdenie, registrácia bez relácie nie je prihlásenie. Obnova začína zadaním e-mailu a pokračuje na nakonfigurovanej stránke. | Po úspechu zobraziť projekty. Neplatné údaje, limit pokusov, nedostupná sieť a chýbajúca konfigurácia nesmú vytvoriť náhradnú reláciu. Stránka obnovy dovolí zmenu iba s platnou recovery reláciou. |
| FR-02 | Povinné: názov a lokalita, po orezaní 1–160 znakov; adresa nepovinná. Stav je aktívny alebo archivovaný. | Vlastník môže vytvoriť, upraviť a archivovať projekt. Archivácia zachová údaje. Odstránenie je oddelená operácia s potvrdením. Cudzí stavbyvedúci nesmie dostať údaje cudzieho projektu. |
| FR-03 | Projekt, dátum a neprázdny opis práce (najviac 500 znakov); počet pracovníkov 0–999; poznámka najviac 300 znakov. Ručné počasie môže obsahovať opis, teplotu v °C, vietor v km/h a zrážky v mm. GPS nie je podmienkou ručného vstupu. | Neplatný formulár sa neuloží. Platný zápis sa uloží lokálne a zobrazí sa aj bez siete; stav doručenia riadi FR-12. |
| FR-04, FR-05 | Fotka z kamery alebo galérie musí patriť k vybranému projektu a záznamu; galéria číta iba fotografie vybraného projektu. | Odmietnuté oprávnenie alebo zrušený výber nevymaže rozpracovaný zápis. Nepodporovaný alebo príliš veľký súbor má zrozumiteľnú chybu. |
| FR-06, FR-07 | Účtenka potrebuje aspoň jednu prílohu. Pre hotovú účtenku evidovať aj projekt, dátum, predajcu, kategóriu a nezápornú sumu v EUR. Rozpracovaná účtenka môže mať neúplné účtovné polia. OCR navrhuje dátum, predajcu a sumu, používateľ ich potvrdí alebo opraví. | Sumu ukladať ako celé centy. Neúspešné alebo nedostupné OCR nesmie blokovať ručný vstup. Pracovník nemá prístup k účtenkám vlastníka. |
| FR-08 | Vlastník vyberie projekt a uzavretý rozsah dátumov od–do (vrátane oboch hraníc); do exportu patria len pripravené účtenky z tohto výberu. | Jedno PDF obsahuje tabuľku, súčet a prílohy zahrnutých účteniek. Pri neplatnom rozsahu alebo bez vhodných účteniek nevytvoriť zavádzajúci report; iná rola nedostane export. |
| FR-09, FR-10 | Vlastník vytvorí QR odkaz pre aktívny projekt. Odkaz platí 15 minút a jedno úspešné pripojenie. Prehliadač použije anonymnú reláciu Supabase; pracovník zadá meno, priezvisko a pozíciu. | Po úspechu vznikne členstvo v stave `pending`; ďalšie použitie tokenu alebo expirovaný token neprejde. Až schválené členstvo povoľuje materiálové požiadavky. |
| FR-11 | Schválený pracovník zadá 1–50 položiek s názvom, kladným množstvom a jednotkou. Dátum dodania a komentár sú nepovinné. | Vznikne požiadavka `new`. Pracovník vidí vlastné požiadavky; vlastník požiadavky svojho projektu a mení ich stav podľa DESIGN. Neplatný vstup nesmie vytvoriť čiastočnú požiadavku. |
| FR-13 | Povinný základ je slovenčina. Rozšírenie mobilnej aplikácie (Should) umožní vybrať ukrajinčinu alebo ruštinu. | V rozšírení všetky tri slovníky používajú rovnaké kľúče a UI zobrazuje správy vo vybranom jazyku. Aktuálny mobilný klient používa iba `sk-SK`; jazyková voľba webovej stránky nedokazuje lokalizáciu mobilnej aplikácie. |

### 4.2 FR-12: pravidlá synchronizácie

- **Trvalé uloženie (AC-18):** zápis aj čakajúca operácia prežijú ukončenie a opätovný štart aplikácie. Identita záznamu sa pri opakovaní nemení.
- **Automatický pokus (AC-20, AC-22):** s nakonfigurovaným backendom a prihláseným účtom sa čakajúca práca skúsi odoslať po načítaní lokálneho stavu pri štarte alebo po udalosti dostupného spojenia. Potvrdené odpojenie sieťový pokus potlačí. Ide o synchronizáciu v bežiacej aplikácii, nie o prísľub práce po jej ukončení.
- **Ručný pokus (AC-21):** tlačidlo opakovania v centre synchronizácie zavolá ten istý mechanizmus a skúsi spracovať čakajúce alebo zlyhané operácie. Ak už pokus beží, nespúšťa sa druhé súbežné odoslanie.
- **Výsledok:** úspech odstráni položku zo zoznamu aktívnej práce; pri chybe zostanú dáta uchované a centrum ukáže problém. Opakované odoslanie tej istej verzie nesmie vytvoriť druhý záznam.

## 5. Nefunkčné požiadavky

- aplikácia musí byť použiteľná na telefóne s Androidom;
- základný záznam musí byť možné pripraviť offline;
- citlivé operácie musia byť chránené autentifikáciou a databázovými RLS pravidlami;
- tajné serverové kľúče nesmú byť súčasťou mobilnej aplikácie ani Git repozitára;
- chyba siete musí používateľovi vysvetliť stav a zachovať nerozoslané dáta;
- automatizované testy musia pokrývať kritické doménové pravidlá a databázové migrácie.

## 6. Dátové entity

- `profiles` — profil prihláseného používateľa;
- `projects` — stavebný objekt; vlastníctvo určuje `owner_id`;
- `project_workers` — členstvo pracovníka, stav schválenia a väzba na jeho Auth identitu;
- `diary_entries` — denné záznamy;
- `attachments` — fotografie a dokumenty;
- `receipts` — účtenky a rozpoznané údaje;
- `project_worker_invites` — jednorazové QR pozvánky s platnosťou 15 minút;
- `material_requests` a `material_request_items` — požiadavky a ich položky;
- SQLite `outbox` — lokálny rad neodoslaných zmien, nie serverová tabuľka.

## 7. Mimo rozsahu prvej verzie

Kompletné účtovníctvo, mzdy, BIM, verejné ponuky práce, automatické objednávanie materiálu a prediktívne plánovanie stavby nie sú súčasťou MVP.

## 8. Definícia dokončenia

Odovzdanie kódu vyžaduje úspešné lokálne kontroly a doložené výsledky. Pred nasadením treba vykonať aj M01–M08 na samostatnom prostredí. Android export overuje bundling, nie inštaláciu APK ani správanie na telefóne.
