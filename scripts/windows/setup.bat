@echo off
title Videohub XML Builder - Setup
color 0A

echo.
echo ========================================
echo   Videohub XML Builder - Setup
echo ========================================
echo.

REM Check if Node.js is installed
echo [1/5] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed or not in PATH
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Make sure to select "Add to PATH" during installation
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js %NODE_VERSION% found

REM Check if npm is available
echo.
echo [2/5] Checking npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not available
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo ✅ npm %NPM_VERSION% found

REM Install dependencies
echo.
echo [3/5] Installing dependencies...
echo This may take a few minutes...
echo.
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    echo.
    pause
    exit /b 1
)

REM Install missing Radix UI components
echo.
echo [4/5] Installing missing UI components...
echo Installing @radix-ui/react-label...
npm install @radix-ui/react-label@^2.1.7
if %errorlevel% neq 0 (
    echo ⚠️  Warning: Failed to install @radix-ui/react-label
)

echo Installing @radix-ui/react-checkbox...
npm install @radix-ui/react-checkbox@^1.1.1
if %errorlevel% neq 0 (
    echo ⚠️  Warning: Failed to install @radix-ui/react-checkbox
)

REM Run security check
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
echo   Setup Complete! 🎉
echo ========================================
echo.
echo Next steps:
echo 1. Double-click 'launch.bat' to start the app
echo 2. Or run: npm run dev
echo 3. Open: http://localhost:3000
echo.
echo The app will be available at:
echo http://localhost:3000
echo.
pause
