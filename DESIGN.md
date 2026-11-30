# Stavuno — dizajnový dokument

**Status:** Approved baseline

**Schválené:** 15. november 2026

**Plán od nuly:** [REBUILD_PLAN.md](./REBUILD_PLAN.md) · **Práca na prototype:** [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)

**Aktuálny mobilný vstup:** `DeviceWorkspaceProvider → AppProvider → Projects/Today`. Žiadna Auth obrazovka, žiadny Supabase klient ani prihlasovacie požiadavky. SQLite používa `stavuno-course-device.db` oddelene od starého účtového úložiska. Nasledujúce Auth/RPC a synchronizačné kontrakty dokumentujú referenčný cloudový variant, nie aktívne správanie mobilnej zostavy.

## 1. Dizajnové princípy

1. **Rýchly záznam v teréne.** Najčastejšie operácie musia byť dostupné bez dlhého formulára.
2. **Projekt je vždy viditeľný.** Používateľ musí vedieť, do ktorého objektu zapisuje dáta.
3. **Offline stav nie je chyba.** Aplikácia uloží rozpracovanú prácu a zrozumiteľne ukáže, čo ešte nebolo synchronizované.
4. **Roly majú jednoduché rozhranie.** Pracovník neuvidí funkcie stavbyvedúceho, ktoré nemôže použiť.
5. **Automatika je opraviteľná.** OCR iba navrhuje hodnoty; konečné potvrdenie robí človek.

## 2. Informačná architektúra

### Stavbyvedúci

```text
Prihlásenie
└─ Projekty
   └─ Vybraný projekt
      ├─ Dnes
      │  ├─ Denný záznam
      │  └─ Fotografia
      ├─ Účtenky
      │  ├─ Galéria
      │  ├─ Nová účtenka
      │  └─ PDF export
      ├─ Pracovníci
      │  ├─ QR pozvánka
      │  └─ Čakajúce potvrdenia
      ├─ Materiál
      └─ Synchronizácia
```

### Pracovník

```text
QR pozvánka
└─ Meno, priezvisko a pozícia
   └─ Potvrdenie stavbyvedúcim
      └─ Moje požiadavky na materiál
```

## 3. Architektúra aplikácie

```text
React Native / Expo UI
        │
        ├─ obrazovky a komponenty
        ├─ aplikačný stav
        └─ doménové pravidlá
                 │
                 ├─ lokálne úložisko a rad synchronizácie
                 └─ repozitáre dát
                          │
                          ├─ Supabase Auth
                          ├─ PostgreSQL + RLS
                          ├─ Supabase Storage
                          └─ Edge Functions
```

UI nekomunikuje priamo s tabuľkami. Obrazovky volajú aplikačné služby a repozitáre, aby sa pravidlá rolí, offline správanie a spracovanie chýb dali testovať oddelene.

## 4. Rozdelenie zdrojového kódu

| Priečinok | Zodpovednosť |
| --- | --- |
| `src/screens` | Obrazovky a používateľské scenáre |
| `src/components` | Znovupoužiteľné vizuálne komponenty |
| `src/domain` | Typy, validácia a čisté doménové pravidlá |
| `src/services` | Supabase, lokálne úložisko, synchronizácia a export |
| `src/state` | Stav relácie, projektu a aplikácie |
| `src/i18n` | Preklady a jazykové kľúče |
| `src/theme` | Farby, typografia a rozostupy |
| `supabase` | Migrácie, RLS a serverové funkcie |
| `tests` | Jednotkové a integračné testy |

## 5. Navigácia a hlavné obrazovky

### Prihlásenie

Obsahuje e-mail, heslo, vytvorenie účtu a odkaz na obnovu hesla. Chybová správa rozlišuje nesprávne údaje, nepotvrdený e-mail, prekročený limit a problém siete.

### Projekty

Zobrazuje iba projekty dostupné prihlásenému používateľovi. Primárna akcia vytvorí nový projekt. Deštruktívna operácia vyžaduje potvrdenie.

### Dnes

