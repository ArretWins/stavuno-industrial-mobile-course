# Stavuno — implementačný plán od prázdneho repozitára

Kroky B01–B21 opisujú referenčný cloudový variant odovzdania. Pre aktuálne mobilné vydanie vykonať B01 a potom L01–L06 namiesto cloudových krokov.

| Lokálny krok | Vstup | Výstup | Brána |
| --- | --- | --- | --- |
| L01 | B01 | Lokálny identifikátor priestoru, oddelený SQLite súbor, navigácia Projects/Today; žiadny aktívny Auth ani cloudový klient. | Čistý štart skončí na Projects; nastavené cloudové premenné nepripoja klienta. |
| L02 | L01 | Uložiť projekt, jeho stav a vybrané ID do SQLite. Upravovať a archivovať bez siete. | Rovnaký projekt sa obnoví po reštarte; staré účtové úložisko sa nečíta. |
| L03 | L02 | Pridať lokálny denník, pravidlá FR-03 a ručné počasie. | Neplatný zápis sa odmietne; platný zápis prežije reštart bez siete. |
| L04 | L03 | Pridať kameru a galériu podľa FR-04/05, ukladať súbory na zariadení. | Odmietnutá kamera nezmaže formulár; galéria neukáže iný projekt. |
| L05 | L04 | Pridať účtenky s ručným vstupom a lokálny export pripravených účteniek vrátane príloh. | 12,34 + 7,66 EUR v zvolenom období = 20,00 EUR a obe prílohy; netreba OCR ani backend. |
| L06 | L01–L05 | Overiť čistý checkout, Android export a postup lokálneho demo. | `npm run validate`, Android export a [manuálne lokálne kritérium](ACCEPTANCE.md). |

Tento plán je návod na nezávislú implementáciu kurzového MVP, nie záznam pôvodných commitov. Nepredpokladá existujúci kód Stavuno, migrácie ani testy. [SPEC](SPEC.md) určuje správanie, [DESIGN](DESIGN.md) dátové a technické kontrakty, [ACCEPTANCE](ACCEPTANCE.md) testovacie príklady. Ak nový krok mení zmluvu pre používateľa, najprv schváliť zmenu dokumentu. Doplnky mimo FR-01 až FR-13 neprenášať.

## Spôsob práce

