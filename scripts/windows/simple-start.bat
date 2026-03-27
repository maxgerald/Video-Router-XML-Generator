@echo off
title Simple Start
color 0A

echo.
echo ========================================
echo   Simple Start - Videohub XML Builder
echo ========================================
echo.

echo Installing dependencies if needed...
if not exist "node_modules" (
    npm install
)

echo.
echo Starting the app...
echo The app will open at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.

npm run dev

pause
