#Requires -RunAsAdministrator
# Przygotowanie serwera testowego LokalHub (LH-13).
# Instaluje .NET 10 SDK, Node.js LTS i MySQL 8.4, tworzy baze i konfiguracje aplikacji.
# Mozna uruchomic ponownie: kroki, ktore sa juz zrobione, zostana pominiete.
# Teksty sa bez polskich znakow, bo Windows PowerShell 5.1 zle czyta UTF-8 bez BOM.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$Katalog = 'C:\LokalHub'
$Pobrane = "$Katalog\pobrane"
$PlikHasel = "$Katalog\hasla.txt"
$PlikKonfiguracji = "$Katalog\appsettings.Production.json"

$MySqlWersja = '8.4.13.1'
$MySqlMd5 = '538ceec21051924233e72e35550dd4fa'
$MySqlUsluga = 'MySQL84'
$MySqlProgram = 'C:\Program Files\MySQL\MySQL Server 8.4'
$MySqlDane = 'C:\ProgramData\MySQL\MySQL Server 8.4'

function Krok($tekst) { Write-Host "`n== $tekst" -ForegroundColor Cyan }

function Uruchom($plik, [string[]]$argumenty, [int[]]$poprawneKody = @(0)) {
    $proces = Start-Process -FilePath $plik -ArgumentList $argumenty -Wait -PassThru -NoNewWindow
    if ($poprawneKody -notcontains $proces.ExitCode) {
        throw "Polecenie '$plik $argumenty' zakonczylo sie kodem $($proces.ExitCode)."
    }
}

function NoweHaslo {
    $znaki = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'.ToCharArray()
    $bajty = New-Object byte[] 28
    $generator = [Security.Cryptography.RandomNumberGenerator]::Create()
    $generator.GetBytes($bajty)
    $generator.Dispose()
    -join ($bajty | ForEach-Object { $znaki[$_ % $znaki.Length] })
}

function ZapiszTekst($sciezka, $tekst) {
    [IO.File]::WriteAllText($sciezka, $tekst, (New-Object Text.UTF8Encoding $false))
}

Krok 'Katalog C:\LokalHub (dostep tylko dla administratorow)'
New-Item -ItemType Directory -Force $Katalog, $Pobrane | Out-Null
# S-1-5-18 = SYSTEM, S-1-5-32-544 = Administratorzy
Uruchom 'icacls.exe' @($Katalog, '/inheritance:r', '/grant:r', '*S-1-5-18:(OI)(CI)F', '*S-1-5-32-544:(OI)(CI)F')

Krok '.NET 10 SDK'
$dotnet = 'C:\Program Files\dotnet\dotnet.exe'
if ((Test-Path $dotnet) -and ((& $dotnet --list-sdks) -match '^10\.')) {
    Write-Host 'Juz zainstalowane.'
} else {
    Invoke-WebRequest 'https://dot.net/v1/dotnet-install.ps1' -OutFile "$Pobrane\dotnet-install.ps1" -UseBasicParsing
    & "$Pobrane\dotnet-install.ps1" -Channel '10.0' -InstallDir 'C:\Program Files\dotnet'
    if (-not ((& $dotnet --list-sdks) -match '^10\.')) { throw 'Instalacja .NET 10 SDK nie powiodla sie.' }
}

