@echo off
echo 🔧 Fixing dependency issues...
echo.

echo 📦 Installing missing @radix-ui/react-label...
npm install @radix-ui/react-label@^2.1.0

echo 📦 Installing missing @radix-ui/react-checkbox...
npm install @radix-ui/react-checkbox@^1.1.1

echo.
echo ✅ Dependencies fixed!
echo.
echo 🚀 You can now run: npm run dev
echo.
pause
