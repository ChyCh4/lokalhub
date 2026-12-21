# Projekt systemu LokalHub

Dokument opisuje architekturę, model danych i zasady budowy API. Jest podstawą do pisania kodu w sprintach 2–4. Model danych należy uzgodnić ze schematem ERD w draw.io (LH-14) i ze specyfikacją wymagań (LH-11); zmiany wprowadzamy pull requestem do tego pliku.

## 1. Architektura

LokalHub to aplikacja webowa w architekturze **MVC** z oddzielonym front-endem:

| Warstwa MVC | Gdzie w projekcie | Technologia |
| --- | --- | --- |
| Model | `app/backend/Models` + baza danych | C#, Entity Framework Core, MySQL |
| Controller | `app/backend/Controllers` | ASP.NET Core Web API (.NET 10) |
| View | `app/frontend` | React + TypeScript, MUI |

Przepływ żądania: przeglądarka (React) → `fetch` z tokenem JWT → kontroler API → serwis z logiką → `AppDbContext` (EF Core) → MySQL. Odpowiedzi zawsze w JSON.

Środowiska:

| Środowisko | Gdzie | Baza |
| --- | --- | --- |
| Lokalne | komputer każdego z zespołu | własny MySQL 8.4 |
| Testowe | VPS z Windows Server (LH-13), za Cloudflare (HTTPS) | MySQL na serwerze |

Monitoring dostępności: Uptime Kuma. Analityka ruchu: Umami.

### Wzorzec Singleton

W ASP.NET Core Singleton realizujemy przez kontener zależności (`builder.Services.AddSingleton<...>()`), a nie przez statyczne pole. Jedna instancja na całą aplikację mają:

* `RaportDaneGovGenerator` – generator dziennego pliku do dane.gov.pl, uruchamiany raz dziennie przez usługę w tle (`BackgroundService`),
* `AppSettings` – ustawienia aplikacji wczytane z `appsettings.json` (np. godzina generowania raportu, ważność rezerwacji).

Serwisy pracujące na bazie (`AddScoped`) oraz `AppDbContext` **nie** mogą być singletonami, bo `DbContext` nie jest bezpieczny dla wielu wątków.

## 2. Struktura katalogów

### Back-end (`app/backend`)

```
Controllers/     kontrolery API, jeden na moduł
Models/          encje EF Core (tabele bazy)
Models/Enums/    statusy i typy
Dtos/            obiekty wysyłane i odbierane przez API
Services/        logika biznesowa (np. blokada rezerwacji, naliczanie czynszu)
Data/            AppDbContext i konfiguracja encji
Migrations/      migracje EF Core (generowane, nie edytujemy ręcznie)
```

### Front-end (`app/frontend/src`)

```
api/             funkcje wywołujące API, jeden plik na moduł (np. lokale.ts)
components/      wspólne komponenty (layout, tabele, statusy)
pages/<modul>/   ekrany danego modułu
theme/           motyw MUI
types/           typy TypeScript odpowiadające DTO z API
```

## 3. Model danych

Nazwy tabel i pól w kodzie są po angielsku, opisy w dokumentacji po polsku. Kwoty: `decimal(12,2)` w PLN. Daty: `DATE` lub `DATETIME` w UTC.

