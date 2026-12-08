# Xuat / nhap toan bo DB cua HE THONG MOI (Medplum + viethuong-core + file dinh kem) de chia se giua cac may dev.
#
#   .\db-export.cmd                     -> .dbdumps\viethuong-db-<thoi gian>.zip
#   .\db-import.cmd                     nhap file zip moi nhat trong .dbdumps\
#   .\db-import.cmd -File D:\x\viethuong-db-20261130-101500.zip
#
# File zip chua du lieu benh nhan (FHIR) va tai khoan -> KHONG commit (.dbdumps/ da gitignore),
# chi chuyen qua kenh noi bo. Nhap se GHI DE toan bo DB hien tai cua may dich.
# Khong dong goi ban sao WinSoft (winsoft-<ma>) - may khac tu chay .\sync-winsoft.cmd.

param(
  [Parameter(Mandatory = $true)][ValidateSet('export', 'import')][string]$Action,
  [string]$File,
  [switch]$Yes
)

$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}
$Vh = Split-Path $PSScriptRoot -Parent
$Root = Split-Path $Vh -Parent
Set-Location $Vh
$envFile = Join-Path $Vh '.env'
$dumpDir = Join-Path $Vh '.dbdumps'
$binaryDir = Join-Path $Root 'packages\server\binary'

$Dbs = @(
  @{ Svc = 'postgres'; User = 'medplum'; Db = 'medplum'; File = 'medplum.dump' },
  @{ Svc = 'viethuong-core-db'; User = 'viethuong'; Db = 'viethuong_core'; File = 'viethuong_core.dump' }
)

function Fail($msg) { Write-Host "LOI: $msg" -ForegroundColor Red; exit 1 }
function Step($msg) { Write-Host $msg -ForegroundColor Green }

