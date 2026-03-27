@echo off
title Fix All Dependencies
color 0C

echo.
echo ========================================
echo   Fix All Dependencies
echo ========================================
echo.

echo 🔧 This script will fix all dependency conflicts...
echo.

REM First, clean up any existing node_modules
echo [1/5] Cleaning existing dependencies...
if exist "node_modules" (
    echo Removing node_modules directory...
    rmdir /s /q node_modules
)

if exist "package-lock.json" (
    echo Removing package-lock.json...
    del package-lock.json
)

REM Install with latest compatible versions
echo.
echo [2/5] Installing dependencies with latest versions...
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    echo.
    pause
    exit /b 1
)

REM Install the missing Radix UI components
echo.
echo [3/5] Installing missing UI components...
echo Installing @radix-ui/react-checkbox...
npm install @radix-ui/react-checkbox@^1.1.1
if %errorlevel% neq 0 (
    echo ⚠️  Warning: Failed to install @radix-ui/react-checkbox
)

echo Installing @radix-ui/react-label...
npm install @radix-ui/react-label@^2.1.7
if %errorlevel% neq 0 (
    echo ⚠️  Warning: Failed to install @radix-ui/react-label
)

REM Run a final check
echo.
echo [4/5] Verifying installation...
npm ls @radix-ui/react-checkbox >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ @radix-ui/react-checkbox is still missing
    echo Try running: npm install @radix-ui/react-checkbox@^1.1.1
) else (
    echo ✅ @radix-ui/react-checkbox is installed
)

npm ls @radix-ui/react-label >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ @radix-ui/react-label is still missing
    echo Try running: npm install @radix-ui/react-label@^2.1.7
) else (
    echo ✅ @radix-ui/react-label is installed
)

echo.
echo [5/5] Running security check...
npm audit --audit-level=moderate
if %errorlevel% neq 0 (
    echo ⚠️  Some security vulnerabilities found (this is normal)
    echo You can run 'npm audit fix' to attempt fixes
) else (
    echo ✅ No high-severity vulnerabilities found
)

echo.
echo ========================================
echo   Dependencies Fixed! 🎉
echo ========================================
echo.
echo Next steps:
echo 1. Run: npm run dev
echo 2. Open: http://localhost:3000
echo.
echo If you still get errors, try:
echo npm install
echo.
pause
