# Tắt toàn bộ container HIS Việt Hương. Dữ liệu (volume) được GIỮ NGUYÊN.
#   docker-down.cmd   hoặc   npm run docker:down
# Muốn xóa sạch dữ liệu (cẩn thận!): docker compose down -v

$ErrorActionPreference = 'Continue'
$Vh = Split-Path $PSScriptRoot -Parent
Set-Location $Vh
docker compose --profile tools --profile winsoft-75440 --profile winsoft-75298 --profile winsoft-75461 --profile winsoft-75466 down
Write-Host 'Da tat. Du lieu van con trong volume Docker.' -ForegroundColor Green
