# =====================================================================
#  HIS Viet Huong - CAI DAT + CHAY TOAN BO BANG 1 LENH (may moi / ban clone moi)
#
#  Chay:   setup.cmd                 (tu thu muc viethuong)
#  Tuy chon:
#     -Demo      seed them du lieu demo (kho thuoc, du lieu gia, bot quan tri nhan vien)
#     -Reseed    chay lai seed du da seed truoc do
#     -NoBuild   khong build lai image (khi code khong doi)
#     -ConfigWinsoft  nhap lai ket noi SQL WinSoft (mac dinh chi hoi khi chua co co so nao)
#
#  Yeu cau: Git + Docker Desktop. KHONG can cai Node (moi thu chay trong container).
#  Cac buoc:
#     1. Kiem tra / khoi dong Docker Desktop
#     2. Tao file cau hinh .env neu chua co
#     3. Bat DB (Postgres Medplum + Redis + Postgres core)
#     4. Bat Medplum API (tu migrate DB) + core (tu migrate DB core) + legacy-gateway
#     5. Lay project ID -> seed co so, AccessPolicy, tai khoan demo (lan dau)
#     6. Build + bat giao dien HIS / Kiosk / LCD voi project ID
# =====================================================================
param([switch]$Demo, [switch]$Reseed, [switch]$NoBuild, [switch]$ConfigWinsoft)

# 'Continue': docker ghi thong bao ra stderr; kiem tra loi bang $LASTEXITCODE
$ErrorActionPreference = 'Continue'
$Vh = Split-Path $PSScriptRoot -Parent
$Root = Split-Path $Vh -Parent
Set-Location $Vh

function Step($n, $msg) { Write-Host ''; Write-Host "[$n/6] $msg" -ForegroundColor Cyan }
function Fail($msg) { Write-Host ''; Write-Host "LOI: $msg" -ForegroundColor Red; exit 1 }
function Wait-Http($url, $seconds, $label) {
  $deadline = (Get-Date).AddSeconds($seconds)
  while ((Get-Date) -lt $deadline) {
    try {
      $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 $url
      if ($r.StatusCode -eq 200) { Write-Host "   $label san sang" -ForegroundColor DarkGreen; return $true }
    } catch { }
    Start-Sleep -Seconds 3
    Write-Host '.' -NoNewline
  }
  Write-Host ''
  return $false
}
function Set-EnvValue($file, $key, $value) {
  $lines = @()
  if (Test-Path $file) { $lines = @(Get-Content $file) }
  $found = $false
  $lines = $lines | ForEach-Object {
    if ($_ -match "^\s*$key\s*=") { $found = $true; "$key=$value" } else { $_ }
  }
  if (-not $found) { $lines += "$key=$value" }
  Set-Content -Path $file -Value $lines -Encoding ASCII
}

# ---------------------------------------------------------------------
Step 1 'Kiem tra Docker...'
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  Fail 'Chua cai Docker Desktop. Tai tai https://www.docker.com/products/docker-desktop/ roi chay lai .\setup.cmd'
}
docker info *> $null
if ($LASTEXITCODE -ne 0) {
  $dd = Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe'
  if (Test-Path $dd) {
    Write-Host '   Docker chua chay - dang mo Docker Desktop (toi da 3 phut)...' -ForegroundColor Yellow
    Start-Process $dd | Out-Null
    $ok = $false
    for ($i = 0; $i -lt 90; $i++) {
      Start-Sleep -Seconds 2
      docker info *> $null
      if ($LASTEXITCODE -eq 0) { $ok = $true; break }
    }
    if (-not $ok) { Fail 'Docker Desktop chua san sang. Mo Docker Desktop, cho bieu tuong chuyen xanh roi chay lai.' }
  } else {
    Fail 'Docker chua chay. Mo Docker Desktop roi chay lai .\setup.cmd'
  }
}
$cv = (docker compose version --short) 2>$null
Write-Host "   Docker OK - Compose $cv" -ForegroundColor DarkGreen

