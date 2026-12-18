@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
title Vietnam Airlines 1:1 Demo - DSM Studio

echo ==================================================
echo   Vietnam Airlines 1:1 Demo ^& LotuSociety Portal
echo   http://localhost:5173/
echo ==================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not found in PATH.
  echo Please install Node.js LTS from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo [INFO] Installing dependencies ^(first run^)...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

echo [INFO] Starting Vite server on http://localhost:5173/ ...
echo Press Ctrl+C in this window to stop the server.
echo.

call npm run dev -- --port 5173 --open
if errorlevel 1 (
  echo.
  echo [ERROR] Server stopped with an error.
  pause
)
