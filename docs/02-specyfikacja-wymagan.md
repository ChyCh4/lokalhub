# Specyfikacja wymagań – LokalHub

Wersja 1.0 · kamień milowy M2 · projekt LH-2026

## 1. Cel dokumentu

Dokument zbiera wymagania funkcjonalne i niefunkcjonalne systemu LokalHub w jednym miejscu. Szczegółowe opisy wymagań oraz historyjki użytkownika z kryteriami akceptacji znajdują się w plikach roboczych modułów (sekcja 4). Na podstawie tego dokumentu powstają zadania w Jirze, projekt systemu (`05-projekt-systemu.md`) i plan testów.

## 2. Zakres i priorytety

Priorytety według zakresu MVP ustalonego na spotkaniu startowym: **musi być** – system bez tego nie rozwiązuje problemu klienta; **powinno być** – wchodzi, jeśli zdążymy przed 23.01.2027; **może być** – kolejny etap rozwoju.

| Moduł | Priorytet | Właściciel | Plik z wymaganiami |
| --- | --- | --- | --- |
| Użytkownicy, logowanie i role | musi być | Brajan Arendt | [LH-7](robocze/LH-7-wymagania-lokale.md) |
| Inwestycje i lokale ze statusami | musi być | Brajan Arendt | [LH-7](robocze/LH-7-wymagania-lokale.md) |
| Sprzedaż: klienci, rezerwacje, umowy, transze | musi być | Jakub Kalinowski | [LH-8](robocze/LH-8-wymagania-sprzedaz.md) |
| Dashboard | musi być | Jakub Kalinowski | [LH-8](robocze/LH-8-wymagania-sprzedaz.md) |
| Najem: umowy najmu | musi być | Igor Mierzejek | [LH-10](robocze/LH-10-wymagania-najem.md) |
| Rozliczenia: naliczanie czynszu, wpłaty, zaległości | musi być | Igor Mierzejek | [LH-10](robocze/LH-10-wymagania-najem.md) |
| Zgłoszenia usterek i awarii | musi być | Bartek Celmer | [LH-9](robocze/LH-9-wymagania-zgloszenia.md) |
| Cennik z historią i raport dane.gov.pl | powinno być | Brajan Arendt | [LH-7](robocze/LH-7-wymagania-lokale.md) |
| Panel Klienta | powinno być | Igor Mierzejek | [LH-10](robocze/LH-10-wymagania-najem.md) |
| Protokoły zdawczo-odbiorcze | powinno być | Bartek Celmer | [LH-9](robocze/LH-9-wymagania-zgloszenia.md) |
| Raporty z eksportem CSV/PDF | powinno być | Jakub Kalinowski | [LH-8](robocze/LH-8-wymagania-sprzedaz.md) |
| Media według liczników | może być | Igor Mierzejek | [LH-10](robocze/LH-10-wymagania-najem.md) |
| Zdjęcia w zgłoszeniach i protokołach | może być | Bartek Celmer | [LH-9](robocze/LH-9-wymagania-zgloszenia.md) |

**Poza zakresem projektu:** płatności online i integracja z bankiem, wystawianie faktur i księgowość, natywna aplikacja mobilna, strona marketingowa i integracje z portalami ogłoszeniowymi, import danych z Excela (migracja jednorazowa skryptem, bez funkcji w aplikacji).

## 3. Użytkownicy systemu

| Rola | Kto to jest | Główne zadania w systemie |
| --- | --- | --- |
| Administrator | osoba zarządzająca systemem po stronie klienta | konta, role, konfiguracja |
| Zarząd | członkowie zarządu dewelopera | dashboard, raporty (tylko podgląd) |
| Kierownik sprzedaży | szef działu sprzedaży | ceny, statusy lokali, nadzór nad sprzedażą |
| Handlowiec | pracownik biura sprzedaży | klienci, rezerwacje, umowy sprzedaży |
| Opiekun najmu | pracownik obsługujący najem | umowy najmu, protokoły, kontakt z najemcami |
| Dział techniczny | technicy i ich kierownik | zgłoszenia, zmiany lokatorskie, protokoły |
| Księgowość | pracownicy księgowości | transze, naliczenia, wpłaty, zaległości |
| Klient | kupujący lub najemca | Panel Klienta: płatności, dokumenty, zgłoszenia |