# ---------------------------------------------------------------------
Step 2 'Tao file cau hinh...'
$envFile = Join-Path $Vh '.env'
if (-not (Test-Path $envFile)) {
  @(
    '# Bien cho docker compose - tu tao boi setup.cmd (KHONG commit)'
    'MEDPLUM_PROJECT_ID='
    'MEDPLUM_BASE_URL=http://localhost:8103/'
    'VIETHUONG_CORE_URL=http://localhost:4100'
    'VIETHUONG_LEGACY_URL=http://localhost:4110'
    '# MEDPLUM_SERVER_IMAGE=medplum/medplum-server:5.2.17'
  ) | Set-Content -Path $envFile -Encoding ASCII
  Write-Host '   da tao viethuong\.env' -ForegroundColor DarkGray
}
# May dev: bat dich vu sync DB tu giao dien (profile "dev" = winsoft-sync-agent).
# Muon tat: tao file .bootstrap\no-dev-profile roi bo "dev" khoi COMPOSE_PROFILES trong .env
if (-not (Test-Path (Join-Path $Vh '.bootstrap\no-dev-profile'))) {
  $envLines = @(Get-Content $envFile)
  $cpLine = $envLines | Where-Object { $_ -match '^\s*COMPOSE_PROFILES\s*=' } | Select-Object -First 1
  if (-not $cpLine) {
    Add-Content -Path $envFile -Value 'COMPOSE_PROFILES=dev' -Encoding ASCII
  } elseif ((($cpLine -split '=', 2)[1] -split ',' | ForEach-Object { $_.Trim() }) -notcontains 'dev') {
    $envLines = $envLines | ForEach-Object { if ($_ -eq $cpLine) { $_.TrimEnd() + ',dev' } else { $_ } }
    Set-Content -Path $envFile -Value $envLines -Encoding ASCII
  }
}
$legacyEnv = Join-Path $Vh 'services\legacy-gateway\.env'
if (-not (Test-Path $legacyEnv)) {
  Copy-Item (Join-Path $Vh 'services\legacy-gateway\.env.example') $legacyEnv
  Write-Host '   da tao services\legacy-gateway\.env tu .env.example' -ForegroundColor DarkGray
  Write-Host '   (muon doc du lieu WinSoft: dien LEGACY_DQ_* vao file nay roi chay lai)' -ForegroundColor DarkGray
}
New-Item -ItemType Directory -Force -Path (Join-Path $Root 'packages\server\binary') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $Vh '.bootstrap') | Out-Null

# Dung stack kieu cu neu dang chay (tranh trung cong) - khong xoa du lieu
foreach ($port in 3010, 3011, 3012, 4100, 4110, 8103) {
  Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique |
    ForEach-Object {
      $p = Get-Process -Id $_ -ErrorAction SilentlyContinue
      if ($p -and $p.ProcessName -eq 'node') { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }
    }
}
if (Test-Path "$Vh\infra\docker-compose.core.yml") {
  docker compose -f "$Vh\infra\docker-compose.core.yml" down *> $null
}

# ---------------------------------------------------------------------
Step 3 'Bat database (Postgres Medplum :5432, Redis :6379, Postgres core :5433)...'
docker compose up -d postgres redis viethuong-core-db
if ($LASTEXITCODE -ne 0) { Fail 'Khong bat duoc database. Kiem tra cong 5432/5433/6379 co dang bi chiem khong.' }

# ---------------------------------------------------------------------
Step 4 'Bat Medplum API + core + legacy-gateway (lan dau: tai image + migrate DB, 3-10 phut)...'
if ($NoBuild) {
  docker compose up -d medplum-server core legacy-gateway
} else {
  docker compose up -d --build medplum-server core legacy-gateway
}
if ($LASTEXITCODE -ne 0) { Fail 'docker compose loi khi bat backend. Xem: docker compose logs medplum-server core' }
Write-Host '   cho Medplum API migrate + khoi dong' -NoNewline
if (-not (Wait-Http 'http://localhost:8103/healthcheck' 600 'Medplum API')) {
  Fail 'Medplum API chua len sau 10 phut. Xem log: docker compose logs medplum-server'
}
Write-Host '   cho core (migrate DB core)' -NoNewline
if (-not (Wait-Http 'http://localhost:4100/health' 180 'core')) {
  Fail 'core chua len. Xem log: docker compose logs core'
}

