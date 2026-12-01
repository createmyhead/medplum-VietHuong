# Tắt toàn bộ container HIS Việt Hương. Dữ liệu (volume) được GIỮ NGUYÊN.
#   docker-down.cmd   hoặc   npm run docker:down
# Muốn xóa sạch dữ liệu (cẩn thận!): docker compose down -v

$ErrorActionPreference = 'Continue'
$Vh = Split-Path $PSScriptRoot -Parent
Set-Location $Vh
docker compose --profile tools --profile dev --profile winsoft-75440 --profile winsoft-75298 --profile winsoft-75461 --profile winsoft-75466 down
# Ban sao WinSoft tao tu giao dien (khong thuoc compose) - dung lai, giu du lieu
$copies = @(docker ps -q --filter 'label=vn.viethuong.winsoft-dev=1')
if ($copies.Count -gt 0) { docker stop $copies | Out-Null; Write-Host "Da dung $($copies.Count) ban sao WinSoft dev." -ForegroundColor DarkGray }
Write-Host 'Da tat. Du lieu van con trong volume Docker.' -ForegroundColor Green
