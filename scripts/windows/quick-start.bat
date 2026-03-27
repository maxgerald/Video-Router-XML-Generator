@echo off
setlocal enabledelayedexpansion
title Videohub XML Builder - Quick Start
color 0E

REM Ensure window stays open on error
set "KEEP_OPEN=1"

REM Get the script directory
set "SCRIPT_DIR=%~dp0"

REM Try to find project root (package.json)
REM First check if we're already in project root (when called from root-level wrapper)
if exist "package.json" (
    REM Already in project root, stay here
    goto :found_root
)

REM Navigate to project root from scripts/windows/
cd /d "%SCRIPT_DIR%..\.."

REM Verify we're in the project root
if not exist "package.json" (
    echo.
    echo ========================================
    echo   ERROR: Cannot find package.json
    echo ========================================
    echo.
    echo Script location: %SCRIPT_DIR%
    echo Current directory: %CD%
    echo.
    echo This script must be run from the project root or from scripts\windows\ folder
    echo.
    pause
    exit /b 1
)

:found_root

echo.
echo ========================================
echo   Videohub XML Builder - Quick Start
echo ========================================
echo.

REM Check if Node.js is available
echo [1/3] Checking Node.js...
where node >nul 2>&1
if !errorlevel! neq 0 (
    echo.
    echo ERROR: Node.js not found!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Make sure to restart your computer after installation.
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node --version 2^>nul') do set NODE_VERSION=%%v
echo ✅ Node.js found: !NODE_VERSION!
echo.

REM Check if dependencies need installation
echo [2/3] Checking dependencies...
if not exist "node_modules" (
    echo 📦 Installing dependencies (this may take a few minutes)...
    echo.
    call npm install
    if !errorlevel! neq 0 (
        echo.
        echo ERROR: Failed to install dependencies
        echo.
        pause
        exit /b 1
    )
    echo.
    echo ✅ Dependencies installed
) else (
    echo ✅ Dependencies already installed
)

REM Check for missing UI components
if not exist "node_modules\@radix-ui\react-checkbox" (
    echo.
    echo 🔧 Installing missing UI components...
    call npm install @radix-ui/react-checkbox@^1.1.1
    call npm install @radix-ui/react-label@^2.1.7
)

echo.
echo [3/3] Starting development server...
echo.
echo 🚀 The app will open at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.
echo ========================================
echo.

REM Start the development server
call npm run dev
set DEV_EXIT_CODE=!errorlevel!

REM Check if dev server failed
if !DEV_EXIT_CODE! neq 0 (
    echo.
    echo ❌ Development server exited with error code !DEV_EXIT_CODE!
    echo.
    echo Troubleshooting:
    echo 1. Run: npm install
    echo 2. Check package.json for errors
    echo 3. Try: npm run dev manually
    echo 4. Check if port 3000 is in use
    echo.
    pause
    exit /b !DEV_EXIT_CODE!
)

REM Success - server was stopped normally
echo.
echo Server stopped normally.
pause
endlocal
exit /b 0