```mermaid
erDiagram
    Investment ||--o{ Building : "ma"
    Building ||--o{ Floor : "ma"
    Floor ||--o{ Unit : "ma"
    Unit |o--o{ Unit : "pomieszczenia przynależne"
    Unit ||--o{ UnitPrice : "historia cen"
    Unit ||--o{ UnitHistory : "historia zdarzeń"
    Unit ||--o{ Reservation : "rezerwacje"
    Unit ||--o{ SaleContract : "umowy sprzedaży"
    Unit ||--o{ RentalContract : "umowy najmu"
    Unit ||--o{ Ticket : "zgłoszenia"
    Unit ||--o{ Handover : "protokoły"
    Unit ||--o{ MeterReading : "odczyty liczników"
    Client ||--o{ Reservation : "składa"
    Client ||--o{ SaleContract : "zawiera"
    Client ||--o{ RentalContract : "zawiera"
    Client ||--o{ Ticket : "zgłasza"
    Reservation |o--o| SaleContract : "przechodzi w"
    SaleContract ||--o{ Installment : "transze"
    RentalContract ||--o{ RentCharge : "naliczenia"
    Installment ||--o{ Payment : "wpłaty"
    RentCharge ||--o{ Payment : "wpłaty"
    User |o--o| Client : "konto klienta"
    User ||--o{ Ticket : "technik"

    Investment {
        int Id PK
        string Name
        string Address
    }
    Building {
        int Id PK
        int InvestmentId FK
        string Code
    }
    Floor {
        int Id PK
        int BuildingId FK
        int Number
    }
    Unit {
        int Id PK
        int FloorId FK
        int ParentUnitId FK "komórka / miejsce postojowe przypisane do lokalu"
        string Number "np. A.3.04"
        string Type "Apartment, Commercial, Storage, Parking"
        string Purpose "Sale, Rent"
        decimal Area
        int Rooms
        string Exposure
        decimal BalconyArea
        string Status "Available, Reserved, Sold, Rented, Withdrawn"
    }
    UnitPrice {
        int Id PK
        int UnitId FK
        decimal PricePerM2
        decimal TotalPrice
        date ValidFrom
        string ChangedByUserId FK
        datetime ChangedAt
    }
    UnitHistory {
        int Id PK
        int UnitId FK
        string Event
        string Description
        string UserId FK
        datetime CreatedAt
    }
    PriceReport {
        int Id PK
        date ReportDate
        string FileName
        string Status "Generated, Sent, Error"
        string Message
    }
    Client {
        int Id PK
        string Kind "Person, Company"
        string FirstName
        string LastName
        string CompanyName
        string TaxId "NIP"
        string Pesel
        string Email
        string Phone
        string UserId FK "konto w Panelu Klienta"
    }
    Reservation {
        int Id PK
        int UnitId FK
        int ClientId FK
        string SalesRepId FK
        datetime CreatedAt
        date ValidUntil
        decimal Fee
        string Status "Active, Expired, Cancelled, Completed"
    }
    SaleContract {
        int Id PK
        string Number
        string Kind "Reservation, Developer, Preliminary"
        int UnitId FK
        int ClientId FK
        int ReservationId FK
        date SignedAt
        decimal Price
        string ScanPath
    }
    Installment {
        int Id PK
        int SaleContractId FK
        string Stage
        decimal Amount
        date DueDate
        string Status "Pending, Paid, PartiallyPaid, Overdue"
    }
    RentalContract {
        int Id PK
        string Number
        int UnitId FK
        int ClientId FK
        date StartDate
        date EndDate
        decimal Rent
        decimal Deposit
        int PaymentDay
        string Status "Active, Ended, Terminated"
    }
    RentCharge {
        int Id PK
        int RentalContractId FK
        string Period "RRRR-MM"
        decimal Rent
        decimal Utilities
        date DueDate
        string Status "Pending, Paid, PartiallyPaid, Overdue"
    }
    Payment {
        int Id PK
        int InstallmentId FK "albo"
        int RentChargeId FK "albo"
        date PaidAt
        decimal Amount
    }
    MeterReading {
        int Id PK
        int UnitId FK
        string MeterType "ColdWater, HotWater, Electricity, Heat"
        decimal Value
        date ReadAt
        string PhotoPath
    }
    Handover {
        int Id PK
        int UnitId FK
        string Kind "Handover, Return"
        int SaleContractId FK
        int RentalContractId FK
        date Date
        int KeysCount
        string Notes
        decimal Deductions "potrącenia z kaucji przy zwrocie"
        bool IsApproved
        string EmployeeId FK
    }
    Ticket {
        int Id PK
        int UnitId FK
        int ClientId FK
        string Kind "Defect, Failure, TenantChange"
        string Title
        string Description
        string Status "New, InProgress, Closed"
        string TechnicianId FK
        datetime CreatedAt
        date DueDate
        datetime ClosedAt
        decimal QuoteAmount "wycena zmiany lokatorskiej"
        string QuoteDecision "Pending, Accepted, Rejected"
        string Resolution "opis wykonanych prac"
    }
    User {
        string Id PK "ASP.NET Core Identity"
        string Email
        string FirstName
        string LastName
        bool IsBlocked
    }
```

Słownik statusów lokalu (tak samo w API, bazie i interfejsie):

| W kodzie | W interfejsie | Kto zmienia |
| --- | --- | --- |
| `Available` | Dostępny | system po anulowaniu/wygaśnięciu rezerwacji, kierownik ręcznie |
| `Reserved` | Zarezerwowany | system przy założeniu rezerwacji |
| `Sold` | Sprzedany | system przy zawarciu umowy sprzedaży |
| `Rented` | Wynajęty | system przy aktywnej umowie najmu |
| `Withdrawn` | Wycofany | kierownik sprzedaży lub administrator ręcznie |

Reguły pilnowane w bazie, nie tylko w interfejsie:

