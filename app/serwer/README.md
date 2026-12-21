# Serwer testowy (LH-13)

Jak postawić serwer testowy LokalHub od zera i jak wgrywać na niego nowe wersje.

```
przeglądarka → HTTPS → Cloudflare → tunel (cloudflared) → aplikacja na porcie 5000 → MySQL
```

Aplikacja i baza słuchają tylko wewnątrz serwera. Z internetem łączy je wyłącznie tunel Cloudflare, więc nie trzeba otwierać portów 80 i 443 ani instalować certyfikatu.

| Skrypt | Co robi | Kiedy |
| --- | --- | --- |
| `instaluj-serwer.ps1` | instaluje .NET 10, Node.js i MySQL 8.4, zakłada bazę i hasła | raz |
| `wdroz.ps1` | pobiera kod z `main`, buduje, aktualizuje bazę, uruchamia usługę `LokalHub` | po każdej zmianie |
| `podlacz-cloudflare.ps1` | łączy serwer z tunelem Cloudflare | raz |

## 1. Serwer z Windows Server

Potrzebne minimum: Windows Server 2022 albo 2025 (x64), 2 vCPU, 4 GB RAM, 60 GB dysku.

**Azure for Students** (100 USD na start, bez karty):

1. Załóż konto na [azure.microsoft.com/free/students](https://azure.microsoft.com/free/students) mailem uczelnianym.
2. W [portal.azure.com](https://portal.azure.com) wybierz **Virtual machines → Create → Virtual machine**.
3. Ustaw:
   - Resource group: nowa, `lokalhub-test`,
   - Virtual machine name: `lokalhub-test`,
   - Region: jeden z dozwolonych dla Twojego konta (patrz niżej),
   - Image: `Windows Server 2025 Datacenter`, wersja x64 Gen2,
   - Size: `Standard_B2als_v2` (2 vCPU, 4 GB RAM) albo podobny x64,
   - Username i Password: wymyśl i zapisz w menedżerze haseł,
   - Public inbound ports: **None**.
4. Kliknij **Review + create**, potem **Create**.
5. Po utworzeniu wejdź w maszynę, **Networking → Network settings → Create port rule → Inbound port rule**. Source: **My IP address**, Service: **RDP**, Action: **Allow**. Dzięki temu pulpit zdalny działa tylko z Twojej sieci. Gdy zmieni Ci się adres IP, popraw tę regułę.
6. **Connect → Download RDP file**, otwórz plik i zaloguj się.

Błąd `RequestDisallowedByAzure` oznacza, że region jest zablokowany na koncie studenckim. Dozwolone regiony są w portalu: **Policy → Assignments → Allowed resource deployment regions**. Obecny serwer stoi w **Austria East**.

Maszyna zużywa środki, kiedy jest włączona. Gdy nie jest potrzebna, zatrzymaj ją w portalu przyciskiem **Stop** (samo zamknięcie Windowsa nie wystarczy).

**Inny dostawca:** wybierz VPS z Windows Server 2022/2025 o parametrach jak wyżej, zaloguj się przez pulpit zdalny i przejdź do kroku 2. Ustaw mocne hasło administratora i, jeśli panel na to pozwala, ogranicz port 3389 do swojego adresu IP.

## 2. Instalacja i pierwsze wdrożenie

Na serwerze otwórz **Windows PowerShell** jako administrator (prawy przycisk → Run as administrator) i wklej:

```powershell
$ProgressPreference = 'SilentlyContinue'
New-Item -ItemType Directory -Force C:\skrypty | Out-Null
foreach ($s in 'instaluj-serwer', 'wdroz', 'podlacz-cloudflare') {
    Invoke-WebRequest "https://raw.githubusercontent.com/fourstack-dev/lokalhub/main/app/serwer/$s.ps1" -OutFile "C:\skrypty\$s.ps1" -UseBasicParsing
}
powershell -ExecutionPolicy Bypass -File C:\skrypty\instaluj-serwer.ps1
powershell -ExecutionPolicy Bypass -File C:\skrypty\wdroz.ps1
```

Na końcu powinno być `Gotowe. Aplikacja dziala na serwerze pod adresem http://127.0.0.1:5000`. Otwórz ten adres w przeglądarce na serwerze.

Hasła do bazy są w `C:\LokalHub\hasla.txt`. Przepisz je do menedżera haseł, nie wrzucaj ich do repozytorium ani na czat.

**Bez pulpitu zdalnego (Azure):** w portalu wejdź w maszynę, **Operations → Run command → RunPowerShellScript**, wklej skrypt i kliknij **Run**. Działa z prawami administratora i nie wymaga otwierania portu 3389, więc kroki 5 i 6 z punktu 1 można pominąć. Tak zainstalowano programy na obecnym serwerze. Tokenu Cloudflare nie wklejaj tą drogą, bo skrypt pyta o niego w oknie; do tego potrzebny jest pulpit zdalny.

## 3. Cloudflare

Domena musi być dodana do konta Cloudflare i mieć status **Active**. Poniżej przyjęto adres `test.lokalhub.app`.

**Najpierw blokada dostępu.** Aplikacja nie ma jeszcze logowania, więc bez tego kroku każdy w internecie mógłby czytać i zmieniać dane klientów przez API.

1. W panelu Cloudflare wejdź w **Zero Trust → Integrations → Identity providers → Add new identity provider** i wybierz **One-time PIN**.
2. **Zero Trust → Access controls → Applications**, dodaj aplikację typu **Self-hosted** z adresem `test.lokalhub.app`.
3. Dodaj do niej politykę **Allow** z regułą **Emails** i wpisz adresy osób z zespołu.

**Potem tunel:**

1. **Networking → Tunnels → Create Tunnel**, nazwa `lokalhub-test`, system Windows, 64-bit.
2. Skopiuj polecenie z sekcji **Install and Run**, ale go nie uruchamiaj. Na serwerze uruchom:

   ```powershell
   powershell -ExecutionPolicy Bypass -File C:\skrypty\podlacz-cloudflare.ps1
   ```

   i wklej skopiowane polecenie, gdy skrypt o nie zapyta. Token z tego polecenia działa jak hasło, nie udostępniaj go.
3. Gdy tunel ma status **Healthy**, wejdź w niego: **Routes → Add route → Published application**. Subdomain: `test`, Domain: `lokalhub.app`, Service URL: `http://127.0.0.1:5000`.

## 4. Sprawdzenie

- [ ] `https://test.lokalhub.app` w oknie prywatnym prosi o kod z maila.
- [ ] Po wpisaniu kodu widać LokalHub, a w przeglądarce jest kłódka (HTTPS).
- [ ] W zakładce Sprzedaż da się dodać klienta i po odświeżeniu strony nadal jest na liście.
- [ ] Po restarcie serwera strona wraca sama po kilku minutach.

## Nowa wersja na serwerze

```powershell
powershell -ExecutionPolicy Bypass -File C:\skrypty\wdroz.ps1
```

Inną gałąź wgrasz z parametrem `-Galaz nazwa-galezi`. Jeśli nowa wersja nie wstanie, skrypt wraca do poprzedniej wersji plików. Migracji bazy nie cofa.

## Gdy coś nie działa

| Objaw | Co sprawdzić |
| --- | --- |
| Skrypt się przerwał | Czerwony komunikat mówi, na którym kroku. Po usunięciu przyczyny uruchom skrypt jeszcze raz. |
| Aplikacja nie odpowiada | `Get-Service LokalHub, MySQL84, cloudflared` – wszystkie powinny mieć `Running`. Błędy: Event Viewer → Windows Logs → Application, źródło `LokalHub.Api`. |
| Cloudflare pokazuje błąd 502 | Tunel działa, ale aplikacja nie. Sprawdź usługę `LokalHub`. |
| Cloudflare pokazuje błąd 1033 | Tunel nie działa. Sprawdź usługę `cloudflared`. |
