@echo off
title Deloitte Kiosk
cd /d "%~dp0"

:: Start local web server in background
start /b python -m http.server 8080 >nul 2>&1

:: Wait for server to start
timeout /t 2 /nobreak >nul

:: Launch Chrome in kiosk mode
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk --disable-pinch --overscroll-history-navigation=0 --disable-session-crashed-bubble --noerrdialogs --disable-infobars http://localhost:8080/index.html