## 4. Wymagania funkcjonalne

Pełna treść każdego wymagania i historyjki użytkownika z kryteriami akceptacji – w plikach roboczych.

### Inwestycje i lokale – [LH-7](robocze/LH-7-wymagania-lokale.md)
| ID | Wymaganie |
| --- | --- |
| WF-L01 | Struktura: inwestycja → budynek → piętro → lokal |
| WF-L02 | Kartoteka lokalu: typ, przeznaczenie (sprzedaż/najem), parametry, pomieszczenia przynależne |
| WF-L03 | Statusy lokalu zmieniane automatycznie przez sprzedaż i najem; ręcznie tylko kierownik i administrator |
| WF-L04 | Widok lokali piętro po piętrze z kolorami statusów oraz lista z filtrami |
| WF-L05 | Historia zdarzeń lokalu |

### Cennik i raport dane.gov.pl – [LH-7](robocze/LH-7-wymagania-lokale.md)
| ID | Wymaganie |
| --- | --- |
| WF-C01 | Cena za m², cena całkowita i ceny pomieszczeń przynależnych |
| WF-C02 | Zmiana ceny tylko przez kierownika i administratora, z datą obowiązywania |
| WF-C03 | Pełna, nieedytowalna historia cen |
| WF-C04 | Codzienny automatyczny plik z cenami do dane.gov.pl |
| WF-C05 | Rejestr wygenerowanych plików i komunikat o błędzie |

### Użytkownicy i role – [LH-7](robocze/LH-7-wymagania-lokale.md)
| ID | Wymaganie |
| --- | --- |
| WF-U01 | Logowanie e-mailem i hasłem, wygaśnięcie sesji po 30 min bezczynności |
| WF-U02 | 8 ról, użytkownik może mieć kilka |
| WF-U03 | Zarządzanie kontami pracowników, blokowanie zamiast usuwania |
| WF-U04 | Konta klientów z dostępem tylko do własnych danych |
| WF-U05 | Reset hasła jednorazowym linkiem |

### Sprzedaż – [LH-8](robocze/LH-8-wymagania-sprzedaz.md)
| ID | Wymaganie |
| --- | --- |
| WF-S01 | Kartoteka klientów (osoby i firmy) z historią rezerwacji i umów |
| WF-S02 | Rezerwacja tylko wolnego lokalu z blokadą podwójnej rezerwacji |
| WF-S03 | Automatyczne wygaśnięcie i anulowanie rezerwacji |
| WF-S04 | Umowy sprzedaży z utrwaloną ceną transakcyjną |
| WF-S05 | Harmonogram transz z kontrolą sumy |
| WF-S06 | Rejestracja wpłat i automatyczne oznaczanie zaległości |

### Raporty i dashboard – [LH-8](robocze/LH-8-wymagania-sprzedaz.md)
| ID | Wymaganie |
| --- | --- |
| WF-R01 | Dashboard KPI dla inwestycji i zbiorczo |
| WF-R02 | Wykresy sprzedaży i wpływów |
| WF-R03 | Raporty z filtrami i eksportem CSV/PDF |

### Najem – [LH-10](robocze/LH-10-wymagania-najem.md)
| ID | Wymaganie |
| --- | --- |
| WF-N01 | Najemcy we wspólnej kartotece klientów |
| WF-N02 | Umowa najmu tylko dla wolnego lokalu na wynajem |
| WF-N03 | Przypomnienia o końcu umowy 60 i 30 dni wcześniej, przedłużenie lub zakończenie |
| WF-N04 | Wpłata i rozliczenie kaucji |

### Rozliczenia – [LH-10](robocze/LH-10-wymagania-najem.md)
| ID | Wymaganie |
| --- | --- |
| WF-RZ01 | Automatyczne naliczanie czynszu pierwszego dnia miesiąca |
| WF-RZ02 | Media według liczników i stawek |
| WF-RZ03 | Odczyty liczników przez pracownika lub najemcę |
| WF-RZ04 | Wpłaty i automatyczne zaległości |
| WF-RZ05 | Lista zaległości najemców |

