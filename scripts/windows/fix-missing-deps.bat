@echo off
title Fix Missing Dependencies
color 0E

echo.
echo ========================================
echo   Fix Missing Dependencies
echo ========================================
echo.

echo 🔧 Installing missing Radix UI components...
echo.

REM Install the missing checkbox component
echo [1/2] Installing @radix-ui/react-checkbox...
npm install @radix-ui/react-checkbox@^1.1.1
if %errorlevel% neq 0 (
    echo ❌ Failed to install @radix-ui/react-checkbox
    echo Try running: npm install
    echo.
    pause
    exit /b 1
)

REM Install the label component as well (just in case)
echo.
echo [2/2] Installing @radix-ui/react-label...
npm install @radix-ui/react-label@^2.1.7
if %errorlevel% neq 0 (
    echo ❌ Failed to install @radix-ui/react-label
    echo Try running: npm install
    echo.
    pause
    exit /b 1
)

echo.
echo ✅ Missing dependencies installed successfully!
echo.
echo 🚀 You can now run the app:
echo    - Double-click 'launch.bat'
echo    - Or run: npm run dev
echo.
pause
