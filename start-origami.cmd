@echo off
rem Starts the Origami library and opens it in your browser.
rem Close this window to stop it.
title Origami
cd /d "%~dp0"

rem Already running? Then just open it.
curl -s -o nul --max-time 2 http://localhost:5757/ && (start "" http://localhost:5757/ & exit /b 0)

where npm >nul 2>nul || (echo Node.js was not found. Install it from https://nodejs.org and try again. & pause & exit /b 1)
if not exist node_modules (
  echo Preparing the library for the first time...
  call npm install || (pause & exit /b 1)
)
call npm run dev -- --open
if errorlevel 1 pause
