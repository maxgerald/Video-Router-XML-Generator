@echo off
setlocal enabledelayedexpansion
echo.
echo ========================================
echo   Videohub XML Builder - Quick Start
echo ========================================
echo.

REM Change to project root
set "SCRIPT_DIR=%~dp0"
cd /d "%SCRIPT_DIR%..\.."
echo Current directory: %CD%
echo.

REM Check for package.json
if not exist "package.json" (
    echo ERROR: Cannot find package.json
    echo Script location: %SCRIPT_DIR%
    echo Current directory: %CD%
    pause
    exit /b 1
)

echo Found package.json
echo.

REM Check Node.js
echo Checking Node.js...
where node >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found!
    echo Please install from https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node --version 2^>nul') do set NODE_VERSION=%%v
echo Node.js found: !NODE_VERSION!
echo.

REM Check dependencies
echo Checking dependencies...
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
    echo Dependencies installed
) else (
    echo Dependencies already installed
)
echo.

REM Start server
echo Starting development server...
echo.
echo The app will be available at: http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

call npm run dev

echo.
echo Server stopped
pause

