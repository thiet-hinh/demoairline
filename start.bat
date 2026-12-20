@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"
if "%PORT%"=="" set "PORT=5178"
set "STOP_FLAG=%TEMP%\demo_lotusociety_stop_%PORT%.flag"
title Vietnam Airlines 1:1 Demo - DSM Studio ^(Port %PORT%^)

echo ==================================================
echo   Vietnam Airlines 1:1 Demo ^& LotuSociety Portal
echo   http://localhost:%PORT%/
echo ==================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not found in PATH.
  echo Please install Node.js LTS from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

set "EXISTING_PID="
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /R /C:":%PORT% " ^| findstr /I "LISTENING"') do (
  if not "%%p"=="0" set "EXISTING_PID=%%p"
)
if defined EXISTING_PID (
  echo [INFO] Server da chay san tren cong %PORT% ^(PID %EXISTING_PID%^).
  echo [INFO] Dang mo trinh duyet http://localhost:%PORT%/ ...
  echo        ^(Chay stop.bat neu muon tat hoac khoi dong lai server^)
  if not "%NO_OPEN%"=="1" start "" "http://localhost:%PORT%/"
  timeout /t 2 >nul 2>nul
  exit /b 0
)

set "PKG_MGR=pnpm"
where pnpm >nul 2>nul
if errorlevel 1 (
  echo [WARN] Khong tim thay pnpm trong PATH, chuyen sang dung npm...
  set "PKG_MGR=npm"
)

if "%PKG_MGR%"=="pnpm" (
  if not exist "node_modules\.modules.yaml" goto :install_deps
  if not exist "node_modules\vite" goto :install_deps
  goto :start_server
) else (
  if not exist "node_modules\vite" goto :install_deps
  goto :start_server
)

:install_deps
echo [INFO] Installing dependencies ^(%PKG_MGR%^)...
call %PKG_MGR% install
if errorlevel 1 (
  echo [ERROR] %PKG_MGR% install failed.
  pause
  exit /b 1
)

:start_server
if exist "%STOP_FLAG%" del /f /q "%STOP_FLAG%" >nul 2>nul

echo [INFO] Starting Vite server on http://localhost:%PORT%/ ...
echo Press Ctrl+C in this window ^(or run stop.bat^) to stop the server.
echo.

set "OPEN_FLAG=--open"
if "%NO_OPEN%"=="1" set "OPEN_FLAG="

set "ARGS_SEP="
if "%PKG_MGR%"=="npm" set "ARGS_SEP=--"

call %PKG_MGR% run dev %ARGS_SEP% --port %PORT% --strictPort %OPEN_FLAG%
set "EXIT_CODE=%ERRORLEVEL%"

if exist "%STOP_FLAG%" (
  del /f /q "%STOP_FLAG%" >nul 2>nul
  echo.
  echo [INFO] Server da dung qua stop.bat.
  timeout /t 1 >nul 2>nul
  exit /b 0
)

if not "%EXIT_CODE%"=="0" (
  echo.
  echo [ERROR] Server stopped with an error ^(exit code %EXIT_CODE%^).
  pause
  exit /b %EXIT_CODE%
)

exit /b 0