1. Začať v separátnom prázdnom Git repozitári. Prvý commit môže obsahovať iba `project.md`; pred kódom pridať SPEC, DESIGN, ACCEPTANCE a tento plán. Potom pracovať po jednom kroku B01–B21.
2. Pripnúť referenčné verzie z [README](README.md#lokálne-spustenie), použiť Expo šablónu kompatibilnú s SDK 53 (nie implicitný latest), zapísať lockfile. Zakázať prenos produkčných dát a tajomstiev. Lokálne DB testy používať s PGlite; Auth/Storage a Android skúšať samostatne proti testovaciemu Supabase.
3. V každom kroku písať nový test spolu s kódom. Názvy v tabuľke znamenajú **nové** súbory v `tests/rebuild/`, nie kópie z pôvodnej aplikácie. Príkazy sú pre nový checkout: po B01 pri každom riadku `npm run typecheck` a pri uvedenom teste `npm test -- tests/rebuild/<súbor>.test.ts`. Pred B01 overiť čitateľnosť dokumentov cez `git diff --check`. Commit až po úspešnej kontrole konkrétneho kroku.
4. V každom kroku odovzdať diff, výstup testu a nevykonané manuálne kontroly. Ak chýba zariadenie alebo testovacia služba, stav označiť ako neoverený, nie PASS. Na rozšírenie scope alebo nasadenie treba samostatný súhlas.

## Poradie a hranice jednotlivých behov

### Overený bootstrap pre B01

V cieľovej pracovnej zložke nového repozitára najprv vygenerovať kostru. Tento príkaz nepreberá kód Stavuno:

```powershell
npx --yes create-expo-app@3.4.2 . --template blank-typescript@53.0.42 --no-install
```

V `app.json` nastaviť `expo.android.package` na `sk.stavuno.course` a pre zhodu s referenčným klientom `expo.newArchEnabled` na `false`. V `package.json` pripnúť `expo@53.0.27`, `typescript@5.8.3` a `vitest@3.2.7`; pridať skripty `typecheck: tsc --noEmit` a `test: vitest run`. Pripraviť `.env.example` s prázdnymi `EXPO_PUBLIC_SUPABASE_URL` a `EXPO_PUBLIC_SUPABASE_ANON_KEY`, ignorovať skutočné `.env*` okrem príkladu. Prvýkrát vytvoriť lockfile cez `npm install --package-lock-only`, až potom použiť `npm ci`. Test z B01 načíta konfiguráciu a overí package ID aj prázdne hodnoty, nie hodnoty skutočného prostredia.

| Beh | Závisí od | Jeden výstup a miesta zmeny | Brána pred ďalším krokom |
| --- | --- | --- | --- |
| B01 | — | Založiť Expo/TS, Android ID `sk.stavuno.course`, jednu obrazovku, lockfile, Vitest a npm skripty v `package.json`. | `npm ci`, `npm run typecheck`, `npm test -- tests/rebuild/config.test.ts`; test overí app ID a prázdne konfiguračné hodnoty. |
| B02 | B01 | Pridať Supabase klienta a Auth guard (`src/services`, `src/state`); pokryť neprihlásený, načítavajúci a prihlásený stav bez lokálneho fake loginu. | `auth-session`: bez backendu alebo pri odmietnutí nevznikne relácia (AC-01). |
| B03 | B02 | Pridať obrazovku e-mailovej registrácie/prihlásenia a mapovanie chýb (`src/screens`). | `auth-form`: úspech, potvrdenie bez relácie, neplatné údaje a limit pokusov (AC-01). |
| B04 | B03 | Pridať recovery redirect a stránku pre nové heslo (`src/state`, `worker-portal/src`). | `recovery`: povolený redirect a platná recovery relácia; reálny e-mail v M01 (AC-02). |
| B05 | B01 | Vytvoriť migráciu `profiles` a `projects`, RLS vlastníka a testovaciu DB utilitu (`supabase/migrations`, `tests/rebuild`). | `project-rls`: účet A operuje na svojom projekte; účet B ho neprečíta ani nezmení (AC-04). |
| B06 | B03, B05 | Pridať úložisko projektov a zoznam/editor (`src/services`, `src/screens`): vytvorenie, výber a archivácia. | `project-form`: povinné polia, opätovné načítanie, archivácia bez zmazania; M02 (AC-03/05). |
| B07 | B06 | Vytvoriť `daily_logs`, `diary_entries` a editor ručného počasia; oddeliť validáciu `src/domain` od UI. | `diary-form`: hranice poľa, odmietnutie chybných údajov a uloženie počasia bez GPS (AC-06). |
| B08 | B07 | Pridať SQLite snapshot a outbox v `src/services`; zápis a enqueue musia prežiť reštart a zachovať ID. | `outbox`: obnova snapshotu a čakajúcej položky; M06 prvá časť (AC-18). |
| B09 | B08 | Pridať spracovanie radu s idempotentným upsertom a tlačidlo opakovania; zachovať údaje pri chybe. | `manual-sync`: simulovaná chyba, ručný retry, stále jeden záznam; M07 (AC-21). |
| B10 | B09 | Pripojiť automatické spúšťanie k načítaniu účtu a NetInfo, zdieľať rozbehnutý pokus. | `auto-sync`: štart, sieťová udalosť, žiadna práca, odpojenie, súbeh s ručným pokusom; M06/M08 (AC-20/22). |
| B11 | B07, B09 | Pridať privátny bucket a metadáta príloh, kameru a picker. Prílohy odosielať až po rodičovi. | `attachments`: odmietnuté oprávnenie/zlý súbor zachová rozpracovaný zápis, upload je viazaný na projekt; M03 (AC-07). |
| B12 | B11 | Pridať galériu s výberom podľa projektu (`src/screens`, `src/domain`). | `gallery`: dáta z projektov A a B; A nikdy nezobrazí B (AC-08). |
| B13 | B06, B11 | Pridať kategórie, účtenky a prílohy do DB s RLS a ručný editor. | `receipt`: ručné uloženie s prílohou; 12,34 EUR = 1 234 centov, neúplná položka nie je `ready`. Cudzí vlastník nemá prístup (AC-09/11). |
| B14 | B13 | Pridať OCR rozhranie a potvrdenie návrhu; najprv s testovacím adaptérom, potom serverový adaptér použitý bez klientskych kľúčov. | `receipt-ocr`: návrh, ručná oprava a zlyhanie; živý provider v M04 (AC-10/11). |
| B15 | B13 | Pridať export účteniek a privátnu cestu k PDF; API podľa DESIGN, export iba v kontexte vlastníka. | `receipt-report`: hranice obdobia, sumy a zákaz cudzieho projektu; vizuálna kontrola M04 (AC-12). |
| B16 | B05, B06 | Pridať `project_workers`, `project_worker_invites` a RPC na vydanie/spotrebu. Na obrazovke vlastníka zobraziť QR až po úspešnom vydaní. | `invite-rpc`: iba vlastný aktívny projekt; expirácia, jedno úspešné pripojenie, čakajúce členstvo (AC-14/15). |
| B17 | B16 | Pridať onboarding pracovníka v prehliadači a prehľad/schválenie u vlastníka. | `worker-approval`: pracovník vidí svoj stav, cudzie schválenie je odmietnuté; M05 (AC-16). |
| B18 | B17 | Pridať DB tabuľky požiadaviek, RLS a atomické RPC. Aktívna identita môže odoslať iba svoju požiadavku. | `materials-rls`: dva účty pracovníkov, vlastník, čakajúci; neplatná položka nevytvorí čiastočný záznam (AC-16/17). |
| B19 | B18 | Pridať formulár a osobný zoznam na portál; vlastník dostane prehľad projektu a povolené stavové akcie. | `materials-status`: neplatný prechod alebo odmietnutie bez dôvodu zlyhá, povolený prechod prejde; M05 (AC-17). |
| B20 | B01; správy pridávať už pri predošlých krokoch | Skontrolovať úplnosť slovenských UI textov. Až po funkčnom jadre a po schválení rozšíriť mobilný klient o UK/RU a perzistentný výber. | `i18n`: SK kľúče; parita všetkých troch jazykov a prepnutie UI až pri realizácii rozšírenia (AC-19). |
| B21 | B01–B20 (UK/RU rozšírenie nie je blokujúce) | Integračná kontrola bez produkčných služieb; README s konfiguráciou a návodom na vlastné testovacie prostredie. | `role-matrix`: aktívny pracovník vidí vlastné požiadavky, ale nie účtenky/PDF (AC-13/17). Spustiť úplné kontroly a samostatne M01–M08. |

Pre B21 vytvoriť skripty zodpovedajúce [tabuľke príkazov](README.md#kontrola-kvality): `validate` spúšťa statickú kontrolu typov, kontrolu textov a Vitest; `test:db` vyberie lokálne SQL/RLS/RPC testy; build portálu skopíruje statické súbory a vygeneruje verejný konfiguračný súbor z prostredia. Priebežne musia fungovať len príkazy relevantné pre funkcie, ktoré už existujú; v B21 spustiť `npm run validate`, `npm run test:db`, `npm run build:worker-portal` a `npx expo export --platform android --output-dir dist-android-course`.

Existujúci Stavuno je referenčná implementácia; pôvodné míľniky a následné úpravy sú v [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). Overenie bootstrapu nenahrádza nezávislú implementáciu krokov B02–B21.
