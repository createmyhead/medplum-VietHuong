@echo off
REM Docker: bat/tat toan bo HIS Viet Huong
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\docker-up.ps1" %*
