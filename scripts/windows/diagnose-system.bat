@echo off
title System Diagnostics
color 0E

echo.
echo ========================================
echo   System Diagnostics
echo ========================================
echo.

echo 🔍 Checking system requirements...
echo.

REM Check if Node.js is installed
echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is NOT installed or not in PATH
    echo.
    echo 📥 To install Node.js:
    echo    1. Go to: https://nodejs.org/
    echo    2. Download the LTS version (18.x or 20.x)
    echo    3. Run the installer
    echo    4. Restart your computer
    echo    5. Run this script again
    echo.
) else (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo ✅ Node.js %NODE_VERSION% found
)

REM Check if npm is available
echo.
echo [2/4] Checking npm installation...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is NOT available
    echo    This usually means Node.js is not properly installed
) else (
    for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
    echo ✅ npm %NPM_VERSION% found
)

REM Check if we're in the right directory
echo.
echo [3/4] Checking project directory...
if exist "package.json" (
    echo ✅ package.json found - correct directory
) else (
    echo ❌ package.json not found - wrong directory
    echo    Please run this script from the videohub-xml-builder folder
)

REM Check if node_modules exists
echo.
echo [4/4] Checking dependencies...
if exist "node_modules" (
    echo ✅ node_modules directory exists
) else (
    echo ❌ node_modules directory missing
    echo    Dependencies need to be installed
)

echo.
echo ========================================
echo   Diagnostic Complete
echo ========================================
echo.

if %errorlevel% neq 0 (
    echo 🚨 ISSUES FOUND:
    echo.
    echo 1. Install Node.js from https://nodejs.org/
    echo 2. Restart your computer
    echo 3. Run this script again
    echo 4. Then run: quick-start.bat
    echo.
) else (
    echo ✅ All checks passed!
    echo.
    echo Next steps:
    echo 1. Run: quick-start.bat
    echo 2. Or run: npm install && npm run dev
)

echo.
pause
