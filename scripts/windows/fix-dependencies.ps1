Write-Host "🔧 Fixing dependency issues..." -ForegroundColor Cyan
Write-Host ""

Write-Host "📦 Installing missing @radix-ui/react-label..." -ForegroundColor Yellow
npm install @radix-ui/react-label@^2.1.0

Write-Host "📦 Installing missing @radix-ui/react-checkbox..." -ForegroundColor Yellow
npm install @radix-ui/react-checkbox@^1.1.1

Write-Host ""
Write-Host "✅ Dependencies fixed!" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 You can now run: npm run dev" -ForegroundColor Green
Write-Host ""
Read-Host "Press Enter to continue"
