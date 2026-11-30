# Sync CSDL WinSoft tung co so -> SQL Server dev (container winsoft-<maCSKCB>) de dev co du lieu that.
#
#   .\sync-winsoft.cmd                      hoi co so, sync roi chuyen gateway sang ban sao dev
#   .\sync-winsoft.cmd -Site 75461          sync 1 co so (nhieu co so: -Site 75461,75440)
#   .\sync-winsoft.cmd -Site 75461 -Tables "^Patient|^Tiep"   chi sync bang khop regex
#   .\sync-winsoft.cmd -Site 75461 -WithImages                kem CSDL anh winsoft_Img (rat nang)
#   .\sync-winsoft.cmd -Site 75461 -SkipExisting              chay tiep lan sync bi ngat (bo qua bang da co du lieu)
#   .\sync-winsoft.cmd -Mode live           gateway doc lai CSDL WinSoft that (khong sync)
#   .\sync-winsoft.cmd -Mode dev            gateway doc ban sao dev (khong sync)
#
# Nguon: ket noi da luu bang .\cau-hinh-winsoft.cmd (services\legacy-gateway\.env), qua VPN,
#        nen dung user SQL CHI DOC (db_datareader + VIEW DEFINITION). Script chi SELECT tren nguon.
# Dich : SQL Server 2022 Developer trong Docker, cong may 1434x (xem docker-compose.yml), user sa.
#        Mat khau sa tu sinh 1 lan, luu trong viethuong\.env (WINSOFT_DEV_SA_PASSWORD) - khong commit.
# Du lieu KHONG an danh: day la du lieu benh nhan that -> chi dung tren may dev noi bo.

param(
  [string[]]$Site,
  [ValidateSet('', 'dev', 'live')][string]$Mode = '',
  [string]$Db,
  [string]$Tables,
  [switch]$WithImages,
  [switch]$SkipExisting,
  [switch]$SkipModules,
  [switch]$NoBuild,
  [switch]$NoSwitch
)

$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}
$Vh = Split-Path $PSScriptRoot -Parent
Set-Location $Vh
$envFile = Join-Path $Vh '.env'
$legacyEnv = Join-Path $Vh 'services\legacy-gateway\.env'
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
    $v = $l.Substring($i + 1).Trim()
    if ($v.Length -ge 2 -and (($v.StartsWith("'") -and $v.EndsWith("'")) -or ($v.StartsWith('"') -and $v.EndsWith('"')))) {
      $v = $v.Substring(1, $v.Length - 2)
    }
    $map[$l.Substring(0, $i).Trim()] = $v
  }
  return $map
}

function Set-EnvValue($file, $key, $value) {
  $lines = @()
  if (Test-Path $file) { $lines = @(Get-Content $file) }
  $found = $false
  $lines = @($lines | ForEach-Object {
      if ($_ -match "^\s*$key\s*=") { $found = $true; "$key=$value" } else { $_ }
    })
  if (-not $found) { $lines += "$key=$value" }
  Set-Content -Path $file -Value $lines -Encoding ASCII
}

function New-SaPassword {
  # SQL Server can >= 8 ky tu, co hoa + thuong + so + ky hieu. Tranh ky tu de vo trong .env / shell.
  $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
  $bytes = New-Object byte[] 24
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  $s = -join ($bytes | ForEach-Object { $chars[$_ % $chars.Length] })
  return "Vh_${s}9a"
}

