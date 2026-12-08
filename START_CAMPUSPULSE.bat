@echo off
setlocal
cd /d "%~dp0"

echo ========================================
echo       CampusPulse - Windows Launcher
echo ========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js was not found.
  echo Install the Node.js LTS version, then reopen this folder.
  pause
  exit /b 1
)

if not exist package.json (
  echo ERROR: package.json is missing.
  echo Please extract the ZIP and open the CampusPulse folder.
  pause
  exit /b 1
)

if not exist node_modules\vite\bin\vite.js (
  echo Installing project dependencies. This requires internet access...
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo ERROR: Dependency installation failed. Review the npm error above.
    pause
    exit /b 1
  )
)

if not exist node_modules\vite\bin\vite.js (
  echo ERROR: Vite package was not installed at node_modules\vite\bin\vite.js
  echo Try running: npm.cmd install
  pause
  exit /b 1
)

echo.
echo Starting CampusPulse...
echo When Vite is ready, open http://localhost:5173/ in Chrome.
echo Keep this window open while using CampusPulse.
echo.
node .\node_modules\vite\bin\vite.js --host 127.0.0.1

if errorlevel 1 (
  echo.
  echo CampusPulse stopped with an error. Read the message above.
  pause
)
endlocal
