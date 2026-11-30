@echo off
REM ==========================================================
REM  HIS Viet Huong - CAI DAT + CHAY TOAN BO (1 lenh)
REM  Yeu cau: Git + Docker Desktop. Khong can cai Node.
REM    setup.cmd           lan dau / binh thuong
REM    setup.cmd -Demo     them du lieu demo
REM    setup.cmd -Reseed   chay lai seed
REM ==========================================================
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\bootstrap.ps1" %*
echo.
pause
