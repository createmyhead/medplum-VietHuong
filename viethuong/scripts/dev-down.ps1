# Tat Docker + process dang nghe port HIS / core / Medplum.
#   npm run dev:down

$ErrorActionPreference = 'Continue'
$Vh = Split-Path $PSScriptRoot -Parent
$Root = Split-Path $Vh -Parent

Write-Host 'Dung Node tren :3010 :4100 :4110 :8103...' -ForegroundColor Yellow
foreach ($port in 3010, 4100, 4110, 8103) {
  Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique |
    ForEach-Object {
      if ($_ -and $_ -ne 0) {
        Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
        Write-Host "  killed pid $_ (port $port)"
      }
    }
}

Write-Host 'Docker down...' -ForegroundColor Yellow
Push-Location $Root
docker compose down 2>$null
Pop-Location
Push-Location $Vh
docker compose -f infra/docker-compose.core.yml down 2>$null
Pop-Location

Write-Host 'Xong.' -ForegroundColor Green
