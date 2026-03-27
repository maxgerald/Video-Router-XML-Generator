@echo off
title Videohub XML Builder - Quick Start
color 0E

cd /d "%~dp0"

echo.
echo ========================================
echo   Videohub XML Builder - Quick Start
echo ========================================
echo.

REM Check if Node.js is available
echo [1/3] Checking Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found!
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node --version 2^>nul') do set NODE_VERSION=%%v
echo [OK] Node.js found: %NODE_VERSION%
echo.

REM Check if dependencies need installation
echo [2/3] Checking dependencies
if not exist "node_modules" (
    echo Installing dependencies - this may take a few minutes
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed
) else (
    echo [OK] Dependencies already installed
)

echo.
echo [3/3] Starting development server
echo.
echo The app will open at: http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

REM Start the development server
npm run dev

echo.
echo Server stopped.
pause
