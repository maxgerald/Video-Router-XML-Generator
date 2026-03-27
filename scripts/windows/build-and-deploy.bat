@echo off
title Videohub XML Builder - Build and Deploy
color 0D

echo.
echo ========================================
echo   Videohub XML Builder - Build & Deploy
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

echo 🔨 Building production version...
echo.
npm run build
if %errorlevel% neq 0 (
    echo ❌ Build failed
    echo.
    pause
    exit /b 1
)

echo.
echo ✅ Build successful!
echo.
echo 📁 Production files are in the 'out' directory
echo.
echo 🚀 To start the production server:
echo    npm run start
echo.
echo 🌐 To deploy to Vercel:
echo    1. Install Vercel CLI: npm i -g vercel
echo    2. Run: vercel
echo.
echo 📋 To deploy to other platforms:
echo    - Copy the 'out' directory to your web server
echo    - Configure your server to serve static files
echo.
pause