function Get-EnvValue($file, $key) {
  if (-not (Test-Path $file)) { return '' }
  $line = Get-Content $file | Where-Object { $_ -match "^\s*$key\s*=" } | Select-Object -First 1
  if (-not $line) { return '' }
  return ($line -split '=', 2)[1].Trim()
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

# BACKUP_DIR trong viethuong\.env (vd. D:/vh-backup): file zip xuat / nhap nam o <BACKUP_DIR>\dbdumps (o dia khac)
$bkDir = Get-EnvValue $envFile 'BACKUP_DIR'
if ($bkDir) { $dumpDir = Join-Path $bkDir.Trim('"').Trim("'") 'dbdumps' }

function Wait-Healthy($svc) {
  & docker compose up -d $svc | Out-Null
  $cid = (& docker compose ps -q $svc | Select-Object -First 1)
  for ($i = 0; $i -lt 60; $i++) {
    if ((& docker inspect -f '{{.State.Health.Status}}' $cid 2>$null) -eq 'healthy') { return }
    Start-Sleep -Seconds 2
  }
  Fail "$svc chua san sang"
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { Fail 'Chua cai Docker Desktop.' }
docker info *> $null
if ($LASTEXITCODE -ne 0) { Fail 'Docker Desktop chua chay.' }

# =================================================================== EXPORT
if ($Action -eq 'export') {
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  $work = Join-Path $dumpDir "tmp-$stamp"
  New-Item -ItemType Directory -Force -Path $work | Out-Null

  foreach ($d in $Dbs) {
    Step "Xuat $($d.Db) ($($d.Svc))..."
    Wait-Healthy $d.Svc
    # pg_dump trong container roi docker cp ra (tranh redirect cua PowerShell lam hong file nhi phan)
    & docker compose exec -T $d.Svc pg_dump -U $d.User -d $d.Db -Fc -Z 6 -f "/tmp/$($d.File)"
    if ($LASTEXITCODE -ne 0) { Fail "pg_dump $($d.Db) loi" }
    & docker compose cp "$($d.Svc):/tmp/$($d.File)" (Join-Path $work $d.File)
    if ($LASTEXITCODE -ne 0) { Fail "khong chep duoc $($d.File) ra may" }
    & docker compose exec -T $d.Svc rm -f "/tmp/$($d.File)" | Out-Null
  }

  Step 'Dong goi file dinh kem (Binary)...'
  if ((Test-Path $binaryDir) -and (Get-ChildItem $binaryDir -Force | Select-Object -First 1)) {
    Compress-Archive -Path (Join-Path $binaryDir '*') -DestinationPath (Join-Path $work 'binary.zip') -Force
  } else {
    Write-Host '   (khong co file dinh kem)' -ForegroundColor DarkGray
  }

  $commit = ''
  if (Get-Command git -ErrorAction SilentlyContinue) { $commit = (& git rev-parse --short HEAD 2>$null) }
  @{
    createdAt   = (Get-Date -Format s)
    machine     = $env:COMPUTERNAME
    gitCommit   = "$commit"
    projectId   = (Get-EnvValue $envFile 'MEDPLUM_PROJECT_ID')
    medplumImage = 'medplum/medplum-server:5.2.17'
    databases   = @($Dbs | ForEach-Object { $_.Db })
  } | ConvertTo-Json | Set-Content -Path (Join-Path $work 'meta.json') -Encoding ASCII

  $zip = Join-Path $dumpDir "viethuong-db-$stamp.zip"
  Compress-Archive -Path (Join-Path $work '*') -DestinationPath $zip -Force
  Remove-Item -Recurse -Force $work
  $mb = [math]::Round((Get-Item $zip).Length / 1MB, 1)
  Write-Host ''
  Write-Host "XONG: $zip ($mb MB)" -ForegroundColor Green
  Write-Host 'Chua du lieu benh nhan va tai khoan - chi chuyen noi bo, KHONG commit.' -ForegroundColor Yellow
  Write-Host 'May khac: chep file vao viethuong\.dbdumps\ roi chay .\db-import.cmd' -ForegroundColor Cyan
  exit 0
}

# =================================================================== IMPORT
if (-not $File) {
  $latest = Get-ChildItem $dumpDir -Filter 'viethuong-db-*.zip' -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if (-not $latest) { Fail 'Khong co file nao trong viethuong\.dbdumps\ - dung -File <duong dan zip>' }
  $File = $latest.FullName
}
if (-not (Test-Path $File)) { Fail "Khong thay file $File" }

Write-Host "Se NHAP: $File" -ForegroundColor Cyan
Write-Host 'Toan bo DB Medplum + viethuong-core + file dinh kem tren may nay se bi GHI DE.' -ForegroundColor Yellow
if (-not $Yes) {
  $ans = Read-Host 'Go YES de tiep tuc'
  if ($ans -ne 'YES') { Write-Host 'Da huy.'; exit 1 }
}

$work = Join-Path $dumpDir "import-$(Get-Date -Format yyyyMMddHHmmss)"
Expand-Archive -Path $File -DestinationPath $work -Force
$meta = $null
if (Test-Path (Join-Path $work 'meta.json')) { $meta = Get-Content (Join-Path $work 'meta.json') -Raw | ConvertFrom-Json }
foreach ($d in $Dbs) {
  if (-not (Test-Path (Join-Path $work $d.File))) { Fail "File zip thieu $($d.File)" }
}

Step 'Dung cac dich vu dang dung DB...'
& docker compose stop web legacy-gateway core medplum-server | Out-Null

foreach ($d in $Dbs) {
  Step "Nhap $($d.Db)..."
  Wait-Healthy $d.Svc
  & docker compose cp (Join-Path $work $d.File) "$($d.Svc):/tmp/$($d.File)"
  if ($LASTEXITCODE -ne 0) { Fail "khong chep duoc $($d.File) vao container" }
  # Ngat ket noi con lai, tao lai DB rong roi restore
  $sqlDrop = "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='$($d.Db)' AND pid<>pg_backend_pid();"
  & docker compose exec -T $d.Svc psql -U $d.User -d postgres -v ON_ERROR_STOP=1 -c $sqlDrop | Out-Null
  & docker compose exec -T $d.Svc dropdb -U $d.User --if-exists --force $d.Db
  if ($LASTEXITCODE -ne 0) { Fail "khong xoa duoc DB $($d.Db)" }
  & docker compose exec -T $d.Svc createdb -U $d.User -O $d.User $d.Db
  if ($LASTEXITCODE -ne 0) { Fail "khong tao duoc DB $($d.Db)" }
  & docker compose exec -T $d.Svc pg_restore -U $d.User -d $d.Db --no-owner --role=$($d.User) "/tmp/$($d.File)"
  if ($LASTEXITCODE -ne 0) { Write-Host "   pg_restore bao canh bao (thuong vo hai: extension/quyen). Kiem tra neu he thong loi." -ForegroundColor Yellow }
  & docker compose exec -T $d.Svc rm -f "/tmp/$($d.File)" | Out-Null
}

Step 'Nhap file dinh kem (Binary)...'
$binZip = Join-Path $work 'binary.zip'
if (Test-Path $binZip) {
  if (Test-Path $binaryDir) {
    $bak = "$binaryDir.bak-$(Get-Date -Format yyyyMMddHHmmss)"
    Move-Item $binaryDir $bak
    Write-Host "   thu muc binary cu da doi ten: $bak" -ForegroundColor DarkGray
  }
  New-Item -ItemType Directory -Force -Path $binaryDir | Out-Null
  Expand-Archive -Path $binZip -DestinationPath $binaryDir -Force
}

Step 'Xoa cache Redis (phien dang nhap, cache tai nguyen cu)...'
& docker compose up -d redis | Out-Null
& docker compose exec -T redis valkey-cli -a medplum --no-auth-warning FLUSHALL | Out-Null

if ($meta -and $meta.projectId) {
  Set-EnvValue $envFile 'MEDPLUM_PROJECT_ID' $meta.projectId
  $markerDir = Join-Path $Vh '.bootstrap'
  New-Item -ItemType Directory -Force -Path $markerDir | Out-Null
  # DB nhap vao da co co so / AccessPolicy / tai khoan -> setup.cmd khong seed lai
  Set-Content -Path (Join-Path $markerDir "seeded-$($meta.projectId)") -Value (Get-Date -Format s)
  Write-Host "   MEDPLUM_PROJECT_ID=$($meta.projectId)" -ForegroundColor DarkGray
}
Remove-Item -Recurse -Force $work

Step 'Khoi dong lai he thong (build lai web theo project ID moi)...'
& docker compose up -d --build
if ($LASTEXITCODE -ne 0) { Fail 'docker compose up loi - chay .\docker-up.cmd' }
Write-Host ''
Write-Host 'XONG. Dang nhap bang tai khoan cua DB vua nhap (giong may xuat).' -ForegroundColor Green
if ($meta) { Write-Host "   Ban xuat luc $($meta.createdAt) tu may $($meta.machine) (commit $($meta.gitCommit))." -ForegroundColor DarkGray }
