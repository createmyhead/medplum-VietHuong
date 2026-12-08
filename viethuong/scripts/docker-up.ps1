# Bật toàn bộ HIS Việt Hương bằng Docker (một lệnh).
#   docker-up.cmd           hoặc   npm run docker:up
# Tùy chọn:
#   -NoBuild   bỏ qua build lại image (khởi động nhanh hơn khi code không đổi)
#   -Seed      chạy seed (cơ sở, AccessPolicy, tài khoản demo) sau khi bật

param([switch]$NoBuild, [switch]$Seed)

$ErrorActionPreference = 'Stop'
$Vh = Split-Path $PSScriptRoot -Parent
$Root = Split-Path $Vh -Parent
Set-Location $Vh

# Lenh native (docker, npm, git...): PowerShell 5.1 coi dong ghi ra stderr (vd. "Container ... Stopping") la loi
# khi $ErrorActionPreference='Stop' + co chuyen huong stderr. Goi qua ham nay: tam dat 'Continue', gop stderr,
# in ra man hinh, ket qua that xem $LASTEXITCODE.
#   Invoke-Native docker compose up -d          in output
#   Invoke-Native -Quiet docker compose down     bo output
function Invoke-Native {
  $quiet = $false
  $list = @($args)
  if ($list.Count -and $list[0] -eq '-Quiet') { $quiet = $true; $list = @($list | Select-Object -Skip 1) }
  $exe = $list[0]
  $rest = @($list | Select-Object -Skip 1)
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    & $exe @rest 2>&1 | ForEach-Object {
      if ($quiet) { return }
      if ($_ -is [System.Management.Automation.ErrorRecord]) { Write-Host $_.Exception.Message } else { Write-Host $_ }
    }
    $code = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prev
  }
  $global:LASTEXITCODE = $code
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  Write-Host 'Chua cai Docker Desktop hoac Docker chua chay.' -ForegroundColor Red
  exit 1
}

Write-Host '1/4 Dung stack kieu cu (Node chay tay + container cu) - KHONG xoa du lieu...' -ForegroundColor Green
foreach ($port in 3010, 3011, 3012, 4100, 4110, 8103) {
  Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique |
    ForEach-Object {
      $p = Get-Process -Id $_ -ErrorAction SilentlyContinue
      if ($p -and $p.ProcessName -eq 'node') {
        Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
        Write-Host "   da dung node pid $_ (port $port)" -ForegroundColor DarkGray
      }
    }
}
Invoke-Native -Quiet docker compose -f "$Vh\infra\docker-compose.core.yml" down

Write-Host '2/4 Kiem tra file .env cho Docker...' -ForegroundColor Green
$envFile = Join-Path $Vh '.env'
if (-not (Test-Path $envFile)) {
  $projectId = ''
  $hisEnv = Join-Path $Vh 'apps\his\.env'
  if (Test-Path $hisEnv) {
    $line = Get-Content $hisEnv | Where-Object { $_ -match '^\s*MEDPLUM_PROJECT_ID\s*=' } | Select-Object -First 1
    if ($line) { $projectId = ($line -split '=', 2)[1].Trim() }
  }
  @(
    '# Bien cho docker compose (khong commit)'
    "MEDPLUM_PROJECT_ID=$projectId"
    'MEDPLUM_BASE_URL=http://localhost:8103/'
    'VIETHUONG_CORE_URL=http://localhost:4100'
    'VIETHUONG_LEGACY_URL=http://localhost:4110'
    '# MEDPLUM_SERVER_IMAGE=medplum/medplum-server:5.2.17'
  ) | Set-Content -Path $envFile -Encoding ASCII
  Write-Host "   da tao .env (MEDPLUM_PROJECT_ID=$projectId)" -ForegroundColor DarkGray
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

Write-Host '3/4 docker compose up...' -ForegroundColor Green
if ($NoBuild) { Invoke-Native docker compose up -d } else { Invoke-Native docker compose up -d --build }
if ($LASTEXITCODE -ne 0) { Write-Host 'docker compose loi - xem thong bao o tren.' -ForegroundColor Red; exit 1 }

Write-Host '4/4 Cho Medplum API san sang (lan dau co the mat 1-3 phut do migrate DB)...' -ForegroundColor Green
$ok = $false
for ($i = 0; $i -lt 90; $i++) {
  try {
    $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 'http://localhost:8103/healthcheck'
    if ($r.StatusCode -eq 200) { $ok = $true; break }
  } catch { }
  Start-Sleep -Seconds 2
}
if (-not $ok) {
  Write-Host 'Medplum API chua len - xem log: npm run docker:logs' -ForegroundColor Yellow
}

if ($Seed) {
  Write-Host 'Seed co so + tai khoan demo...' -ForegroundColor Green
  Invoke-Native docker compose --profile tools run --rm seed
  if ($LASTEXITCODE -ne 0) { Write-Host 'Seed loi - xem thong bao o tren.' -ForegroundColor Yellow }
}

Invoke-Native docker compose ps
Write-Host ''
Write-Host 'San sang:' -ForegroundColor Yellow
Write-Host '  HIS          http://localhost:3010'
Write-Host '  Kiosk STT    http://localhost:3011'
Write-Host '  LCD goi so   http://localhost:3012'
Write-Host '  Medplum API  http://localhost:8103'
Write-Host '  Core         http://localhost:4100/health'
Write-Host '  Legacy       http://localhost:4110/health'
Write-Host ''
Write-Host 'Log: docker compose logs -f   |   Tat: .\docker-down.cmd' -ForegroundColor DarkGray
