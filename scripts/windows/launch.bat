@echo off
title Videohub XML Builder - Launching...
color 0B

echo.
echo ========================================
echo   Videohub XML Builder
echo ========================================
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo ❌ Dependencies not installed
    echo.
    echo Please run 'setup.bat' first to install dependencies
    echo.
    pause
    exit /b 1
)

REM Check if Node.js is available
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed or not in PATH
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo 🚀 Starting Videohub XML Builder...
echo.
echo The app will open at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.

REM Start the development server
npm run dev

REM If we get here, the server was stopped
echo.
echo Server stopped.
pause
