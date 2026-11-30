# Cau hinh ket noi SQL WinSoft cho tung co so - LUU LAI trong services\legacy-gateway\.env
# (file nay khong commit, khong bi mat khi build lai image).
#   .\cau-hinh-winsoft.cmd          nhap / sua ket noi
# Duoc goi tu dong boi setup.cmd lan dau.
# Moi co so dung bien rieng: LEGACY_<maCSKCB>_HOST/PORT/DATABASE/USER/PASSWORD/ENCRYPT
param([switch]$OnlyIfEmpty, [switch]$NoRestart)

$ErrorActionPreference = 'Continue'
$Vh = Split-Path $PSScriptRoot -Parent
Set-Location $Vh
$envFile = Join-Path $Vh 'services\legacy-gateway\.env'
if (-not (Test-Path $envFile)) {
  Copy-Item (Join-Path $Vh 'services\legacy-gateway\.env.example') $envFile
}

$sites = @(
  @{ Code = '75440'; Name = 'Tan Phu' },
  @{ Code = '75298'; Name = 'Dinh Quan' },
  @{ Code = '75461'; Name = 'Phu Tuc' },
  @{ Code = '75466'; Name = 'Vinh Cuu' }
)

function Read-EnvFile {
  $map = @{}
  foreach ($line in (Get-Content $envFile -Encoding UTF8)) {
    $l = $line.Trim().TrimStart([char]0xFEFF)
    if (-not $l -or $l.StartsWith('#')) { continue }
    $i = $l.IndexOf('=')
    if ($i -lt 1) { continue }
    $k = $l.Substring(0, $i).Trim()
    $v = $l.Substring($i + 1).Trim()
    if ($v.Length -ge 2 -and (($v.StartsWith("'") -and $v.EndsWith("'")) -or ($v.StartsWith('"') -and $v.EndsWith('"')))) {
      $v = $v.Substring(1, $v.Length - 2)
    }
    $map[$k] = $v
  }
  return $map
}

function Get-SiteValue($map, $code, $key) {
  $keys = @("LEGACY_${code}_$key")
  if ($code -eq '75298') { $keys += "LEGACY_DQ_$key" }
  foreach ($k in $keys) { if ($map.ContainsKey($k) -and $map[$k]) { return $map[$k] } }
  return ''
}

function Quote-Env($v) {
  if ($v -notmatch "'") { return "'$v'" }
  return '"' + ($v -replace '"', '\"') + '"'
}

function Save-Site($code, $vals) {
  # Xoa cac dong cu cua co so nay (ke ca LEGACY_DQ_* neu la Dinh Quan), roi ghi moi
  $prefixes = @("LEGACY_${code}_")
  if ($code -eq '75298') { $prefixes += 'LEGACY_DQ_' }
  $lines = @(Get-Content $envFile -Encoding UTF8 | ForEach-Object { $_.TrimStart([char]0xFEFF) } | Where-Object {
    $t = $_.Trim(); $keep = $true
    foreach ($p in $prefixes) { if ($t.StartsWith($p) -or $t.StartsWith("# $p")) { $keep = $false } }
    $keep
  })
  $lines += "# --- WinSoft SQL co so $code (cau-hinh-winsoft $(Get-Date -Format s)) ---"
  foreach ($k in 'HOST', 'PORT', 'DATABASE', 'USER', 'PASSWORD', 'ENCRYPT') {
    $lines += "LEGACY_${code}_$k=$(Quote-Env $vals[$k])"
  }
  # UTF-8 khong BOM (docker compose doc file nay)
  [IO.File]::WriteAllLines($envFile, [string[]]$lines, (New-Object Text.UTF8Encoding $false))
}

$map = Read-EnvFile
$configured = @($sites | Where-Object { Get-SiteValue $map $_.Code 'HOST' })
if ($OnlyIfEmpty -and $configured.Count -gt 0) {
  Write-Host "   Da co ket noi WinSoft cho: $(( $configured | ForEach-Object { $_.Code }) -join ', ') - giu nguyen (sua: .\cau-hinh-winsoft.cmd)" -ForegroundColor DarkGray
  return
}