Krok 'Node.js LTS'
$node = 'C:\Program Files\nodejs\node.exe'
if (Test-Path $node) {
    Write-Host "Juz zainstalowane: $(& $node --version)"
} else {
    $wydania = Invoke-RestMethod 'https://nodejs.org/dist/index.json'
    $wersja = ($wydania | Where-Object { $_.lts } | Select-Object -First 1).version
    $plik = "node-$wersja-x64.msi"
    Invoke-WebRequest "https://nodejs.org/dist/$wersja/$plik" -OutFile "$Pobrane\$plik" -UseBasicParsing
    $sumy = (Invoke-WebRequest "https://nodejs.org/dist/$wersja/SHASUMS256.txt" -UseBasicParsing).Content
    $suma = (Get-FileHash "$Pobrane\$plik" -Algorithm SHA256).Hash.ToLower()
    if ($sumy -notmatch "$suma\s+$([regex]::Escape($plik))") { throw 'Suma kontrolna Node.js sie nie zgadza.' }
    Uruchom 'msiexec.exe' @('/i', "`"$Pobrane\$plik`"", '/qn', '/norestart') @(0, 3010)
    Write-Host "Zainstalowano Node.js $wersja"
}

Krok "MySQL $MySqlWersja"
if (-not (Test-Path "$MySqlProgram\bin\mysqld.exe")) {
    Invoke-WebRequest 'https://aka.ms/vs/17/release/vc_redist.x64.exe' -OutFile "$Pobrane\vc_redist.x64.exe" -UseBasicParsing
    # 1638 = nowsza wersja jest juz zainstalowana, 3010 = zalecany restart
    Uruchom "$Pobrane\vc_redist.x64.exe" @('/install', '/quiet', '/norestart') @(0, 1638, 3010)

    $plik = "mysql-$MySqlWersja-winx64.msi"
    $adresy = "https://cdn.mysql.com/Downloads/MySQL-8.4/$plik",
              "https://cdn.mysql.com/archives/mysql-8.4/$plik"
    $pobrano = $false
    foreach ($adres in $adresy) {
        try {
            Invoke-WebRequest $adres -OutFile "$Pobrane\$plik" -UseBasicParsing
            if ((Get-FileHash "$Pobrane\$plik" -Algorithm MD5).Hash -eq $MySqlMd5) { $pobrano = $true; break }
            Write-Host "Zla suma kontrolna pliku z $adres"
        } catch {
            Write-Host "Nie udalo sie pobrac z $adres"
        }
    }
    if (-not $pobrano) { throw 'Nie udalo sie pobrac MySQL.' }
    Uruchom 'msiexec.exe' @('/i', "`"$Pobrane\$plik`"", '/qn', '/norestart') @(0, 3010)
    if (-not (Test-Path "$MySqlProgram\bin\mysqld.exe")) { throw "Nie ma pliku $MySqlProgram\bin\mysqld.exe po instalacji." }
}

if (Test-Path $PlikHasel) {
    $hasla = Get-Content $PlikHasel -Raw | ConvertFrom-StringData
} else {
    $hasla = @{ root = NoweHaslo; lokalhub = NoweHaslo }
    ZapiszTekst $PlikHasel "root=$($hasla.root)`r`nlokalhub=$($hasla.lokalhub)`r`n"
}

$myIni = "$MySqlDane\my.ini"
if (-not (Get-Service $MySqlUsluga -ErrorAction SilentlyContinue)) {
    New-Item -ItemType Directory -Force $MySqlDane | Out-Null
    # MySQL slucha tylko na tym serwerze, z internetu nie da sie z nim polaczyc
    ZapiszTekst $myIni @"
[mysqld]
basedir="$($MySqlProgram -replace '\\', '/')"
datadir="$($MySqlDane -replace '\\', '/')/Data"
port=3306
bind-address=127.0.0.1
mysqlx=0
character-set-server=utf8mb4
"@

    if (-not (Test-Path "$MySqlDane\Data\mysql.ibd")) {
        Uruchom "$MySqlProgram\bin\mysqld.exe" @("`"--defaults-file=$myIni`"", '--initialize-insecure', '--console')
    }
    Uruchom "$MySqlProgram\bin\mysqld.exe" @('--install', $MySqlUsluga, "`"--defaults-file=$myIni`"")
}
Set-Service $MySqlUsluga -StartupType Automatic
Start-Service $MySqlUsluga

Krok 'Baza i uzytkownik lokalhub'
$mysql = "$MySqlProgram\bin\mysql.exe"
foreach ($proba in 1..30) {
    & "$MySqlProgram\bin\mysqladmin.exe" --no-defaults -h 127.0.0.1 --silent ping
    if ($LASTEXITCODE -eq 0) { break }
    Start-Sleep -Seconds 2
}

$znacznik = "$Katalog\baza-gotowa.txt"
if (-not (Test-Path $znacznik)) {
    # Swiezo zainstalowany MySQL ma roota bez hasla, ustawiamy je od razu
    @"
CREATE DATABASE IF NOT EXISTS lokalhub CHARACTER SET utf8mb4;
CREATE USER IF NOT EXISTS 'lokalhub'@'localhost' IDENTIFIED BY '$($hasla.lokalhub)';
GRANT ALL PRIVILEGES ON lokalhub.* TO 'lokalhub'@'localhost';
ALTER USER 'root'@'localhost' IDENTIFIED BY '$($hasla.root)';
"@ | & $mysql --no-defaults -h 127.0.0.1 -u root
    if ($LASTEXITCODE -ne 0) { throw 'Nie udalo sie zalozyc bazy lokalhub.' }
    ZapiszTekst $znacznik 'Baza lokalhub zalozona przez instaluj-serwer.ps1.'
}

$env:MYSQL_PWD = $hasla.lokalhub
$wynik = & $mysql --no-defaults -h 127.0.0.1 -u lokalhub -N -e 'SELECT VERSION();' lokalhub
$env:MYSQL_PWD = $null
if (-not $wynik) { throw 'Nie udalo sie polaczyc z baza lokalhub.' }
Write-Host "Baza dziala, MySQL $wynik"

Krok 'Konfiguracja aplikacji'
if (-not (Test-Path $PlikKonfiguracji)) {
    $konfiguracja = @{
        Urls = 'http://127.0.0.1:5000'
        ConnectionStrings = @{
            Default = "server=127.0.0.1;port=3306;database=lokalhub;user=lokalhub;password=$($hasla.lokalhub)"
        }
    }
    ZapiszTekst $PlikKonfiguracji ($konfiguracja | ConvertTo-Json)
}

Write-Host "`nGotowe. Hasla do bazy sa w pliku $PlikHasel" -ForegroundColor Green
Write-Host 'Teraz uruchom wdroz.ps1.'