Je vstupným bodom vybraného projektu. Zobrazuje dátum, manuálne zadané počasie, stav denného záznamu a najdôležitejšie akcie.

### Účtenky

Používateľ vidí galériu, kategóriu, dátum, predajcu a sumu. Editor najprv zobrazí návrh OCR a potom vyžaduje potvrdenie alebo ručnú opravu.

### Pracovníci a materiál

Stavbyvedúci generuje pozvánku a spracúva čakajúce žiadosti. Pracovník má samostatné zjednodušené rozhranie iba pre svoje požiadavky.

### Centrum synchronizácie

Zobrazuje stav pripojenia, počet lokálnych operácií, posledný úspech a opis poslednej chyby. Manuálne opakovanie nesmie zmazať lokálne dáta.

## 6. Offline a synchronizačný model

1. Nový záznam dostane stabilné lokálne ID.
2. Zmena sa uloží lokálne a pridá do radu operácií.
3. Pri dostupnom internete sa klient pokúsi operáciu odoslať.
4. Server operáciu spracuje idempotentne podľa jej ID.
5. Po úspechu sa lokálna operácia označí ako synchronizovaná.
6. Pri chybe zostane v rade s bezpečným opisom problému a počtom pokusov.

Konflikt sa v MVP rieši pravidlom poslednej potvrdenej zmeny pri bežných textových poliach. Finančné záznamy a prílohy sa automaticky neprepisujú bez jednoznačnej identity záznamu.

### Riadenie pokusov (FR-12)

Lokálne persistovať zápis a operáciu s `id`, `type`, `local_id`, JSON `payload`, `status`, počtom pokusov a poslednou chybou. Zachovať stabilné ID záznamu a upsertovať podľa primárneho kľúča; prílohu riešiť až po rodičovskom zázname. Zápis lokálnych zmien serializovať.

Stavy radu: `pending → syncing → synced`; chyba vedie do `failed` a ďalší pokus ho môže posunúť späť do `syncing`. Po reštarte obnoviť prerušený stav `syncing` na spracovateľnú položku. Aktívny zoznam neukazuje `synced`; pri chybe nemaže lokálne dáta.

Po načítaní lokálneho stavu a prihlásení skúsiť čakajúce operácie pri štarte; sieťový listener spustí pokus pri dostupnom spojení, ak existuje čakajúca práca. Iba potvrdené `isConnected=false` je dôvod potlačiť sieťový pokus; neúspešná reachability sonda sama osebe nemusí znamenať nedostupné API. Tlačidlo v centre volá rovnaké `syncNow`; koordinátor zdieľa promise rozbehnutého pokusu, aby sa dva spúšťače neprekrývali.

## 7. Bezpečnostný návrh

- mobilný klient používa iba verejný anon kľúč Supabase;
- service-role kľúč zostáva iba na serveri;
- každá projektová tabuľka obsahuje vzťah na projekt;
- RLS overuje členstvo a rolu pri každom čítaní a zápise;
- úložisko fotografií používa privátne cesty viazané na projekt;
- QR token je náhodný, dočasný, jednorazový a na serveri sa porovnáva bezpečným spôsobom;
- PDF export sa vytvára iba z dát, ku ktorým má aktuálny používateľ prístup.

## 8. Vizuálny jazyk

- tmavá modrozelená ako hlavná farba značky;
- svetlé neutrálne pozadie pre čitateľnosť na dennom svetle;
- oranžová iba pre upozornenia a rozpracovanú synchronizáciu;
- červená iba pre chyby a deštruktívne operácie;
- minimálna dotyková plocha 44 × 44 bodov;
- textový popis pri ikonách, ak ich význam nie je jednoznačný.

## 9. Testovacia stratégia