Write-Host ''
Write-Host '=== Cau hinh ket noi SQL WinSoft (luu tren server, khong can nhap lai khi dang nhap) ===' -ForegroundColor Cyan
Write-Host 'Dung user SQL CHI DOC (vd db_remote). Bo trong Host + Enter de bo qua co so do.' -ForegroundColor DarkGray
$changed = $false

foreach ($s in $sites) {
  $code = $s.Code
  $curHost = Get-SiteValue $map $code 'HOST'
  Write-Host ''
  $status = if ($curHost) { "dang dung $curHost" } else { 'chua cau hinh' }
  Write-Host "[$code] $($s.Name) - $status" -ForegroundColor Yellow
  if ($curHost) {
    $ans = Read-Host '   Sua ket noi co so nay? (y/N)'
    if ($ans -notmatch '^[yY]') { continue }
  }
  $h = Read-Host "   SQL Host (IP VPN, vd 100.x.x.x)$(if ($curHost) { " [$curHost]" })"
  if (-not $h) { $h = $curHost }
  if (-not $h) { Write-Host '   bo qua' -ForegroundColor DarkGray; continue }
  $defPort = (Get-SiteValue $map $code 'PORT'); if (-not $defPort) { $defPort = '1433' }
  $defDb = (Get-SiteValue $map $code 'DATABASE'); if (-not $defDb) { $defDb = 'iHIS_VietHuong' }
  $defUser = (Get-SiteValue $map $code 'USER'); if (-not $defUser) { $defUser = 'db_remote' }
  $port = Read-Host "   Port [$defPort]"; if (-not $port) { $port = $defPort }
  $db = Read-Host "   Database [$defDb]"; if (-not $db) { $db = $defDb }
  $user = Read-Host "   SQL User [$defUser]"; if (-not $user) { $user = $defUser }
  $sec = Read-Host '   SQL Password' -AsSecureString
  $sqlPass = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
  if (-not $sqlPass) { $sqlPass = Get-SiteValue $map $code 'PASSWORD' }
  $enc = Get-SiteValue $map $code 'ENCRYPT'; if (-not $enc) { $enc = 'false' }

  Write-Host '   Dang thu ket noi...' -ForegroundColor DarkGray
  $env:TEST_SQL_HOST = $h; $env:TEST_SQL_PORT = $port; $env:TEST_SQL_DATABASE = $db
  $env:TEST_SQL_USER = $user; $env:TEST_SQL_PASSWORD = $sqlPass; $env:TEST_SQL_ENCRYPT = $enc
  $out = & docker compose --profile tools run --rm -T --no-deps `
    -e TEST_SQL_HOST -e TEST_SQL_PORT -e TEST_SQL_DATABASE -e TEST_SQL_USER -e TEST_SQL_PASSWORD -e TEST_SQL_ENCRYPT `
    seed node scripts/test-sql.mjs 2>&1
  Remove-Item Env:TEST_SQL_PASSWORD -ErrorAction SilentlyContinue
  $res = ($out | Where-Object { $_ -match '^(OK|ERR) ' } | Select-Object -Last 1)
  if ($res -match '^OK ') {
    Write-Host "   Ket noi OK ($res)" -ForegroundColor Green
    Save-Site $code @{ HOST = $h; PORT = $port; DATABASE = $db; USER = $user; PASSWORD = $sqlPass; ENCRYPT = $enc }
    $changed = $true
  } else {
    Write-Host "   Ket noi THAT BAI: $res" -ForegroundColor Red
    Write-Host '   (kiem tra VPN, IP, port, user/mat khau). Khong luu.' -ForegroundColor Red
    $again = Read-Host '   Van luu cau hinh nay? (y/N)'
    if ($again -match '^[yY]') {
      Save-Site $code @{ HOST = $h; PORT = $port; DATABASE = $db; USER = $user; PASSWORD = $sqlPass; ENCRYPT = $enc }
      $changed = $true
    }
  }
  $map = Read-EnvFile
}

if ($changed -and -not $NoRestart) {
  Write-Host ''
  Write-Host 'Khoi dong lai legacy-gateway de nhan cau hinh moi...' -ForegroundColor DarkGray
  docker compose up -d --no-deps --force-recreate legacy-gateway | Out-Null
}
Write-Host 'Da luu trong services\legacy-gateway\.env (khong commit).' -ForegroundColor Green
