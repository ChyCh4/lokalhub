# Wymagania funkcjonalne i User Stories – Moduł Sprzedaży oraz Raporty i Dashboard (LH-8)

## 1. Wymagania funkcjonalne

### Moduł: Sprzedaż (Klienci, Rezerwacje, Umowy, Transze)
* **WF-S01 (Kartoteka klientów):** System umożliwia dodawanie, edycję, wyszukiwanie i przeglądanie danych klientów (osoby fizyczne i firmy) wraz z historią ich rezerwacji oraz umów, z zachowaniem wymogów RODO.
* **WF-S02 (Rezerwacje lokali z blokadą duplikacji):** System umożliwia założenie terminowej rezerwacji wyłącznie na lokal o statusie *Dostępny*, natychmiast zmieniając jego status na *Zarezerwowany* i blokując możliwość utworzenia drugiej aktywnej rezerwacji na ten sam lokal (realizacja celu C2).
* **WF-S03 (Wygaśnięcie i anulowanie rezerwacji):** System automatycznie zmienia status przeterminowanej rezerwacji na *Wygasła* i przywraca status lokalu na *Dostępny* po upływie daty ważności lub po ręcznym anulowaniu przez handlowca.
* **WF-S04 (Umowy sprzedaży):** System umożliwia utworzenie umowy (rezerwacyjnej, deweloperskiej lub przedwstępnej) na podstawie aktywnej rezerwacji lub bezpośrednio dla wolnego lokalu, zmieniając status lokalu na *Sprzedany* i utrwalając cenę transakcyjną niezależnie od późniejszych zmian cennika.
* **WF-S05 (Harmonogram transz):** System umożliwia zdefiniowanie dla każdej umowy harmonogramu płatności w podziale na transze (etap, kwota brutto, termin płatności) oraz waliduje, czy suma transz jest równa kwocie z umowy.
* **WF-S06 (Rejestracja wpłat i oznaczanie zaległości):** System umożliwia ręczne odnotowanie wpłaty na poczet transzy (brak integracji bankowej w zakresie projektu) oraz automatycznie oznacza nieopłacone transze jako *Zaległe* w dniu upływu terminu płatności (realizacja celu C4).

### Moduł: Raporty i Dashboard
* **WF-R01 (Dashboard zarządczy):** System prezentuje na ekranie startowym aktualne wskaźniki KPI (z podziałem na inwestycję lub zbiorczo dla wszystkich 3 inwestycji): liczbę lokali według statusów (*Dostępne*, *Zarezerwowane*, *Sprzedane*, *Wynajęte*), wartość zawartych umów w wybranym okresie oraz łączną kwotę zaległości.
* **WF-R02 (Wykresy sprzedaży i wpływów):** System wyświetla wykres dynamiki sprzedaży w ujęciu miesięcznym oraz zestawienie planowanych i zrealizowanych wpływów z transz.
* **WF-R03 (Raporty operacyjne i eksport):** System umożliwia generowanie zestawień sprzedaży, aktywnych rezerwacji oraz zaległości z filtrowaniem po inwestycji i dacie oraz eksport wyników do formatu CSV i PDF.

---

## 2. Historyjki użytkownika (User Stories) i kryteria akceptacji

### US-S01: Dodawanie i wyszukiwanie klienta
**Jako** pracownik działu sprzedaży **chcę** zarejestrować nowego klienta w bazie i wyszukiwać istniejące kartoteki, **aby** powiązać kupującego z rezerwacjami i umowami bez korzystania z rozproszonych arkuszy Excel.

**Kryteria akceptacji:**
* Formularz wymaga podania imienia i nazwiska (lub nazwy firmy i NIP), telefonu oraz adresu e-mail.
* System waliduje format adresu e-mail, numeru telefonu oraz unikalność identyfikatora (PESEL/NIP, jeśli podano).
* Na widoku szczegółów klienta wyświetlają się wszystkie jego aktywne i archiwalne rezerwacje oraz umowy.

### US-S02: Zakładanie rezerwacji bez podwójnej sprzedaży
**Jako** pracownik działu sprzedaży **chcę** założyć czasową rezerwację na wolny lokal dla klienta, **aby** natychmiast zablokować go dla innych handlowców i wyeliminować podwójne rezerwacje.