[Akceptačná matica](./ACCEPTANCE.md) mapuje FR-01 až FR-13 na lokálne testy a pri externých závislostiach na manuálny scenár. Spustiteľné kontroly sú v [README](./README.md#kontrola-kvality).

### Kontrakty MVP

| Oblasť | Implementačný kontrakt |
| --- | --- |
| Projekt | PostgreSQL `projects.id` a `owner_id` sú UUID; `status` je enum `active\|archived`; názov a lokalita 1–160 znakov. |
| Denník a synchronizácia | `diary_entries.id` je text, `project_id` UUID, `log_date` SQL date. SQLite `outbox.id` je textový primárny kľúč; payload je JSON uložený ako text. |
| Účtenka | `receipts.purchase_date` je date; `total_amount_cents` je nezáporný bigint v EUR; polia môžu byť prázdne v návrhu. OCR navrhuje hodnoty cez Edge Function `process-receipt-ocr`, nie je podmienkou ručného uloženia. |
| Pozvánka | RPC `create_worker_invite(uuid)` vydá token pre aktívny vlastný projekt; DB uchová hash a expiráciu ako timestamptz. RPC `join_project_as_worker(text,text,text,text)` vráti UUID čakajúceho pracovníka; token je platný 15 minút a najviac raz. |
| Požiadavka | RPC `create_material_request(uuid,date,text,jsonb)` vráti textové ID. Vyžaduje aktívne členstvo volajúceho a 1–50 položiek s kladným množstvom. |

Zdroj pravdy pre typy, indexy a oprávnenia je [SQL schéma](./supabase/migrations), nie odvodená schéma v pravidlách agenta.

### Dátový model, API a hranice dôvery

| Agregát | Uloženie a väzby |
| --- | --- |
| Účet a objekt | `profiles.id` je FK na `auth.users.id`; `projects.owner_id` je FK na účet. `daily_logs` je kotva projektu/dátumu; `diary_entries` odkazuje na projekt a obsahuje opis, počet, dátum a JSON dôkazy (vrátane ručného počasia). |
| Fotky | `attachments` eviduje projekt, vlastníka, príslušný záznam a cestu v privátnom buckete `attachments`. Binárny obsah nepatrí do PostgreSQL. |
| Účtenky | `receipts` patrí projektu a voliteľnej `expense_categories`; `receipt_files.receipt_id` viaže usporiadané stránky k účtenke. `receipt_export_batches` a `receipt_export_items` uchovajú verziu a súhrnné údaje vybraného obdobia. |
| Pracovníci | `project_workers` viaže projekt na `auth_user_id` a stav `pending/active/rejected/revoked`. Pozvánka sa viaže na vlastníka a projekt, obsahuje hash, expiráciu a počítadlo. |
| Materiál | `material_requests.worker_id` viaže žiadosť na pracovníka; `material_request_items.request_id` pridáva názov, numerické množstvo a jednotku. Stavové zmeny majú históriu. |

- Mobilný klient používa Supabase Auth + PostgREST s JWT; web pracovníka používa anonymný Supabase Auth, teda vlastnú identitu s rolou `authenticated` a obmedzenými dátami. ID vlastníka odvodiť zo serverovej identity alebo členstva; nepreberať ho ako dôveryhodné z formulára. Produkčné alebo administrátorské kľúče nepatria do klienta.
- **RLS:** vlastník spravuje svoje projekty a ich súkromné denníky, fotky a účtenky. Aktívny pracovník vidí priradený projekt a svoje požiadavky, nie požiadavky kolegu ani účtovné údaje; čakajúci vidí vlastný stav členstva, nemôže odoslať žiadosť. Druhý vlastník nedostane cudzie údaje. Súkromný Storage musí overovať vlastníka, nestačí skryť odkazy.
- **Pozvánka:** `create_worker_invite(p_project_id uuid) → text`; overí vlastníctvo a aktívny stav, vydá náhodný token. `join_project_as_worker(p_token text, p_first_name text, p_last_name text, p_position text) → uuid`; oreže vstupy (mená 1–80, pozícia 1–100), overí platnosť a v jednej transakcii vytvorí čakajúce členstvo a spotrebuje token. Pri neplatnom/spotrebovanom tokene vráti chybu bez nového členstva. Schválenie je zmena stavu na `active` v kontexte vlastníka.
- **Materiál:** `create_material_request(p_worker_id uuid,p_desired_date date,p_comment text,p_items jsonb) → text`; položka má `name`, `quantity`, `unit`. RPC overí aktívne členstvo volajúceho a zapíše hlavičku a položky atomicky. Vlastník mení stav: `new → approved/rejected`, `approved → partially_purchased/purchased/rejected`, `partially_purchased → purchased`. Odmietnutie vyžaduje dôvod (max. 300 znakov).
- **OCR:** `process-receipt-ocr` prijíma JSON `{ receiptId }` a JWT. Najprv overí, že účtenka a súbory patria volajúcemu, potom volá poskytovateľa na serveri a aktualizuje OCR návrh/stav účtenky. Bez poskytovateľa alebo pri chybe musí UX ponúknuť ručné doplnenie.
- **PDF:** `generate-receipt-report` prijíma `{ projectId, dateFrom, dateTo, categoryIds?, excludedReceiptIds? }`, dátumy ISO `YYYY-MM-DD`. Server filtruje `ready` účtenky podľa projektu a obdobia, zostaví súhrn a prílohy, uloží PDF do privátneho úložiska a vráti `201 { report }` s ID, cestou, verziou, súčtom a počtom strán. Klient sprístupní súbor vlastníkovi cez systémové zdieľanie.

### Stav obrazoviek

Prihlásenie počas načítania neukazuje chránené obrazovky. Zoznam projektov má stavy načítania, prázdny zoznam s akciou vytvorenia a chybu s možnosťou opakovania. Editor denníka zobrazuje stav lokálneho uloženia oddelene od doručenia. Účtenka má viditeľný stav návrhu/OCR/pripravenosti. Portál zobrazuje neplatnú pozvánku, čakanie na schválenie alebo vlastné požiadavky, nie prázdnu chránenú obrazovku bez vysvetlenia.

### Konfigurácia neprodukčného prostredia

- Mobil: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_WORKER_PORTAL_URL` a `EXPO_PUBLIC_PASSWORD_RECOVERY_URL`. V Supabase Auth povoliť obnovovaciu URL a anonymné relácie pre worker portal. Mobilné zariadenie musí mať k URL sieťový prístup.
- Portál: `WORKER_PORTAL_SUPABASE_URL`, `WORKER_PORTAL_SUPABASE_ANON_KEY`; build zapíše len verejné údaje do konfigurácie načítanej pred JS portálu. Recovery stránka ani UI nesmú logovať session alebo token pozvánky.
- OCR server: `AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT`, `AZURE_DOCUMENT_INTELLIGENCE_KEY`; pri chýbajúcej konfigurácii je dostupný ručný vstup. Service-role kľúč ostáva iba v prostredí funkcií. Testovacie adaptéry a syntetické dáta nenahrádzajú živý test doručenia e-mailu, Storage ani OCR.

- jednotkové testy doménových pravidiel;
- testy validácie formulárov a transformácie dát;
- testy SQL migrácií a prítomnosti RLS politík;
- integračné testy synchronizačného radu;
- manuálny test kamery na fyzickom Android zariadení;
- manuálny dvojúčtový test oddelenia projektov a rolí;
- kontrola Android exportu alebo APK pred odovzdaním.

## 10. Otvorené rozhodnutia po MVP

- produkčné náklady OCR; existujúci adaptér používa Azure Document Intelligence a bez konfigurácie sa použije ručný vstup;
- pravidlá archivácie a retenčná lehota dokumentov;
- platené funkcie a limity bezplatnej verzie;
- publikovanie v Google Play;
- rozšírené schvaľovanie denných záznamov a exportov.

## 11. Implementačný postup

Pri nezávislej implementácii sa postupuje podľa závislostí B01–B21 v [REBUILD_PLAN.md](REBUILD_PLAN.md); na údržbu už existujúceho prototypu slúži [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). Po integrovanej validácii môže nasledovať nezávislá kontrola verifier agentom s čerstvým kontextom.
