@echo off
REM Nhap DB tu .dbdumps\*.zip (GHI DE DB hien tai)
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\db-snapshot.ps1" -Action import %*
