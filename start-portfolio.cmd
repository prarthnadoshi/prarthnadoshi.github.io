@echo off
rem Starts the portfolio in production mode at http://localhost:5000 and opens it in the browser.
rem It opens with animations on, even where Windows has its own animation effects off.
rem Usage: double-click, or run "start-portfolio.cmd rebuild" to build again first.
setlocal
cd /d "%~dp0"
set "NODE_ENV=production"
if "%PORT%"=="" set "PORT=5000"

netstat -ano -p tcp | findstr /c:"LISTENING" | findstr /c:":%PORT% " >nul
if not errorlevel 1 (
  echo The portfolio is already running on port %PORT%.
  start "" "http://localhost:%PORT%/?motion=on"
  exit /b 0
)

if not exist node_modules (
  echo Installing packages. This takes a few minutes the first time.
  call npm install || goto :error
)
if /i "%~1"=="rebuild" goto :build
if exist dist\index.js goto :start
:build
echo Building the site.
call npm run build || goto :error

:start
echo Starting the portfolio at http://localhost:%PORT%
start "Portfolio server (close this window to stop it)" /min cmd /c "set NODE_ENV=production&& set PORT=%PORT%&& node dist\index.js"
timeout /t 3 /nobreak >nul
start "" "http://localhost:%PORT%/?motion=on"
exit /b 0

:error
echo Something went wrong. Read the messages above, then try again.
pause
exit /b 1
