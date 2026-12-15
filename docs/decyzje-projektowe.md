# Rejestr decyzji projektowych – LokalHub

Decyzje podejmuje kierownik projektu po konsultacji z zespołem. Uwagi do decyzji zgłaszamy komentarzem w pull requeście albo w Jirze; zmiana decyzji to nowy wpis w tym rejestrze, a nie edycja starego.

| Nr | Data | Decyzja | Uzasadnienie | Status |
| --- | --- | --- | --- | --- |
| D1 | 16.12.2026 | Front-end: React + TypeScript (Vite), React Router, komponenty MUI | zespół zna React; gotowe komponenty skracają pracę nad ekranami z makiet | obowiązuje |
| D2 | 16.12.2026 | Back-end: ASP.NET Core Web API (.NET 10) w architekturze MVC; React pełni rolę widoku | zgodne z wymaganiami przedmiotu (MVC) i z serwerem Windows Server | obowiązuje |
| D3 | 16.12.2026 | Baza danych: MySQL 8.4; dostęp przez EF Core 10 ze sterownikiem `MySql.EntityFrameworkCore` (Oracle); wszystkie paczki EF w tej samej wersji 10.x | popularny sterownik Pomelo nie ma wersji dla EF Core 10 | obowiązuje |
| D4 | 16.12.2026 | Logowanie: ASP.NET Core Identity + token JWT, 8 ról według specyfikacji | gotowy mechanizm haseł i ról, bez pisania własnego | obowiązuje |
| D5 | 16.12.2026 | Model danych i zasady API według `05-projekt-systemu.md` | jeden wspólny model dla wszystkich modułów | obowiązuje |
| D6 | 16.12.2026 | Każda zmiana przez gałąź `feature/`, `fix/` lub `docs/` z numerem zadania z Jiry i pull request; recenzent zatwierdza, autor scala; pary recenzentów: Brajan ↔ Jakub, Bartek ↔ Igor | kontrola jakości i ślad w historii repozytorium | obowiązuje |
| D7 | 16.12.2026 | Zadanie jest gotowe, gdy jest w `main` przez sprawdzony pull request, działa lokalnie i ma status Gotowe w Jirze | wspólna definicja ukończenia (Definition of Done) | obowiązuje |
| D8 | 16.12.2026 | Sprinty 2-tygodniowe: Sprint 2 21.12–03.01 (okres świąteczny), Sprint 3 04.01–17.01, Sprint 4 18.01–23.01 | termin oddania 23.01.2027 | obowiązuje |
| D9 | 16.12.2026 | Zakres MVP i priorytety według `02-specyfikacja-wymagan.md`; „musi być” gotowe na serwerze testowym do 08.01.2027 | ograniczony czas, najpierw to, co rozwiązuje problem klienta | obowiązuje |
| D10 | 16.12.2026 | Do czasu podłączenia API ekrany powstają na przykładowych danych zgodnych z typami z projektu systemu | front-end nie czeka na back-end | obowiązuje |

## Zmiany względem planu z karty projektu

* Spotkanie startowe zaplanowane na 04.12.2026 się nie odbyło; ustalenia zebrano w tym rejestrze 16.12.2026.
* Logowanie i role (LH-17) przesunięte ze Sprintu 1 do Sprintu 2 z powodu opóźnienia podłączenia bazy danych (LH-12).
