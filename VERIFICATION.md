# Overenie po pripomienkach k odovzdaniu

## Následná zmena: mobilné vydanie bez účtu

`npm run validate`: **211/211 testov** v 65 súboroch. [Regresné testy](tests/device-workspace.test.ts) overili, že nevznikne cloudový klient, Auth nie je v štartovacej navigácii a projekt sa obnoví cez testovacie úložisko. Worker portal build aj Android Expo export prešli. Fyzické Android zariadenie nebolo pripojené; nešlo o test APK ani natívneho SQLite na telefóne.

## Pôvodný validačný záznam

30. november 2026. Overená funkčná revízia: `eada16e`. Tento záznam nepridáva aplikačné zmeny.

| Pripomienka | Úprava | Dôkaz |
| --- | --- | --- |
| Kroky 1–8 opisujú existujúci prototyp. | Historické míľniky sú oddelené od nového plánu B01–B21. | [REBUILD_PLAN.md](REBUILD_PLAN.md): závislosti, výstup a brána pre každý beh; bootstrap B01 vykonaný v prázdnej zložke. |
| SPEC a DESIGN nepostačujú ako zadanie pre nezávislú implementáciu. | Doplnené pravidlá vstupov, roly, stavy a chyby, dátové väzby, RPC, OCR/PDF a konfigurácia prostredia. | [SPEC.md](SPEC.md), [DESIGN.md](DESIGN.md), [test konzistencie dokumentácie](tests/course-documentation.test.ts): 13 FR, 22 AC, odkazy na testovacie súbory a poradie krokov. |
| Fráza o ručnej synchronizácii v SPEC nezodpovedá backlogu. | FR-12 výslovne zahŕňa trvalé lokálne uloženie, ručný retry aj automatické pokusy pri štarte a obnovení siete. | [ACCEPTANCE.md](ACCEPTANCE.md): AC-18 a AC-20 až AC-22. [Sync testy](tests/sync.test.ts) overujú zaobchádzanie s radom; [kontrakt spúšťačov](tests/sync-center.test.ts) overuje zapojenie v zdrojovom kóde. |

## Čistá kópia referenčnej aplikácie

Nový lokálny klon bez pôvodného `node_modules`, bez súboru `.env` a bez produkčných služieb. Node.js 24.13.1 a npm 11.8.0. Príkazy a ich účel sú v [README](README.md#kontrola-kvality).

- `npm ci`: inštalácia z lockfile a aplikovanie patche fotoaparátu.
- `npm run validate`: typy, 956 prekladových kľúčov, kontrola textov, **208/208 testov** v 64 súboroch.
- `npm run test:db`: **15/15 testov** v 14 súboroch proti lokálnemu PGlite. Táto množina je už súčasťou plnej sady.
- `npm run build:worker-portal`: úspešný build s prázdnou konfiguráciou backendu.
- `npx expo export --platform android --output-dir dist-android-course`: úspešný export, 3 581 modulov a jeden Android Hermes bundle. Nejde o APK.

## Samostatný pokus od nuly

V druhej, prázdnej zložke bez súborov Stavuno bol vykonaný B01. Príkaz z [REBUILD_PLAN.md](REBUILD_PLAN.md#overený-bootstrap-pre-b01) vytvoril čistú Expo/TypeScript kostru. Po úprave konfigurácie prešli inštalácia z lockfile, typecheck, jeden test package ID a prázdnych konfiguračných hodnôt a export Android bundle (570 modulov). Výsledok overuje reprodukovateľný štart, nie druhú hotovú implementáciu Stavuno.

**Hranice:** B02–B21 sa v druhej zložke neimplementovali. Na referenčnej verzii sa vykonali vyššie uvedené automatické kontroly; nesimulujú živé Supabase služby ani manuálne M01–M08 na fyzickom zariadení. Nebolo nasadenie ani vydanie APK.
