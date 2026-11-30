@echo off
REM Sync CSDL WinSoft (qua VPN, chi doc) ve SQL Server dev. Xem scripts\winsoft-sync.ps1
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\winsoft-sync.ps1" %*
