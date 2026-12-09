# Khoi phuc file .bak CSDL WinSoft vao SQL Server DEV (container winsoft-<maCSKCB>) - thay cho sync qua VPN.
#
#   .\restore-winsoft.cmd -Site 75461                       chon file .bak moi nhat trong BACKUP_DIR
#   .\restore-winsoft.cmd -Site 75461 -File D:\vh-backup\PhuTuc_20261207.bak
#   .\restore-winsoft.cmd -Site 75461 -File ... -Database eMedical_PhuTuc -Yes
#   .\restore-winsoft.cmd -Site 75461 -NoSwitch              khong chuyen legacy-gateway sang ban sao dev
#
# File .bak phai nam trong BACKUP_DIR (viethuong\.env, vd. BACKUP_DIR=D:/vh-backup; mac dinh viethuong\.backups).
# Thu muc nay duoc gan vao container tai /var/opt/mssql/backup (xem docker-compose.yml).
# CHI ghi vao SQL Server dev trong Docker (ban sao), KHONG dung toi CSDL WinSoft that.
# Du lieu benh nhan THAT: chi dung tren may dev noi bo.

param(
  [Parameter(Mandatory = $true)][string]$Site,
  [string]$File,
  [string]$Database,
  [switch]$Yes,
  [switch]$NoSwitch
)

$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}
$Vh = Split-Path $PSScriptRoot -Parent
Set-Location $Vh
$envFile = Join-Path $Vh '.env'
$AllSites = [ordered]@{ '75440' = 'Tan Phu'; '75298' = 'Dinh Quan'; '75461' = 'Phu Tuc'; '75466' = 'Vinh Cuu' }
$HostPort = @{ '75440' = 14340; '75298' = 14398; '75461' = 14361; '75466' = 14366 }

function Fail($msg) { Write-Host "LOI: $msg" -ForegroundColor Red; exit 1 }

function Get-EnvMap($file) {
  $map = @{}
  if (-not (Test-Path $file)) { return $map }
  foreach ($line in (Get-Content $file -Encoding UTF8)) {
    $l = $line.Trim().TrimStart([char]0xFEFF)
    if (-not $l -or $l.StartsWith('#')) { continue }
    $i = $l.IndexOf('=')
    if ($i -lt 1) { continue }
    $map[$l.Substring(0, $i).Trim()] = $l.Substring($i + 1).Trim().Trim('"').Trim("'")
  }
  return $map
}
function Set-EnvValue($file, $key, $value) {
  $lines = @()
  if (Test-Path $file) { $lines = @(Get-Content $file) }
  $found = $false
  $lines = @($lines | ForEach-Object { if ($_ -match "^\s*$key\s*=") { $found = $true; "$key=$value" } else { $_ } })
  if (-not $found) { $lines += "$key=$value" }
  Set-Content -Path $file -Value $lines -Encoding ASCII
}
function New-SaPassword {
  $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
  $bytes = New-Object byte[] 24
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  return "Vh_$(-join ($bytes | ForEach-Object { $chars[$_ % $chars.Length] }))9a"
}

if (-not $AllSites.Contains($Site)) { Fail "Ma co so khong hop le: $Site (75440 | 75298 | 75461 | 75466)" }
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { Fail 'Chua cai Docker Desktop.' }
docker info *> $null
if ($LASTEXITCODE -ne 0) { Fail 'Docker Desktop chua chay.' }

$map = Get-EnvMap $envFile
$bk = $map['BACKUP_DIR']
if (-not $bk) { $bk = Join-Path $Vh '.backups' }
$bkFull = [System.IO.Path]::GetFullPath($bk)
New-Item -ItemType Directory -Force -Path $bkFull | Out-Null

