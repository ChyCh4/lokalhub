# Wymagania funkcjonalne i User Stories – Moduł Najem, Rozliczenia oraz Panel Klienta (LH-10)

## 1. Wymagania funkcjonalne

### Moduł: Najem
* **WF-N01 (Kartoteka najemców):** Najemców prowadzimy we wspólnej kartotece klientów (WF-S01); system pozwala oznaczyć klienta jako najemcę i wyświetla jego umowy najmu, naliczenia i zgłoszenia.
* **WF-N02 (Umowa najmu):** System umożliwia zawarcie umowy najmu wyłącznie dla lokalu o przeznaczeniu *Najem* i statusie *Dostępny*, z danymi: numer umowy, okres od–do, czynsz miesięczny, kaucja, dzień płatności. Zawarcie umowy zmienia status lokalu na *Wynajęty*.
* **WF-N03 (Koniec umowy):** System przypomina opiekunowi najmu o końcu umowy 60 i 30 dni wcześniej; umowę można przedłużyć (nowy okres, ewentualnie nowy czynsz) albo zakończyć. Po zakończeniu umowy i protokole zwrotu lokal wraca do statusu *Dostępny* (realizacja celu: zero przegapionych końców umów).
* **WF-N04 (Kaucja):** System zapisuje wpłatę kaucji i jej rozliczenie przy zwrocie lokalu (zwrot całości lub części po potrąceniach z protokołu zwrotu).

### Moduł: Rozliczenia czynszu i mediów
* **WF-RZ01 (Naliczanie czynszu):** System pierwszego dnia miesiąca automatycznie tworzy naliczenie dla każdej aktywnej umowy najmu z kwotą czynszu i terminem płatności z umowy.
* **WF-RZ02 (Media według liczników):** Do naliczenia system dolicza opłatę za media obliczoną z różnicy odczytów liczników i stawek ustawionych przez księgowość.
* **WF-RZ03 (Odczyty liczników):** Odczyt licznika może wpisać pracownik albo najemca w Panelu Klienta, ze zdjęciem licznika; odczyt mniejszy od poprzedniego jest odrzucany.
* **WF-RZ04 (Wpłaty i zaległości):** Księgowość rejestruje wpłaty na naliczenia (pełne lub częściowe); nieopłacone w całości naliczenie w dniu po terminie otrzymuje status *Zaległe* (realizacja celu C4).
* **WF-RZ05 (Lista zaległości):** System prezentuje listę zaległości najemców z kwotą i liczbą dni po terminie, z filtrem po inwestycji i najemcy.

### Moduł: Panel Klienta
* **WF-K01 (Pulpit klienta):** Po zalogowaniu klient widzi kwotę do zapłaty w bieżącym miesiącu, termin płatności, swoje umowy i ostatnie zgłoszenia.
* **WF-K02 (Umowy i dokumenty):** Klient może pobrać swoją umowę oraz protokół przekazania w formacie PDF.
* **WF-K03 (Płatności):** Kupujący widzi harmonogram transz i ich statusy (tylko do odczytu); najemca widzi historię naliczeń i wpłat.
* **WF-K04 (Zgłoszenia i liczniki):** Klient może zgłosić usterkę lub awarię (WF-Z01) oraz podać stan licznika ze zdjęciem (WF-RZ03).

---

## 2. Historyjki użytkownika (User Stories) i kryteria akceptacji

### US-N01: Zawarcie umowy najmu
**Jako** opiekun najmu **chcę** zawrzeć w systemie umowę najmu dla wolnego lokalu, **aby** umowa, czynsz i termin końca były zapisane w jednym miejscu zamiast w folderach.

**Kryteria akceptacji:**
* Na liście do wyboru są tylko lokale o przeznaczeniu *Najem* i statusie *Dostępny*.
* Data końca umowy musi być późniejsza niż data początku.
* Po zapisaniu lokal ma status *Wynajęty*, a umowa jest widoczna na karcie lokalu i klienta.

### US-N02: Przypomnienie o końcu umowy
**Jako** opiekun najmu **chcę** dostawać przypomnienie o zbliżającym się końcu umowy, **aby** zdążyć z przedłużeniem albo z szukaniem nowego najemcy.

**Kryteria akceptacji:**
* Przypomnienie pojawia się na liście umów i przychodzi e-mailem 60 i 30 dni przed końcem umowy.
* Na dashboardzie widoczna jest liczba umów kończących się w ciągu 60 dni.
* Przedłużenie umowy wyłącza kolejne przypomnienia dla starego terminu.

### US-RZ01: Automatyczne naliczenie czynszu
**Jako** pracownik księgowości **chcę**, aby czynsze naliczały się same na początku miesiąca, **aby** nie liczyć ich ręcznie w Excelu.

**Kryteria akceptacji:**
* Pierwszego dnia miesiąca dla każdej aktywnej umowy powstaje jedno naliczenie; ponowne uruchomienie nie tworzy duplikatów.
* Naliczenie zawiera czynsz, media (jeśli są odczyty) i termin płatności.
* Najemca widzi nowe naliczenie w Panelu Klienta.

### US-RZ02: Rejestracja wpłaty i zaległości
**Jako** pracownik księgowości **chcę** odnotować wpłatę najemcy i widzieć zaległości w dniu terminu, **aby** od razu reagować na opóźnienia.

**Kryteria akceptacji:**
* Wpłata wymaga daty i kwoty; przy kwocie mniejszej niż naliczenie status zmienia się na *Częściowo opłacone*.
* Po terminie nieopłacone naliczenie ma status *Zaległe* i trafia na listę zaległości.
* Suma zaległości najemców jest widoczna na dashboardzie.

### US-RZ03: Podanie stanu licznika przez najemcę
**Jako** najemca **chcę** podać stan licznika ze zdjęciem w Panelu Klienta, **aby** rozliczenie mediów było zgodne z faktycznym zużyciem.

**Kryteria akceptacji:**
* Formularz wymaga wyboru licznika, wartości i zdjęcia.
* Wartość mniejsza od poprzedniego odczytu jest odrzucana z komunikatem.
* Odczyt jest widoczny dla księgowości przy najbliższym naliczeniu.

### US-K01: Sprawdzenie płatności w Panelu Klienta
**Jako** najemca lub kupujący **chcę** sprawdzić w Panelu Klienta, ile i do kiedy mam zapłacić, **aby** nie dzwonić w tej sprawie do biura (realizacja celu C5).

**Kryteria akceptacji:**
* Na pulpicie widoczna jest kwota do zapłaty, termin i status (*Oczekuje*, *Opłacone*, *Zaległe*).
* Kupujący widzi harmonogram transz, a najemca historię naliczeń z ostatnich 12 miesięcy.
* Klient nie ma możliwości edycji żadnych kwot.
