@echo off
cd /d "%~dp0"
start "" /b node server.mjs
timeout /t 2 >nul
start "" http://127.0.0.1:4178/
pause
