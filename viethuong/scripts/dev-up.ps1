# Bật toàn bộ stack Việt Hương HIS (Docker + Medplum API + core + HIS).
# Chạy từ VS Code Terminal:
#   npm run dev:all
# hoặc:
#   powershell -ExecutionPolicy Bypass -File scripts/dev-up.ps1

$ErrorActionPreference = 'Stop'
$Vh = Split-Path $PSScriptRoot -Parent
$Root = Split-Path $Vh -Parent
$Server = Join-Path $Root 'packages\server'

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

# BACKUP_DIR (viethuong\.env): thư mục sao lưu / .bak trên ổ khác, vd. D:/vh-backup. Không khai báo → viethuong\.backups
$EnvFile = Join-Path $Vh '.env'
$BackupDir = ''
if (Test-Path $EnvFile) {
  $line = Get-Content $EnvFile | Where-Object { $_ -match '^\s*BACKUP_DIR\s*=' } | Select-Object -First 1
  if ($line) { $BackupDir = ($line -split '=', 2)[1].Trim().Trim('"').Trim("'") }
}
if ($BackupDir) {
  New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
  Write-Host "   Thu muc sao luu: $BackupDir" -ForegroundColor DarkGray
}

function Start-DevWindow([string]$Title, [string]$WorkDir, [string]$Command) {
  Start-Process powershell -ArgumentList @(
    '-NoExit',
    '-NoProfile',
    '-Command',
    "Set-Location '$WorkDir'; `$Host.UI.RawUI.WindowTitle = '$Title'; Write-Host '=== $Title ===' -ForegroundColor Cyan; $Command"
  ) | Out-Null
}

Write-Host '1/4 Docker Medplum (Postgres :5432 + Redis :6379)...' -ForegroundColor Green
Push-Location $Root
try {
  Invoke-Native docker compose up -d
  if ($LASTEXITCODE -ne 0) { Write-Host 'Docker Medplum loi - xem thong bao o tren (Docker Desktop da chay chua?).' -ForegroundColor Red; exit 1 }
} finally {
  Pop-Location
}

Write-Host '2/4 Docker viethuong-core DB (:5433)...' -ForegroundColor Green
Push-Location $Vh
try {
  if (Test-Path $EnvFile) {
    Invoke-Native docker compose --env-file $EnvFile -f infra/docker-compose.core.yml up -d
  } else {
    Invoke-Native docker compose -f infra/docker-compose.core.yml up -d
  }
  if ($LASTEXITCODE -ne 0) { Write-Host 'Docker core DB loi - xem thong bao o tren (cong 5433 bi chiem? chay: docker ps).' -ForegroundColor Red; exit 1 }
  Write-Host '   migrate core...' -ForegroundColor DarkGray
  Invoke-Native npm run db:migrate:core
  if ($LASTEXITCODE -ne 0) { Write-Host 'migrate core loi - xem thong bao o tren (da cai Node.js va chay npm install chua?).' -ForegroundColor Red; exit 1 }
} finally {
  Pop-Location
}

Write-Host '3/4 Medplum API (:8103)...' -ForegroundColor Green
Start-DevWindow 'Medplum API :8103' $Server 'npm run dev'

Start-Sleep -Seconds 2

Write-Host '4/5 viethuong-core (:4100) + legacy-gateway (:4110) + HIS (:3010)...' -ForegroundColor Green
$coreCmd = 'npm run dev:core'
if ($BackupDir) { $coreCmd = "`$env:CORE_BACKUP_DIR = '$BackupDir'; npm run dev:core" }
Start-DevWindow 'viethuong-core :4100' $Vh $coreCmd
Start-Sleep -Seconds 1
Start-DevWindow 'legacy-gateway :4110' $Vh 'npm run dev:legacy'
Start-Sleep -Seconds 1
Start-DevWindow 'HIS :3010' $Vh 'npm run dev:his'

Write-Host ''
Write-Host 'Da mo cua so PowerShell. Khi API san sang:' -ForegroundColor Yellow
Write-Host '  HIS     http://localhost:3010'
Write-Host '  API     http://localhost:8103'
Write-Host '  Core    http://localhost:4100/health'
Write-Host '  Legacy  http://localhost:4110/health'
Write-Host ''
Write-Host 'Tat tat ca:  npm run dev:down' -ForegroundColor DarkGray
