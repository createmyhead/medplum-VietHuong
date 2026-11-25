@echo off
REM Mot lenh bat stack (tranh loi ExecutionPolicy cua npm.ps1)
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\dev-up.ps1"