# ---------------------------------------------------------------------
Step 5 'Lay project ID + seed du lieu nen...'
$seedRun = @('compose', '--profile', 'tools', 'run', '--rm', '-T', 'seed')
if (-not $NoBuild) { & docker compose --profile tools build seed *> $null }

# Ket noi SQL WinSoft tung co so - luu vao services\legacy-gateway\.env (chi hoi lan dau)
if ($ConfigWinsoft) {
  & "$PSScriptRoot\config-winsoft.ps1"
} else {
  & "$PSScriptRoot\config-winsoft.ps1" -OnlyIfEmpty
}
$out = & docker @seedRun node scripts/print-project-id.mjs 2>&1
$line = $out | Where-Object { $_ -match '^PROJECT_ID=' } | Select-Object -Last 1
if (-not $line) { $out | ForEach-Object { Write-Host "   $_" }; Fail 'Khong lay duoc project ID (dang nhap admin@example.com that bai?)' }
$projectId = ($line -split '=', 2)[1].Trim()
Write-Host "   Project ID: $projectId" -ForegroundColor DarkGreen
Set-EnvValue $envFile 'MEDPLUM_PROJECT_ID' $projectId

$marker = Join-Path $Vh ".bootstrap\seeded-$projectId"
if ($Reseed -or -not (Test-Path $marker)) {
  Write-Host '   seed co so + AccessPolicy...' -ForegroundColor DarkGray
  & docker @seedRun node scripts/seed-orgs.mjs
  if ($LASTEXITCODE -ne 0) { Fail 'seed-orgs loi' }
  Write-Host '   seed tai khoan demo...' -ForegroundColor DarkGray
  & docker @seedRun node scripts/seed-demo-users.mjs
  if ($LASTEXITCODE -ne 0) { Write-Host '   (seed-demo-users bao loi - co the tai khoan da ton tai, bo qua)' -ForegroundColor Yellow }
  if ($Demo) {
    foreach ($s in 'seed-staff-admin-bot.mjs', 'seed-connect.mjs', 'seed-pharmacy.mjs', 'seed-fake-data.mjs') {
      Write-Host "   demo: $s" -ForegroundColor DarkGray
      & docker @seedRun node "scripts/$s"
      if ($LASTEXITCODE -ne 0) { Write-Host "   ($s loi - bo qua)" -ForegroundColor Yellow }
    }
  }
  Set-Content -Path $marker -Value (Get-Date -Format s)
} else {
  Write-Host '   da seed truoc do - bo qua (dung -Reseed de chay lai)' -ForegroundColor DarkGray
}

# ---------------------------------------------------------------------
Step 6 'Build + bat giao dien HIS / Kiosk / LCD...'
# Luon build lai web vi project ID duoc dong vao luc build
docker compose up -d --build web
if ($LASTEXITCODE -ne 0) { Fail 'Build giao dien loi. Xem thong bao o tren.' }
Wait-Http 'http://localhost:3010' 60 'HIS' | Out-Null

docker compose ps
Write-Host ''
Write-Host '================= DA CHAY XONG =================' -ForegroundColor Green
Write-Host '  HIS          http://localhost:3010'
Write-Host '  Kiosk STT    http://localhost:3011'
Write-Host '  LCD goi so   http://localhost:3012'
Write-Host '  Medplum API  http://localhost:8103   (admin@example.com / medplum_admin)'
Write-Host '  Core         http://localhost:4100/health'
Write-Host '  Legacy       http://localhost:4110/health'
Write-Host ''
Write-Host '  Ket noi WinSoft: .\cau-hinh-winsoft.cmd (luu tren server, khong phai nhap lai)'
Write-Host '  Tai khoan demo: xem bang in ra o buoc seed (mat khau mac dinh trong scripts/seed-demo-users.mjs)'
Write-Host '  Lan sau chi can: .\docker-up.cmd -NoBuild   |   Tat: .\docker-down.cmd   |   Log: docker compose logs -f'
Write-Host '================================================' -ForegroundColor Green