* jedna aktywna rezerwacja na lokal – unikalny indeks na `Reservation(UnitId)` dla `Status = Active` (w MySQL przez kolumnę wyliczaną) oraz transakcja przy zapisie,
* unikalny numer lokalu na piętrze – indeks na `Unit(FloorId, Number)` (numer zawiera oznaczenie budynku, np. A.3.04),
* `UnitPrice` i `UnitHistory` tylko dopisujemy, nigdy nie edytujemy i nie usuwamy.

## 4. API

Zasady wspólne dla wszystkich modułów:

* adres: `/api/<zasób>` w liczbie mnogiej, np. `/api/units`, `/api/reservations`,
* metody: `GET` lista i szczegóły, `POST` dodanie, `PUT` edycja, `DELETE` tylko tam, gdzie usuwanie ma sens (zamiast usuwania zwykle zmiana statusu),
* listy przyjmują filtry w parametrach, np. `GET /api/units?buildingId=1&status=Available`,
* błędy zwracamy jako `ProblemDetails` (wbudowane w ASP.NET Core) z polskim komunikatem w `detail`,
* kody odpowiedzi: `200` OK, `201` utworzono, `400` błędne dane, `401` niezalogowany, `403` brak uprawnień, `404` nie znaleziono, `409` konflikt (np. lokal już zarezerwowany),
* każdy endpoint poza logowaniem wymaga tokenu: nagłówek `Authorization: Bearer <token>`,
* uprawnienia: `[Authorize(Roles = "...")]` na kontrolerze lub akcji,
* opis endpointów generuje OpenAPI pod `/openapi/v1.json`; panel do klikania (Swagger UI) dodajemy razem z aktualizacją paczki w LH-18.

Podstawowe endpointy:

| Moduł | Endpointy | Właściciel |
| --- | --- | --- |
| Logowanie i konta | `POST /api/auth/login`, `POST /api/auth/reset-password`, `GET/POST/PUT /api/users` | Brajan |
| Inwestycje i lokale | `/api/investments`, `/api/buildings`, `/api/units`, `GET /api/units/{id}/history`, `PUT /api/units/{id}/status` | Brajan |
| Cennik | `GET /api/units/{id}/prices`, `POST /api/units/{id}/prices`, `GET /api/price-reports` | Brajan |
| Sprzedaż | `/api/clients`, `/api/reservations`, `/api/sale-contracts`, `/api/installments`, `POST /api/installments/{id}/payments` | Jakub |
| Dashboard i raporty | `GET /api/dashboard`, `GET /api/reports/sales`, `GET /api/reports/overdue` | Jakub |
| Najem i rozliczenia | `/api/rental-contracts`, `/api/rent-charges`, `POST /api/rent-charges/{id}/payments`, `/api/meter-readings` | Igor |
| Panel klienta | `GET /api/me/contracts`, `GET /api/me/payments`, `GET/POST /api/me/tickets` | Igor |
| Zgłoszenia i protokoły | `/api/tickets`, `/api/handovers` | Bartek |

## 5. Logowanie i role

* ASP.NET Core Identity przechowuje użytkowników i role w tej samej bazie MySQL,
* po zalogowaniu API zwraca token JWT ważny 30 minut z rolami użytkownika,
* front-end trzyma token w pamięci aplikacji i dołącza go do każdego żądania w `api/client.ts`,
* menu boczne pokazuje tylko moduły dostępne dla ról z tokenu, a API i tak sprawdza uprawnienia po swojej stronie.

| Rola | Dostęp |
| --- | --- |
| Administrator | wszystko, konta i role |
| Zarząd | podgląd wszystkiego, dashboard i raporty |
| Kierownik sprzedaży | lokale, cennik, sprzedaż, raporty |
| Handlowiec | lokale (podgląd), klienci, rezerwacje, umowy sprzedaży |
| Opiekun najmu | lokale (podgląd), najem, protokoły |
| Dział techniczny | zgłoszenia, protokoły |
| Księgowość | transze, naliczenia, wpłaty, raporty zaległości |
| Klient | wyłącznie Panel Klienta i własne dane |

## 6. Konfiguracja lokalna

* hasło do bazy nie trafia do repozytorium – każdy ustawia je przez `dotnet user-secrets set "ConnectionStrings:Default" "server=localhost;database=lokalhub;user=root;password=..."`,
* bazę tworzy się poleceniem `dotnet ef database update` w `app/backend`,
* front-end czyta adres API z pliku `.env.local` (`VITE_API_URL=http://localhost:5089`), który nie trafia do repozytorium.
