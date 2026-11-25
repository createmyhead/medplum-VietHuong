# Bật toàn bộ stack Việt Hương HIS (Docker + Medplum API + core + HIS).
# Chạy từ VS Code Terminal:
#   npm run dev:all
# hoặc:
#   powershell -ExecutionPolicy Bypass -File scripts/dev-up.ps1

$ErrorActionPreference = 'Stop'
$Vh = Split-Path $PSScriptRoot -Parent
$Root = Split-Path $Vh -Parent
$Server = Join-Path $Root 'packages\server'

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
  docker compose up -d
} finally {
  Pop-Location
}

Write-Host '2/4 Docker viethuong-core DB (:5433)...' -ForegroundColor Green
Push-Location $Vh
try {
  docker compose -f infra/docker-compose.core.yml up -d
  Write-Host '   migrate core...' -ForegroundColor DarkGray
  npm run db:migrate:core
} finally {
  Pop-Location
}

Write-Host '3/4 Medplum API (:8103)...' -ForegroundColor Green
Start-DevWindow 'Medplum API :8103' $Server 'npm run dev'

Start-Sleep -Seconds 2

Write-Host '4/5 viethuong-core (:4100) + legacy-gateway (:4110) + HIS (:3010)...' -ForegroundColor Green
Start-DevWindow 'viethuong-core :4100' $Vh 'npm run dev:core'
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
