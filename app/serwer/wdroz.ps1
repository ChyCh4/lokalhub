#Requires -RunAsAdministrator
# Pobiera kod LokalHub z GitHuba, buduje go i uruchamia jako usluge Windows "LokalHub".
# Uruchamiaj po kazdej zmianie w main, ktora ma trafic na serwer testowy.

param([string]$Galaz = 'main')

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$Katalog = 'C:\LokalHub'
$Robocze = "$Katalog\robocze"
$Nowa = "$Katalog\nowa"
$Aplikacja = "$Katalog\aplikacja"
$Poprzednia = "$Katalog\poprzednia"
$PlikKonfiguracji = "$Katalog\appsettings.Production.json"
$Usluga = 'LokalHub'
$Adres = 'http://127.0.0.1:5000'

$env:Path = "C:\Program Files\dotnet;C:\Program Files\nodejs;$env:Path"
$env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
$env:DOTNET_NOLOGO = '1'

function Krok($tekst) { Write-Host "`n== $tekst" -ForegroundColor Cyan }

function Sprawdz($opis) {
    if ($LASTEXITCODE -ne 0) { throw "$opis nie powiodlo sie (kod $LASTEXITCODE)." }
}

function Usun($sciezka) {
    if (Test-Path $sciezka) { Remove-Item $sciezka -Recurse -Force }
}

function CzyDziala {
    foreach ($proba in 1..20) {
        try {
            # /api/clients czyta z bazy, wiec sprawdza aplikacje razem z MySQL
            Invoke-WebRequest "$Adres/api/clients" -UseBasicParsing -TimeoutSec 10 | Out-Null
            Invoke-WebRequest "$Adres/" -UseBasicParsing -TimeoutSec 10 | Out-Null
            return $true
        } catch {
            Start-Sleep -Seconds 2
        }
    }
    return $false
}

if (-not (Test-Path $PlikKonfiguracji)) { throw 'Najpierw uruchom instaluj-serwer.ps1.' }

Krok "Pobieranie kodu z galezi $Galaz"
Usun $Robocze
Usun $Nowa
New-Item -ItemType Directory $Robocze | Out-Null
Invoke-WebRequest "https://github.com/fourstack-dev/lokalhub/archive/refs/heads/$Galaz.zip" -OutFile "$Robocze\kod.zip" -UseBasicParsing
Expand-Archive "$Robocze\kod.zip" "$Robocze\kod"
$kod = (Get-ChildItem "$Robocze\kod" -Directory | Select-Object -First 1).FullName

Krok 'Budowanie front-endu'
Push-Location "$kod\app\frontend"
try {
    & npm.cmd ci --no-audit --no-fund
    Sprawdz 'npm ci'
    & npm.cmd run build
    Sprawdz 'npm run build'
} finally { Pop-Location }

Krok 'Budowanie back-endu'
& dotnet publish "$kod\app\backend\LokalHub.Api.csproj" -c Release -o $Nowa
Sprawdz 'dotnet publish'
New-Item -ItemType Directory -Force "$Nowa\wwwroot" | Out-Null
Copy-Item "$kod\app\frontend\dist\*" "$Nowa\wwwroot" -Recurse -Force
Copy-Item $PlikKonfiguracji $Nowa

Krok 'Aktualizacja bazy danych'
$ef = "$Katalog\narzedzia\dotnet-ef.exe"
if (-not (Test-Path $ef)) {
    & dotnet tool install dotnet-ef --version '10.*' --tool-path "$Katalog\narzedzia"
    Sprawdz 'Instalacja dotnet-ef'
}
$env:DOTNET_ROOT = 'C:\Program Files\dotnet'
$env:ConnectionStrings__Default = (Get-Content $PlikKonfiguracji -Raw | ConvertFrom-Json).ConnectionStrings.Default
Push-Location "$kod\app\backend"
try {
    & $ef database update
    Sprawdz 'dotnet ef database update'
} finally {
    Pop-Location
    $env:ConnectionStrings__Default = $null
}

Krok 'Podmiana aplikacji i start uslugi'
if (-not (Get-Service $Usluga -ErrorAction SilentlyContinue)) {
    New-Service -Name $Usluga -BinaryPathName "$Aplikacja\LokalHub.Api.exe --contentRoot $Aplikacja" -DisplayName 'LokalHub' -StartupType Automatic -DependsOn 'MySQL84' | Out-Null
    # Osobne konto uslugi bez uprawnien administratora
    & sc.exe config $Usluga obj= "NT SERVICE\$Usluga" | Out-Null
    Sprawdz 'Ustawienie konta uslugi'
    & sc.exe failure $Usluga reset= 86400 actions= restart/60000/restart/60000/restart/60000 | Out-Null
    Sprawdz 'Ustawienie restartu uslugi'
    if (-not [Diagnostics.EventLog]::SourceExists('LokalHub.Api')) {
        New-EventLog -LogName Application -Source 'LokalHub.Api'
    }
}
Stop-Service $Usluga
Usun $Poprzednia
if (Test-Path $Aplikacja) { Move-Item $Aplikacja $Poprzednia }
Move-Item $Nowa $Aplikacja
& icacls.exe $Aplikacja /grant "NT SERVICE\${Usluga}:(OI)(CI)RX" /q | Out-Null
Sprawdz 'Nadanie uprawnien do katalogu aplikacji'
Start-Service $Usluga -ErrorAction Continue

if (-not (CzyDziala)) {
    if (Test-Path $Poprzednia) {
        Write-Host 'Nowa wersja nie odpowiada, wracam do poprzedniej.' -ForegroundColor Yellow
        Stop-Service $Usluga
        Move-Item $Aplikacja $Nowa
        Move-Item $Poprzednia $Aplikacja
        Start-Service $Usluga
    }
    throw 'Aplikacja nie odpowiada. Szczegoly: Event Viewer > Windows Logs > Application, zrodlo LokalHub.Api.'
}

Usun $Robocze
Write-Host "`nGotowe. Aplikacja dziala na serwerze pod adresem $Adres" -ForegroundColor Green