# ---------------------------------------------------------------- chon file .bak
if ($File) {
  $f = Get-Item -LiteralPath $File -ErrorAction SilentlyContinue
  if (-not $f) { Fail "Khong thay file: $File" }
} else {
  $cands = @(Get-ChildItem -LiteralPath $bkFull -Filter '*.bak' -Recurse -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending)
  if (-not $cands.Count) { Fail "Khong co file .bak trong $bkFull - chep file sao luu WinSoft vao day hoac dung -File." }
  $f = $cands[0]
}
$full = $f.FullName
if (-not $full.StartsWith($bkFull.TrimEnd('\') + '\', [System.StringComparison]::OrdinalIgnoreCase)) {
  Fail "File phai nam trong thu muc sao luu $bkFull (container chi thay thu muc nay). Chep / chuyen file vao do roi chay lai."
}
$rel = $full.Substring($bkFull.TrimEnd('\').Length + 1) -replace '\\', '/'
$inCt = "/var/opt/mssql/backup/$rel"
Write-Host "File: $full ($([math]::Round($f.Length / 1GB, 2)) GB)" -ForegroundColor Cyan

# ---------------------------------------------------------------- bat SQL Server dev
if (-not $map['WINSOFT_DEV_SA_PASSWORD']) {
  Set-EnvValue $envFile 'WINSOFT_DEV_SA_PASSWORD' (New-SaPassword)
  Write-Host 'Da tao mat khau sa cho SQL Server dev (luu trong viethuong\.env, khong commit).' -ForegroundColor DarkGray
}
$svc = "winsoft-$Site"
Write-Host "Bat SQL Server dev ($svc, cong may $($HostPort[$Site]))..." -ForegroundColor Green
& docker compose --profile $svc up -d $svc
if ($LASTEXITCODE -ne 0) { Fail "khong bat duoc $svc" }
$cid = (& docker compose --profile $svc ps -q $svc | Select-Object -First 1)
$healthy = $false
for ($i = 0; $i -lt 60; $i++) {
  if ((& docker inspect -f '{{.State.Health.Status}}' $cid 2>$null) -eq 'healthy') { $healthy = $true; break }
  Start-Sleep -Seconds 5
}
if (-not $healthy) { Fail "$svc chua san sang sau 5 phut. Xem: docker compose --profile $svc logs $svc" }

# sqlcmd trong container; mat khau lay tu bien moi truong cua container (khong dua len dong lenh)
function Invoke-Sql([string]$q) {
  $q2 = $q -replace "'", "'\''"
  & docker exec $cid sh -c "/opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P `"`$MSSQL_SA_PASSWORD`" -C -b -W -s '|' -h -1 -Q '$q2'"
}

$exists = (& docker exec $cid sh -c "test -f '$inCt' && echo ok")
if ($exists -ne 'ok') { Fail "Container khong thay $inCt - kiem tra BACKUP_DIR roi chay lai .\docker-up.cmd (de gan thu muc vao container)." }

$path = $inCt -replace "'", "''"
$hdr = @(Invoke-Sql "SET NOCOUNT ON; RESTORE HEADERONLY FROM DISK = N'$path'")
if ($LASTEXITCODE -ne 0) { Fail "Khong doc duoc file .bak:`n$($hdr -join "`n")" }
$srcDb = (($hdr | Where-Object { $_ -match '\|' } | Select-Object -First 1) -split '\|')[9]
if (-not $Database) { $Database = $srcDb }
if (-not $Database) { Fail 'Khong xac dinh duoc ten CSDL - dung -Database <ten>.' }
if ($Database -notmatch '^[A-Za-z0-9_]+$') { Fail "Ten CSDL khong hop le: $Database" }

$files = @(Invoke-Sql "SET NOCOUNT ON; RESTORE FILELISTONLY FROM DISK = N'$path'" | Where-Object { $_ -match '\|' })
if (-not $files.Count) { Fail 'Khong doc duoc danh sach file trong .bak.' }
$moves = @()
$n = 0
foreach ($line in $files) {
  $c = $line -split '\|'
  $logical = $c[0].Trim()
  $type = $c[2].Trim()
  $ext = $(if ($type -eq 'L') { 'ldf' } elseif ($n -eq 0) { 'mdf' } else { 'ndf' })
  if ($type -ne 'L') { $n++ }
  $moves += "MOVE N'$($logical -replace "'", "''")' TO N'/var/opt/mssql/data/${Database}_$($logical -replace '[^A-Za-z0-9_]', '_').$ext'"
}

Write-Host "CSDL trong file: $srcDb  ->  khoi phuc thanh [$Database] tren $svc (ghi de neu da co)." -ForegroundColor Yellow
Write-Host 'Du lieu benh nhan THAT - chi dung tren may dev noi bo.' -ForegroundColor Yellow
if (-not $Yes) {
  $a = Read-Host 'Tiep tuc? (y/N)'
  if ($a -notmatch '^[yY]') { Fail 'Da huy.' }
}
$sqlRestore = "RESTORE DATABASE [$Database] FROM DISK = N'$path' WITH $($moves -join ', '), REPLACE, RECOVERY, STATS = 10"
Write-Host 'Dang khoi phuc...' -ForegroundColor Green
Invoke-Sql $sqlRestore | ForEach-Object { Write-Host $_ }
if ($LASTEXITCODE -ne 0) { Fail 'RESTORE that bai - xem thong bao o tren.' }
Write-Host "Da khoi phuc [$Database] vao $svc. SSMS: localhost,$($HostPort[$Site])  user sa  (mat khau: WINSOFT_DEV_SA_PASSWORD trong viethuong\.env)" -ForegroundColor Green

# ---------------------------------------------------------------- ghi co so co ban sao dev
$map = Get-EnvMap $envFile
$cur = @(([string]$map['WINSOFT_DEV_SITES']) -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$all = @($cur + $Site | Select-Object -Unique | Sort-Object)
Set-EnvValue $envFile 'WINSOFT_DEV_SITES' ($all -join ',')
$profiles = @(([string]$map['COMPOSE_PROFILES']) -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$profiles = @($profiles + ($all | ForEach-Object { "winsoft-$_" }) | Select-Object -Unique)
Set-EnvValue $envFile 'COMPOSE_PROFILES' ($profiles -join ',')
if (-not $NoSwitch) {
  Set-EnvValue $envFile 'LEGACY_USE_DEV_COPY' '1'
  Write-Host 'Khoi dong lai legacy-gateway doc ban sao dev...' -ForegroundColor Green
  & docker compose up -d --no-deps --force-recreate legacy-gateway
  if ($LASTEXITCODE -ne 0) { Write-Host '   (khong recreate duoc legacy-gateway - chay .\docker-up.cmd)' -ForegroundColor Yellow }
}