**Kryteria akceptacji:**
* Rezerwację można utworzyć wyłącznie dla lokalu o statusie *Dostępny*.
* Zapis rezerwacji wykonywany jest transakcyjnie — przy jednoczesnej próbie rezerwacji tego samego lokalu przez dwóch użytkowników drugi zapis zostaje odrzucony z komunikatem o zajętości lokalu.
* Po zapisaniu status lokalu zmienia się na *Zarezerwowany*.
* Po przekroczeniu daty ważności rezerwacji system automatycznie zmienia jej status na *Wygasła*, a lokal wraca do statusu *Dostępny*.

### US-S03: Zawarcie umowy sprzedaży
**Jako** pracownik działu sprzedaży **chcę** przekształcić aktywną rezerwację w umowę sprzedaży i zapisać cenę transakcyjną, **aby** sformalizować sprzedaż i trwale wyłączyć lokal z oferty.

**Kryteria akceptacji:**
* Przy tworzeniu umowy z rezerwacji dane klienta, lokalu i aktualna cena są automatycznie pobierane do formularza.
* System zapisuje numer umowy, typ umowy (rezerwacyjna / deweloperska / przedwstępna), datę zawarcia oraz ostateczną cenę lokalu.
* Zatwierdzenie umowy zmienia status lokalu na *Sprzedany*, a status powiązanej rezerwacji na *Zrealizowana*.
* Użytkownik może podpiąć skan podpisanej umowy w formacie PDF.

### US-S04: Tworzenie harmonogramu transz
**Jako** pracownik działu sprzedaży **chcę** podzielić kwotę umowy na harmonogram transz z datami płatności, **aby** księgowość mogła kontrolować wpływy, a kupujący widział terminy wpłat w panelu klienta.

**Kryteria akceptacji:**
* Użytkownik może dodać dowolną liczbę transz z nazwą etapu, kwotą i terminem płatności.
* System w czasie rzeczywistym sumuje kwoty transz i blokuje zapis harmonogramu, jeśli suma nie zgadza się z ceną lokalu z umowy.
* Zapisany harmonogram jest widoczny dla działu księgowości oraz w trybie tylko do odczytu w Panelu Klienta.

### US-S05: Rejestracja wpłat i automatyczne oznaczanie zaległości
**Jako** pracownik działu księgowości **chcę** odnotowywać zaksięgowane wpłaty i widzieć automatycznie oznaczone zaległości w dniu terminu płatności, **aby** szybko wychwytywać opóźnienia.

**Kryteria akceptacji:**
* Księgowość może zmienić status transzy na *Opłacona* lub *Częściowo opłacona* wraz z wpisaniem daty wpłaty i kwoty.
* Każda nieopłacona w całości transza w dniu upływu terminu płatności automatycznie otrzymuje status *Zaległa* (realizacja celu C4).
* Listę transz można filtrować po statusie (*Oczekująca*, *Opłacona*, *Zaległa*), inwestycji oraz kliencie.

### US-R01: Podgląd wyników na dashboardzie zarządczym
**Jako** członek zarządu dewelopera **chcę** widzieć na ekranie głównym aktualne statystyki sprzedaży, statusów lokali i zaległości dla wszystkich inwestycji, **aby** na bieżąco kontrolować sytuację finansową firmy.

**Kryteria akceptacji:**
* Dashboard umożliwia filtrowanie widoku dla pojedynczej inwestycji oraz podsumowanie zbiorcze dla całej firmy (3 inwestycje).
* Widoczne są karty KPI: liczba lokali wolnych, zarezerwowanych, sprzedanych i wynajętych, wartość sprzedaży w bieżącym miesiącu oraz suma zaległości.
* Widok dashboardu poprawnie skaluje się na urządzeniach mobilnych.

### US-R02: Eksport raportów sprzedaży i zaległości
**Jako** członek zarządu lub dyrektor ds. sprzedaży **chcę** wygenerować i pobrać raport sprzedaży oraz zaległości za wybrany okres, **aby** wykorzystać zestawienia podczas spotkań i rozliczeń.

**Kryteria akceptacji:**
* System generuje zestawienie sprzedaży (inwestycja, lokal, klient, data umowy, kwota) oraz zestawienie zaległości (klient, umowa, transza, kwota, dni po terminie).
* Użytkownik może pobrać wygenerowany raport w formacie CSV lub PDF.
