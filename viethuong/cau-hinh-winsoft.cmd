@echo off
REM Nhap / sua ket noi SQL WinSoft cho tung co so (luu tren server, khong commit)
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\config-winsoft.ps1" %*
echo.
pause