function Update-DevSites([string[]]$add) {
  $map = Get-EnvMap $envFile
  $cur = @(([string]$map['WINSOFT_DEV_SITES']) -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
  $all = @($cur + $add | Select-Object -Unique | Sort-Object)
  Set-EnvValue $envFile 'WINSOFT_DEV_SITES' ($all -join ',')
  # COMPOSE_PROFILES: docker compose up (docker-up.cmd, setup.cmd) tu bat container SQL dev cua cac co so nay
  $profiles = @(([string]$map['COMPOSE_PROFILES']) -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
  $profiles = @($profiles + ($all | ForEach-Object { "winsoft-$_" }) | Select-Object -Unique)
  Set-EnvValue $envFile 'COMPOSE_PROFILES' ($profiles -join ',')
  return $all
}

function Switch-Gateway($m) {
  Set-EnvValue $envFile 'LEGACY_USE_DEV_COPY' ($(if ($m -eq 'dev') { '1' } else { '0' }))
  Write-Host "Khoi dong lai legacy-gateway (che do: $m)..." -ForegroundColor Green
  & docker compose up -d --no-deps --force-recreate legacy-gateway
  if ($LASTEXITCODE -ne 0) { Write-Host '   (khong recreate duoc legacy-gateway - chay .\docker-up.cmd)' -ForegroundColor Yellow }
  $map = Get-EnvMap $envFile
  if ($m -eq 'dev') {
    Write-Host "   Gateway doc BAN SAO DEV cho co so: $($map['WINSOFT_DEV_SITES']). Co so khac van doc WinSoft that." -ForegroundColor DarkGreen
  } else {
    Write-Host '   Gateway doc CSDL WinSoft THAT (qua ket noi da cau hinh).' -ForegroundColor DarkGreen
  }
}

# ---------------------------------------------------------------- kiem tra
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { Fail 'Chua cai Docker Desktop.' }
docker info *> $null
if ($LASTEXITCODE -ne 0) { Fail 'Docker Desktop chua chay.' }
if (-not (Test-Path $envFile)) { Fail 'Chua co viethuong\.env - chay .\setup.cmd truoc.' }

if ($Mode -and -not $Site) {
  Switch-Gateway $Mode
  exit 0
}

# ---------------------------------------------------------------- chon co so
$legacy = Get-EnvMap $legacyEnv
function Test-Configured($code) {
  $prefixes = @("LEGACY_${code}_")
  if ($code -eq '75298') { $prefixes += 'LEGACY_DQ_' }
  foreach ($p in $prefixes) { if ($legacy["${p}HOST"] -and $legacy["${p}PASSWORD"]) { return $true } }
  return $false
}

if (-not $Site) {
  Write-Host 'Chon co so can sync (go so, nhieu co so cach nhau dau phay):' -ForegroundColor Cyan
  $i = 0; $keys = @($AllSites.Keys)
  foreach ($k in $keys) {
    $i++
    $st = $(if (Test-Configured $k) { 'da cau hinh' } else { 'CHUA cau hinh ket noi' })
    Write-Host "  $i) $k  $($AllSites[$k])  ($st)"
  }
  $ans = Read-Host 'Lua chon'
  $Site = @($ans -split '[,; ]+' | Where-Object { $_ } | ForEach-Object {
      if ($_ -match '^\d$' -and [int]$_ -ge 1 -and [int]$_ -le $keys.Count) { $keys[[int]$_ - 1] } else { $_ }
    })
}
$Site = @($Site | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
foreach ($s in $Site) {
  if (-not $AllSites.Contains($s)) { Fail "Ma co so khong hop le: $s (75440 | 75298 | 75461 | 75466)" }
  if (-not (Test-Configured $s)) { Fail "Co so $s chua co ket noi WinSoft. Chay .\cau-hinh-winsoft.cmd truoc." }
}

# ---------------------------------------------------------------- mat khau sa (sinh 1 lan)
$map = Get-EnvMap $envFile
if (-not $map['WINSOFT_DEV_SA_PASSWORD']) {
  Set-EnvValue $envFile 'WINSOFT_DEV_SA_PASSWORD' (New-SaPassword)
  Write-Host 'Da tao mat khau sa cho SQL Server dev (luu trong viethuong\.env, khong commit).' -ForegroundColor DarkGray
}

Write-Host ''
Write-Host 'LUU Y: du lieu benh nhan THAT, khong an danh. Chi dung tren may dev noi bo, khong chia se ra ngoai.' -ForegroundColor Yellow
Write-Host 'Nguon chi doc (SELECT). Lan dau co the mat nhieu gio tuy dung luong va toc do VPN.' -ForegroundColor Yellow
Write-Host ''

if (-not $NoBuild) {
  Write-Host 'Build image cong cu (seed)...' -ForegroundColor Green
  & docker compose --profile tools build seed
  if ($LASTEXITCODE -ne 0) { Fail 'Build image seed loi.' }
}

$okSites = @()
foreach ($s in $Site) {
  $svc = "winsoft-$s"
  Write-Host ''
  Write-Host "=== [$s] $($AllSites[$s]) ===" -ForegroundColor Cyan
  Write-Host "Bat SQL Server dev ($svc, cong may $($HostPort[$s]))..." -ForegroundColor Green
  & docker compose --profile $svc up -d $svc
  if ($LASTEXITCODE -ne 0) { Write-Host "   khong bat duoc $svc" -ForegroundColor Red; continue }

  $cid = (& docker compose --profile $svc ps -q $svc | Select-Object -First 1)
  $healthy = $false
  for ($i = 0; $i -lt 60; $i++) {
    $h = (& docker inspect -f '{{.State.Health.Status}}' $cid 2>$null)
    if ($h -eq 'healthy') { $healthy = $true; break }
    Start-Sleep -Seconds 5
  }
  if (-not $healthy) {
    Write-Host "   $svc chua san sang sau 5 phut. Xem: docker compose --profile $svc logs $svc" -ForegroundColor Red
    Write-Host "   (Neu mat khau sa da doi sau khi tao volume: docker volume rm medplum-viethuong_winsoft_$s roi chay lai.)" -ForegroundColor Yellow
    continue
  }

  $argsList = @('compose', '--profile', 'tools', 'run', '--rm', '-T', '--no-deps', 'seed', 'node', 'scripts/winsoft-sync.mjs', '--site', $s)
  if ($Db) { $argsList += @('--db', $Db) }
  if ($Tables) { $argsList += @('--tables', $Tables) }
  if ($WithImages) { $argsList += '--with-images' }
  if ($SkipExisting) { $argsList += '--skip-existing' }
  if ($SkipModules) { $argsList += '--skip-modules' }

  $logDir = Join-Path $Vh '.bootstrap'
  New-Item -ItemType Directory -Force -Path $logDir | Out-Null
  $log = Join-Path $logDir "sync-winsoft-$s-$(Get-Date -Format yyyyMMdd-HHmmss).log"
  Write-Host "Dang sync... (log: $log)" -ForegroundColor Green
  $done = $false
  & docker @argsList 2>&1 | ForEach-Object {
    $line = "$_"
    Add-Content -Path $log -Value $line -Encoding UTF8
    if ($line -match 'SYNC_DONE') { $done = $true }
    Write-Host $line
  }
  if ($done) { $okSites += $s } else { Write-Host "   [$s] sync KHONG thanh cong - xem log." -ForegroundColor Red }
}

if (-not $okSites.Count) { Fail 'Khong co co so nao sync thanh cong.' }

$all = Update-DevSites $okSites
Write-Host ''
Write-Host "Da sync: $($okSites -join ', '). Co so co ban sao dev: $($all -join ', ')" -ForegroundColor Green
foreach ($s in $okSites) {
  Write-Host "   SSMS: localhost,$($HostPort[$s])  user sa  (mat khau: WINSOFT_DEV_SA_PASSWORD trong viethuong\.env)" -ForegroundColor DarkGray
}

if (-not $NoSwitch) {
  $target = $(if ($Mode) { $Mode } else { 'dev' })
  Switch-Gateway $target
}
Write-Host ''
Write-Host 'Chuyen lai ve WinSoft that: .\sync-winsoft.cmd -Mode live' -ForegroundColor Cyan
