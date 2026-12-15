# Wymagania funkcjonalne i User Stories – Moduł Inwestycje i lokale, Cennik i raport dane.gov.pl oraz Użytkownicy i role (LH-7)

## 1. Wymagania funkcjonalne

### Moduł: Inwestycje i lokale
* **WF-L01 (Struktura inwestycji):** System umożliwia dodawanie i edycję inwestycji, budynków w ramach inwestycji oraz pięter w budynkach, tak aby każdy lokal był przypisany do konkretnej inwestycji, budynku i piętra.
* **WF-L02 (Kartoteka lokalu):** System umożliwia dodawanie i edycję lokali z danymi: numer (np. A.3.04), typ (*Mieszkanie*, *Lokal usługowy*, *Komórka lokatorska*, *Miejsce postojowe*), przeznaczenie (*Sprzedaż* lub *Najem*), powierzchnia, liczba pokoi, piętro, ekspozycja, balkon lub taras oraz przypisane pomieszczenia przynależne (komórka, miejsce postojowe).
* **WF-L03 (Statusy lokali):** Każdy lokal ma jeden z statusów: *Dostępny*, *Zarezerwowany*, *Sprzedany*, *Wynajęty*, *Wycofany*. Statusy *Zarezerwowany*, *Sprzedany* i *Wynajęty* zmieniają się automatycznie w wyniku operacji w modułach sprzedaży i najmu; ręczna zmiana statusu jest dostępna tylko dla kierownika sprzedaży i administratora i wymaga podania powodu.
* **WF-L04 (Widok lokali w budynku):** System prezentuje lokale wybranego budynku w układzie pięter, z kolorem oznaczającym status, oraz w formie listy z filtrowaniem po inwestycji, budynku, typie, przeznaczeniu, statusie, powierzchni i cenie.
* **WF-L05 (Historia lokalu):** Na karcie lokalu widoczna jest historia zdarzeń: zmiany statusu, zmiany ceny, rezerwacje, umowy i zgłoszenia, wraz z datą i użytkownikiem, który je wykonał.

### Moduł: Cennik i raport dane.gov.pl
* **WF-C01 (Cena lokalu):** System przechowuje dla każdego lokalu przeznaczonego na sprzedaż cenę za m², cenę całkowitą oraz ceny pomieszczeń przynależnych i innych świadczeń, które nabywca musi zapłacić.
* **WF-C02 (Zmiana ceny):** Zmiana ceny jest możliwa tylko dla kierownika sprzedaży i administratora. Każda zmiana zapisuje datę obowiązywania, poprzednią i nową wartość oraz autora zmiany; wcześniejszych wpisów nie można edytować ani usuwać.
* **WF-C03 (Historia cen):** System prezentuje pełną historię cen każdego lokalu od momentu wprowadzenia go do oferty.
* **WF-C04 (Dzienny plik do dane.gov.pl):** System raz dziennie, automatycznie, generuje plik z cenami ofertowymi wszystkich lokali w ofercie w formacie zgodnym z obowiązującym wzorem ministerstwa i udostępnia go do przekazania na portal dane.gov.pl (realizacja celu C3).
* **WF-C05 (Rejestr wysłanych raportów):** System przechowuje wygenerowane pliki z ostatnich 365 dni wraz z datą wygenerowania i statusem (*Wygenerowany*, *Przekazany*, *Błąd*), a w przypadku błędu pokazuje komunikat na dashboardzie.

### Moduł: Użytkownicy i role
* **WF-U01 (Logowanie):** Użytkownik loguje się adresem e-mail i hasłem. Po zalogowaniu otrzymuje dostęp wyłącznie do funkcji wynikających z jego roli. Sesja wygasa po 30 minutach bezczynności.
* **WF-U02 (Role):** System obsługuje role: *Administrator*, *Zarząd*, *Kierownik sprzedaży*, *Handlowiec*, *Opiekun najmu*, *Dział techniczny*, *Księgowość*, *Klient*. Jeden użytkownik może mieć więcej niż jedną rolę.
* **WF-U03 (Zarządzanie kontami):** Administrator może dodawać, edytować i blokować konta pracowników oraz nadawać i odbierać role. Konta nie są usuwane, tylko blokowane, aby zachować historię operacji.
* **WF-U04 (Konta klientów):** Konto klienta (kupującego lub najemcy) zakłada handlowiec lub opiekun najmu przy umowie. Klient ma dostęp wyłącznie do własnych umów, płatności i zgłoszeń w Panelu Klienta.
* **WF-U05 (Reset hasła):** Użytkownik może zresetować hasło przez link wysłany na adres e-mail. Link jest jednorazowy i ważny 1 godzinę.

### Wymagania niefunkcjonalne
* **WNF-01 (Bezpieczeństwo haseł):** Hasła są przechowywane wyłącznie w postaci skrótu (mechanizm ASP.NET Core Identity); hasło ma co najmniej 10 znaków, w tym cyfrę i wielką literę.
* **WNF-02 (Transmisja):** Cała komunikacja z systemem odbywa się po HTTPS.
* **WNF-03 (Blokada konta):** Po 5 nieudanych próbach logowania konto jest blokowane na 15 minut.
* **WNF-04 (RODO):** Dane osobowe klientów są widoczne tylko dla ról, które ich potrzebują do pracy; każde wyświetlenie i zmiana danych klienta jest zapisywana w dzienniku zdarzeń.

