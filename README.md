# LokalHub

**System zarządzania sprzedażą i najmem lokali dla firm deweloperskich.**
Projekt zespołu **Fourstack** · kod projektu LH-2026 · [lokalhub.app](https://lokalhub.app)

## Problem

Deweloperzy prowadzą sprzedaż i najem lokali w Excelu, mailach i papierach. Efekt: podwójne rezerwacje, przegapione terminy umów najmu, późno wykrywane zaległości i ręczne raportowanie cen do portalu dane.gov.pl, obowiązkowe od 11 września 2025 r.

## Rozwiązanie

Aplikacja webowa, która w jednym miejscu obsługuje:

- inwestycje i lokale (sprzedaż / najem, statusy),
- sprzedaż: klienci, rezerwacje, umowy, harmonogram transz,
- cennik z historią zmian i automatycznym raportem do dane.gov.pl,
- najem: najemcy, umowy, rozliczenia czynszu i mediów, protokoły,
- zgłoszenia usterek i awarii,
- panel klienta dla najemców i kupujących,
- raporty i dashboard dla zarządu.

## Zespół

| Osoba | Rola | Moduły | Obszar prowadzony |
|---|---|---|---|
| Brajan Arendt | Kierownik projektu, full-stack | Lokale, cennik i dane.gov.pl, użytkownicy i uprawnienia | Zarządzanie projektem, architektura |
| Jakub Kalinowski | Full-stack | Sprzedaż, raporty i dashboard | Spójność interfejsu |
| Bartek Celmer | Full-stack, tester | Zgłoszenia, protokoły | Testy i wdrożenie |
| Igor Mierzejek | Full-stack, analityk | Najem, rozliczenia, panel klienta | Wymagania, makiety, dokumentacja |

## Harmonogram

| Kamień milowy | Termin |
|---|---|
| Start, karta projektu | 01.12.2026 |
| Specyfikacja wymagań | 08.12.2026 |
| Projekt systemu i makiety | 15.12.2026 |
| MVP na serwerze testowym | 08.01.2027 |
| Testy i migracja danych | 15.01.2027 |
| Pilotaż | 20.01.2027 |
| Uruchomienie | 22.01.2027 |
| Zamknięcie i oddanie | 23.01.2027 |

## Dokumentacja

| Nr | Dokument | Status |
|---|---|---|
| 01 | [Karta projektu](docs/01-karta-projektu.md) ([PDF](docs/01-karta-projektu.pdf)) | ✅ gotowe |
| 02 | [Specyfikacja wymagań](docs/02-specyfikacja-wymagan.md) (wymagania modułów w [docs/robocze](docs/robocze)) | ✅ gotowe |
| 03 | Harmonogram i WBS | ⏳ |
| 04 | Rejestr ryzyk | ⏳ |
| 05 | [Projekt systemu](docs/05-projekt-systemu.md) (architektura MVC, ERD, API, role) | ✅ gotowe; diagramy draw.io i makiety w toku |
| 06 | Plan testów i raport z testów | ⏳ |
| 07 | Plan wdrożenia i utrzymania | ⏳ |
| 08 | Raport zamknięcia projektu | ⏳ |

## Struktura repozytorium

```
docs/   dokumentacja projektu
app/    kod aplikacji
```

## Uruchomienie lokalne

Wymagane: .NET 10 SDK, Node.js LTS, MySQL 8.4.

**Back-end** (`app/backend`):

```
dotnet tool install --global dotnet-ef
dotnet user-secrets set "ConnectionStrings:Default" "server=localhost;port=3306;database=lokalhub;user=root;password=TWOJE_HASLO"
dotnet ef database update
dotnet run
```

Narzędzie `dotnet-ef` instaluje się raz na komputerze. Hasło do bazy zostaje tylko u Ciebie (user-secrets), nie trafia do repozytorium. Po zmianie modelu danych: `dotnet ef migrations add NazwaZmiany`, potem `dotnet ef database update`.

**Front-end** (`app/frontend`):

```
npm install
npm run dev
```

## Serwer testowy

Instrukcja postawienia serwera i wgrywania nowych wersji: [app/serwer/README.md](app/serwer/README.md).

## Zasady pracy

- Do gałęzi `main` zmiany trafiają wyłącznie przez pull request, sprawdzony przez inną osobę z zespołu.
- Gałęzie nazywamy według modułu, np. `feature/najem-umowy`, `fix/rezerwacje-blokada`.
- Zadania prowadzimy na [tablicy w Jira](https://lokalhub.atlassian.net/jira/software/projects/LH/boards/1); numer zadania dopisujemy w opisie commita.
- Makiety ekranów: [Figma – LokalHub makiety](https://www.figma.com/design/a4ScZDGUuktyGBlai8qRAZ).

## Narzędzia

GitHub · Jira · Word online · Miro · draw.io · Figma · VPS (Windows Server) · Cloudflare · Uptime Kuma · Umami
