@echo off
title Dependency Check
color 0F

echo.
echo ========================================
echo   Dependency Check
echo ========================================
echo.

echo 🔍 Checking all required dependencies...
echo.

set "MISSING_DEPS=0"

REM Check Node.js
echo [1/8] Checking Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed
    set "MISSING_DEPS=1"
) else (
    for /f "tokens=*" %%i in ('node --version') do echo ✅ Node.js %%i
)

REM Check npm
echo.
echo [2/8] Checking npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not available
    set "MISSING_DEPS=1"
) else (
    for /f "tokens=*" %%i in ('npm --version') do echo ✅ npm %%i
)

REM Check if node_modules exists
echo.
echo [3/8] Checking node_modules directory...
if not exist "node_modules" (
    echo ❌ node_modules directory not found
    set "MISSING_DEPS=1"
) else (
    echo ✅ node_modules directory exists
)

REM Check critical Radix UI components
echo.
echo [4/8] Checking @radix-ui/react-checkbox...
if not exist "node_modules\@radix-ui\react-checkbox" (
    echo ❌ @radix-ui/react-checkbox is missing
    set "MISSING_DEPS=1"
) else (
    echo ✅ @radix-ui/react-checkbox is installed
)

echo.
echo [5/8] Checking @radix-ui/react-label...
if not exist "node_modules\@radix-ui\react-label" (
    echo ❌ @radix-ui/react-label is missing
    set "MISSING_DEPS=1"
) else (
    echo ✅ @radix-ui/react-label is installed
)

echo.
echo [6/8] Checking @radix-ui/react-select...
if not exist "node_modules\@radix-ui\react-select" (
    echo ❌ @radix-ui/react-select is missing
    set "MISSING_DEPS=1"
) else (
    echo ✅ @radix-ui/react-select is installed
)

echo.
echo [7/8] Checking @radix-ui/react-dialog...
if not exist "node_modules\@radix-ui\react-dialog" (
    echo ❌ @radix-ui/react-dialog is missing
    set "MISSING_DEPS=1"
) else (
    echo ✅ @radix-ui/react-dialog is installed
)

echo.
echo [8/8] Checking @radix-ui/react-dropdown-menu...
if not exist "node_modules\@radix-ui\react-dropdown-menu" (
    echo ❌ @radix-ui/react-dropdown-menu is missing
    set "MISSING_DEPS=1"
) else (
    echo ✅ @radix-ui/react-dropdown-menu is installed
)

echo.
echo ========================================
if %MISSING_DEPS%==1 (
    echo ❌ Some dependencies are missing
    echo.
    echo 🔧 To fix missing dependencies:
    echo    1. Run: fix-missing-deps.bat
    echo    2. Or run: setup.bat
    echo    3. Or manually: npm install
) else (
    echo ✅ All dependencies are installed correctly!
    echo.
    echo 🚀 You can now run the app:
    echo    - Double-click 'launch.bat'
    echo    - Or run: npm run dev
)
echo ========================================
echo.
pause
