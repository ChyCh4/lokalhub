# Wymagania funkcjonalne i User Stories – Moduł Zgłoszenia usterek i awarii oraz Protokoły (LH-9)

## 1. Wymagania funkcjonalne

### Moduł: Zgłoszenia usterek i awarii
* **WF-Z01 (Rejestracja zgłoszenia):** System umożliwia zarejestrowanie zgłoszenia dla konkretnego lokalu z danymi: typ (*Usterka* – lokal kupiony, w okresie rękojmi; *Awaria* – lokal wynajmowany; *Zmiana lokatorska* – lokal w budowie), tytuł, opis, zgłaszający oraz opcjonalne zdjęcia.
* **WF-Z02 (Kanały zgłoszeń):** Zgłoszenie może utworzyć klient w Panelu Klienta albo pracownik (opiekun najmu, handlowiec, dział techniczny) w imieniu klienta, np. po rozmowie telefonicznej.
* **WF-Z03 (Statusy i przypisanie):** Każde zgłoszenie ma status *Nowe*, *W naprawie* lub *Zamknięte*. Dział techniczny przypisuje zgłoszenie do technika i ustala termin realizacji; zmiana statusu zapisuje datę i autora.
* **WF-Z04 (Zmiany lokatorskie):** Dla zgłoszenia typu *Zmiana lokatorska* dział techniczny wpisuje wycenę, a klient akceptuje ją lub odrzuca w Panelu Klienta; prace rozpoczynają się dopiero po akceptacji.
* **WF-Z05 (Lista i filtry):** System prezentuje zgłoszenia w formie tablicy kolumn według statusu oraz listy z filtrowaniem po inwestycji, lokalu, typie, statusie, techniku i terminie; zgłoszenia po terminie są wyróżnione.
* **WF-Z06 (Powiadomienia):** Klient otrzymuje e-mail przy zmianie statusu swojego zgłoszenia, a technik przy przypisaniu mu nowego zgłoszenia.

### Moduł: Protokoły zdawczo-odbiorcze
* **WF-P01 (Protokół przekazania):** System umożliwia sporządzenie protokołu przekazania lokalu kupującemu lub najemcy z datą, stanami liczników, listą przekazanych kluczy oraz uwagami do stanu lokalu.
* **WF-P02 (Protokół zwrotu):** Przy zakończeniu najmu system umożliwia sporządzenie protokołu zwrotu z tymi samymi danymi oraz wskazaniem szkód, które mogą zostać potrącone z kaucji.
* **WF-P03 (Zdjęcia i wady):** Do protokołu można dodać zdjęcia; każda wada wpisana w protokole przekazania lokalu sprzedanego automatycznie tworzy zgłoszenie typu *Usterka*.
* **WF-P04 (Archiwum i PDF):** Protokoły są przechowywane przy lokalu i umowie, nie można ich edytować po zatwierdzeniu, a system generuje z nich plik PDF do podpisu.

---

## 2. Historyjki użytkownika (User Stories) i kryteria akceptacji

### US-Z01: Zgłoszenie awarii przez najemcę
**Jako** najemca **chcę** zgłosić awarię w Panelu Klienta i dodać zdjęcie, **aby** nie musieć dzwonić do biura i mieć pewność, że zgłoszenie nie zginie.

**Kryteria akceptacji:**
* Formularz wymaga wybrania kategorii i wpisania opisu; zdjęcia są opcjonalne (do 5 plików JPG lub PNG).
* Po wysłaniu zgłoszenie ma status *Nowe* i jest widoczne w Panelu Klienta wraz z datą.
* Klient widzi wyłącznie zgłoszenia dotyczące swoich lokali.

### US-Z02: Przypisanie zgłoszenia do technika
**Jako** pracownik działu technicznego **chcę** przypisać nowe zgłoszenie do technika i ustalić termin, **aby** każde zgłoszenie miało osobę odpowiedzialną.

**Kryteria akceptacji:**
* Przypisanie technika zmienia status na *W naprawie*.
* Technik dostaje e-mail z linkiem do zgłoszenia.
* Zgłoszenia, których termin minął, a status nie jest *Zamknięte*, są oznaczone na liście kolorem.

### US-Z03: Zamknięcie zgłoszenia
**Jako** technik **chcę** zamknąć zgłoszenie z krótkim opisem wykonanej pracy, **aby** klient i biuro wiedzieli, że problem został rozwiązany.

**Kryteria akceptacji:**
* Zamknięcie wymaga wpisania opisu wykonanych prac.
* Klient dostaje e-mail o zamknięciu zgłoszenia.
* Zamknięte zgłoszenie pozostaje w historii lokalu.

### US-Z04: Wycena zmiany lokatorskiej
**Jako** kupujący **chcę** zaakceptować albo odrzucić wycenę zmiany lokatorskiej w Panelu Klienta, **aby** decydować o kosztach przed rozpoczęciem prac.

**Kryteria akceptacji:**
* Klient widzi kwotę i opis zakresu prac.
* Po akceptacji zgłoszenie przechodzi do statusu *W naprawie*, po odrzuceniu do *Zamknięte* z adnotacją.
* Decyzja klienta jest zapisana z datą.

### US-P01: Protokół przekazania lokalu
**Jako** opiekun najmu lub pracownik działu technicznego **chcę** sporządzić protokół przekazania w systemie, **aby** stan lokalu i liczników był udokumentowany bez papierowych formularzy.

**Kryteria akceptacji:**
* Protokół wymaga daty, stanów wszystkich liczników lokalu i liczby przekazanych kluczy.
* Można dodać zdjęcia i wpisać wady.
* Po zatwierdzeniu protokołu nie można edytować, a system tworzy plik PDF.
* Stany liczników z protokołu stają się pierwszym odczytem do rozliczeń mediów.

### US-P02: Protokół zwrotu lokalu
**Jako** opiekun najmu **chcę** sporządzić protokół zwrotu z listą szkód, **aby** rozliczyć kaucję najemcy na podstawie udokumentowanego stanu lokalu.

**Kryteria akceptacji:**
* System pokazuje obok siebie dane z protokołu przekazania i zwrotu.
* Do każdej szkody można wpisać kwotę potrącenia.
* Suma potrąceń nie może przekroczyć kwoty kaucji z umowy najmu.
