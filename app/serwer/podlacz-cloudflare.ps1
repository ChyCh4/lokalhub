#Requires -RunAsAdministrator
# Instaluje cloudflared i laczy serwer z tunelem utworzonym w panelu Cloudflare.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$Program = 'C:\LokalHub\cloudflared\cloudflared.exe'

if (Get-Service 'cloudflared' -ErrorAction SilentlyContinue) {
    throw "Tunel jest juz zainstalowany. Zeby podlaczyc inny, najpierw uruchom: & '$Program' service uninstall"
}

if (-not (Test-Path $Program)) {
    New-Item -ItemType Directory -Force (Split-Path $Program) | Out-Null
    Invoke-WebRequest 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile $Program -UseBasicParsing
}

$wklejone = Read-Host 'Wklej polecenie instalacji (albo sam token) z panelu Cloudflare'
# Token jest ostatnim slowem polecenia "cloudflared.exe service install <token>"
$token = ($wklejone.Trim() -split '\s+')[-1]
if ($token -notmatch '^eyJ[A-Za-z0-9+/=_-]+$') { throw 'To nie wyglada na token tunelu (powinien zaczynac sie od eyJ).' }

& $Program service install $token
if ($LASTEXITCODE -ne 0) { throw "Instalacja tunelu nie powiodla sie (kod $LASTEXITCODE)." }

Start-Sleep -Seconds 5
if ((Get-Service 'cloudflared').Status -ne 'Running') { Start-Service 'cloudflared' }
Write-Host "`nGotowe. W panelu Cloudflare tunel powinien miec status Healthy." -ForegroundColor Green