---

## 2. Historyjki użytkownika (User Stories) i kryteria akceptacji

### US-L01: Dodanie inwestycji i lokali
**Jako** administrator **chcę** dodać inwestycję z budynkami, piętrami i lokalami, **aby** cała oferta dewelopera była w jednym systemie zamiast w arkuszach Excel.

**Kryteria akceptacji:**
* Można dodać inwestycję, a w niej budynki i piętra.
* Lokal nie może zostać zapisany bez przypisania do budynku i piętra.
* Numer lokalu jest unikalny w obrębie budynku; przy próbie dodania duplikatu system wyświetla komunikat.
* Nowy lokal otrzymuje status *Dostępny*.

### US-L02: Przeglądanie lokali według statusu
**Jako** handlowiec **chcę** widzieć lokale budynku piętro po piętrze z kolorami statusów, **aby** od razu wiedzieć, które lokale mogę zaproponować klientowi.

**Kryteria akceptacji:**
* Każdy status ma inny kolor, a legenda kolorów jest widoczna na ekranie.
* Kliknięcie lokalu otwiera jego kartę z danymi, ceną, historią i aktualną rezerwacją lub umową.
* Lista lokali pozwala filtrować po typie, przeznaczeniu, statusie, powierzchni i cenie.
* Status lokalu na widoku zmienia się bez przeładowania strony po rezerwacji wykonanej przez innego handlowca.

### US-L03: Ręczna zmiana statusu lokalu
**Jako** kierownik sprzedaży **chcę** ręcznie wycofać lokal z oferty lub przywrócić go do sprzedaży, **aby** obsłużyć sytuacje nietypowe, np. lokal pokazowy albo lokal po zerwanej umowie.

**Kryteria akceptacji:**
* Opcja ręcznej zmiany statusu jest niewidoczna dla handlowca.
* Zmiana wymaga wpisania powodu.
* Zmiana jest zapisywana w historii lokalu z datą i autorem.

### US-C01: Zmiana ceny lokalu
**Jako** kierownik sprzedaży **chcę** zmienić cenę lokalu, **aby** dostosować ofertę do sytuacji rynkowej bez utraty informacji o wcześniejszych cenach.

**Kryteria akceptacji:**
* Nowa cena wymaga podania daty, od której obowiązuje.
* Po zapisie nowa cena jest widoczna na karcie lokalu, a poprzednia trafia do historii cen.
* Wpisów w historii cen nie można edytować ani usuwać.
* Cena w już zawartej umowie nie zmienia się po zmianie cennika.

### US-C02: Automatyczny raport do dane.gov.pl
**Jako** kierownik sprzedaży **chcę**, aby plik z cenami był generowany codziennie bez mojego udziału, **aby** firma spełniała obowiązek jawności cen bez ręcznej pracy i ryzyka kary.

**Kryteria akceptacji:**
* Plik jest generowany codziennie o stałej godzinie dla wszystkich lokali w ofercie (status *Dostępny* lub *Zarezerwowany*).
* Plik zawiera aktualne ceny oraz zmiany cen zgodnie z obowiązującym wzorem.
* Wygenerowane pliki są dostępne do pobrania w rejestrze raportów.
* Jeśli generowanie się nie powiedzie, na dashboardzie pojawia się komunikat dla kierownika sprzedaży.

### US-U01: Logowanie do systemu
**Jako** pracownik **chcę** zalogować się adresem e-mail i hasłem, **aby** mieć dostęp tylko do funkcji potrzebnych w mojej pracy.

**Kryteria akceptacji:**
* Po poprawnym logowaniu użytkownik trafia na ekran startowy właściwy dla swojej roli.
* Po błędnym logowaniu system nie zdradza, czy błędny był e-mail, czy hasło.
* Po 5 nieudanych próbach konto jest blokowane na 15 minut.
* Menu boczne pokazuje tylko moduły dostępne dla roli użytkownika.

### US-U02: Zarządzanie kontami pracowników
**Jako** administrator **chcę** dodawać konta pracowników i nadawać im role, **aby** każdy miał dostęp tylko do tego, czego potrzebuje.

**Kryteria akceptacji:**
* Formularz wymaga imienia, nazwiska, adresu e-mail i co najmniej jednej roli.
* Nowy użytkownik dostaje e-mail z linkiem do ustawienia hasła.
* Zablokowany użytkownik nie może się zalogować, a jego wcześniejsze operacje pozostają w historii.

### US-U03: Dostęp klienta do Panelu Klienta
**Jako** najemca lub kupujący **chcę** zalogować się do Panelu Klienta, **aby** sprawdzić swoją umowę, płatności i zgłoszenia bez dzwonienia do biura.

**Kryteria akceptacji:**
* Konto klienta zakłada handlowiec lub opiekun najmu, a klient dostaje e-mail z linkiem do ustawienia hasła.
* Klient widzi wyłącznie swoje dane; próba otwarcia danych innego klienta kończy się komunikatem o braku dostępu.
* Klient nie ma dostępu do żadnego modułu wewnętrznego (lokale, cennik, raporty).
