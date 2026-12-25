# LokalHub – sprawdzenie najmu

## API i MySQL

Uruchamiaj test wyłącznie w izolowanym środowisku testowym. Wymaga jednorazowego MySQL 8.4 na 127.0.0.1:33987 z pustą bazą i lokalnym użytkownikiem root bez hasła. Nie wskazuj serwera współdzielonego ani produkcyjnego. Test tworzy bazę o losowej nazwie, stosuje migracje EF i używa fikcyjnych danych. Po teście usuń jednorazową instancję. Uruchom z katalogu głównego repozytorium poleceniem `dotnet run --project tests/LH28` na SDK .NET 10.

Host testowy używa rzeczywistego kontrolera, serwisu i modelu danych. Host sprawdza podpis, ważność, odbiorcę i role krótkotrwałych JWT wydawanych w teście. Przeglądarka dołącza token tylko do API tego hosta. Test nie korzysta z zespołowego logowania LH-17. Odbiornik w pamięci przechwytuje przypomnienia zamiast wysyłać wiadomości na zewnątrz.

## Przeglądarka

Zainstaluj Python z Playwright i Chromium. W app/frontend wykonaj `npm ci`, potem `npm run build`. Ustaw LH_BROWSER=1 dla procesu testowego i uruchom z katalogu głównego `dotnet run --project tests/LH28`. Opcjonalnie TEST_CHROMIUM wskazuje plik wykonywalny Chromium. Test przechodzi przez formularze w przeglądarce i potwierdza zapis zmian w MySQL.

Dodatkowe scenariusze uruchamiaj z katalogu głównego, przy działającym serwerze z app/frontend.

- `python tests/demo.py` – uruchom `npm run dev -- --host 127.0.0.1 --port 5182` ze zmienną VITE_RENTAL_DEMO=true.
- `python tests/api_mock.py` – uruchom `npm run preview -- --host 127.0.0.1 --port 5183` po buildzie. Żądania API są symulowane.

## Przypomnienia

Wysyłka domyślnie pozostaje wyłączona. Przed włączeniem skonfiguruj przez zmienne środowiskowe RentalReminders__Host, RentalReminders__Port (domyślnie 587, STARTTLS), RentalReminders__From i RentalReminders__To (jedna skrzynka opiekunów najmu). Jeśli serwer wymaga logowania, ustaw RentalReminders__User i RentalReminders__Password w magazynie sekretów. Nie wpisuj haseł do repozytorium.

RentalReminders__Enabled=true włącza sprawdzenie po uruchomieniu, a potem co godzinę. Przypomnienia dotyczą aktywnych umów dokładnie 60 i 30 dni przed końcem według daty w Polsce. Historia lokalu zawiera znacznik dla umowy, daty końca i progu. Awaria po przyjęciu wiadomości przez SMTP przed zatwierdzeniem transakcji może spowodować ponowienie. Przerwa przez cały dzień progu oznacza pominięcie wiadomości.

## Test SMTP bez wysyłki zewnętrznej

Wymaga Pythona z aiosmtpd, OpenSSL i kompilacji Debug. Uruchom z katalogu głównego projektu kolejno `dotnet build tests/LH28` i `python tests/smtp_local.py`. Lokalny serwer na 127.0.0.1:25877 wymaga STARTTLS. Test generuje tymczasowy certyfikat, sprawdza adres odbiorcy i oba warianty wiadomości. Certyfikat jest wskazany tylko dla procesu testowanego klienta SMTP.

## Diagram ERD

Uruchom `python tests/erd_test.py` z zainstalowaną biblioteką Pillow. Test porównuje encje, pola, typy, oznaczenia kluczy i jawne relacje Mermaid z edytowalnym diagramem oraz sprawdza integralność PNG.
