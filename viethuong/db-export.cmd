@echo off
REM Xuat DB he thong moi (Medplum + core + file dinh kem) ra .dbdumps\*.zip
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\db-snapshot.ps1" -Action export %*
