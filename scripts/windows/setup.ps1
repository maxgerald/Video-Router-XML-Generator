# Videohub XML Builder - PowerShell Setup Script
# Run this script in PowerShell: .\setup.ps1

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   Videohub XML Builder - Setup" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Check if Node.js is installed
Write-Host "[1/5] Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js $nodeVersion found" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "Make sure to select 'Add to PATH' during installation" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if npm is available
Write-Host ""
Write-Host "[2/5] Checking npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✅ npm $npmVersion found" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is not available" -ForegroundColor Red
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

# Install dependencies
Write-Host ""
Write-Host "[3/5] Installing dependencies..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Gray
Write-Host ""
try {
    npm install
    Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

# Install missing Radix UI components
Write-Host ""
Write-Host "[4/5] Installing missing UI components..." -ForegroundColor Yellow
try {
    npm install @radix-ui/react-label@^2.1.0
    npm install @radix-ui/react-checkbox@^1.1.1
    Write-Host "✅ UI components installed successfully" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Some UI components may not have installed properly" -ForegroundColor Yellow
}

# Run security check
Write-Host ""
Write-Host "[5/5] Running security check..." -ForegroundColor Yellow
try {
    npm audit --audit-level=moderate
    Write-Host "✅ Security check completed" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Some security vulnerabilities found (this is normal)" -ForegroundColor Yellow
    Write-Host "You can run 'npm audit fix' to attempt fixes" -ForegroundColor Gray
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   Setup Complete! 🎉" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run: .\launch.ps1" -ForegroundColor White
Write-Host "2. Or run: npm run dev" -ForegroundColor White
Write-Host "3. Open: http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "The app will be available at:" -ForegroundColor Cyan
Write-Host "http://localhost:3000" -ForegroundColor White
Write-Host ""
Read-Host "Press Enter to continue"