### Panel Klienta – [LH-10](robocze/LH-10-wymagania-najem.md)
| ID | Wymaganie |
| --- | --- |
| WF-K01 | Pulpit: kwota do zapłaty, termin, umowy, zgłoszenia |
| WF-K02 | Pobieranie umowy i protokołu w PDF |
| WF-K03 | Harmonogram transz lub historia naliczeń (tylko podgląd) |
| WF-K04 | Zgłaszanie usterek i podawanie stanów liczników |

### Zgłoszenia – [LH-9](robocze/LH-9-wymagania-zgloszenia.md)
| ID | Wymaganie |
| --- | --- |
| WF-Z01 | Zgłoszenie dla lokalu: usterka, awaria lub zmiana lokatorska |
| WF-Z02 | Zgłoszenia od klienta w Panelu Klienta lub od pracownika w jego imieniu |
| WF-Z03 | Statusy, przypisanie technika i termin |
| WF-Z04 | Wycena zmian lokatorskich akceptowana przez klienta |
| WF-Z05 | Tablica i lista zgłoszeń z filtrami, wyróżnienie zgłoszeń po terminie |
| WF-Z06 | Powiadomienia e-mail o zmianach statusu |

### Protokoły – [LH-9](robocze/LH-9-wymagania-zgloszenia.md)
| ID | Wymaganie |
| --- | --- |
| WF-P01 | Protokół przekazania z licznikami, kluczami i uwagami |
| WF-P02 | Protokół zwrotu z potrąceniami z kaucji |
| WF-P03 | Zdjęcia; wady z protokołu tworzą zgłoszenia |
| WF-P04 | Protokoły nieedytowalne po zatwierdzeniu, PDF do podpisu |

## 5. Wymagania niefunkcjonalne

| ID | Obszar | Wymaganie |
| --- | --- | --- |
| WNF-01 | Bezpieczeństwo | Hasła wyłącznie jako skrót (ASP.NET Core Identity), min. 10 znaków, cyfra i wielka litera |
| WNF-02 | Bezpieczeństwo | Cała komunikacja po HTTPS (Cloudflare na serwerze) |
| WNF-03 | Bezpieczeństwo | Blokada konta na 15 min po 5 nieudanych logowaniach |
| WNF-04 | RODO | Dane klientów widoczne tylko dla ról, które ich potrzebują; dziennik wyświetleń i zmian danych osobowych |
| WNF-05 | Uprawnienia | Uprawnienia sprawdzane w API, nie tylko ukrywane w interfejsie |
| WNF-06 | Wydajność | Listy do 500 lokali ładują się w mniej niż 2 s na serwerze testowym |
| WNF-07 | Dostępność | System dostępny co najmniej 99% czasu w godzinach pracy biura; monitoring Uptime Kuma z powiadomieniem o awarii |
| WNF-08 | Kopie zapasowe | Codzienna kopia bazy danych przechowywana przez 14 dni |
| WNF-09 | Przeglądarki | Aktualne wersje Chrome, Edge i Firefox |
| WNF-10 | Responsywność | Wszystkie ekrany działają na telefonie (szerokość od 375 px); Panel Klienta projektowany najpierw pod telefon |
| WNF-11 | Język | Interfejs w języku polskim, kwoty w PLN, daty w formacie DD.MM.RRRR |
| WNF-12 | Zgodność z prawem | Raport cen zgodny z ustawą o jawności cen mieszkań i wzorem ministerstwa |

## 6. Powiązanie z celami projektu

| Cel z karty projektu | Wymagania, które go realizują |
| --- | --- |
| C1 – wszystkie lokale w systemie, praca bez Excela | WF-L01, WF-L02, WF-S01, WF-N02 |
| C2 – zero podwójnych rezerwacji | WF-S02, WF-L03 |
| C3 – automatyczny dzienny raport do dane.gov.pl | WF-C04, WF-C05 |
| C4 – zaległości widoczne w dniu terminu | WF-S06, WF-RZ04, WF-RZ05 |
| C5 – mniej telefonów najemców do biura | WF-K01–WF-K04, WF-Z01, WF-Z06 |
| C6 – przeszkolenie użytkowników | WNF-10, WNF-11 (prosty, polski interfejs) i instrukcje użytkownika |
