@echo off
REM Khoi phuc file .bak WinSoft (trong BACKUP_DIR) vao SQL Server dev. Xem scripts\winsoft-restore.ps1
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\winsoft-restore.ps1" %*
