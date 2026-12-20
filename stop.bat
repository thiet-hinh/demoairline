@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"
title Stop Vietnam Airlines 1:1 Demo Server

if "%PORT%"=="" set "PORT=5178"
set "STOP_FLAG=%TEMP%\demo_lotusociety_stop_%PORT%.flag"
set "FOUND=0"

for /f "tokens=5" %%p in ('netstat -ano ^| findstr /R /C:":%PORT% " ^| findstr /I "LISTENING"') do (
  if not "%%p"=="0" (
    if not defined PID_SEEN_%%p (
      set "PID_SEEN_%%p=1"
      echo stopped>"%STOP_FLAG%"
      set "FOUND=1"
      echo [INFO] Dang tat LotuSociety server tren cong %PORT% ^(PID %%p^)...
      taskkill /PID %%p /T /F >nul 2>nul
      if errorlevel 1 (
        echo [WARN] Khong the tat tien trinh PID %%p ^(hay thu Run as Administrator^).
      )
    )
  )
)

if "%FOUND%"=="0" (
  echo [INFO] Khong co server nao dang chay o cong %PORT%.
) else (
  echo [OK] Da tat server tren cong %PORT%.
)

timeout /t 2 >nul 2>nul
exit /b 0
