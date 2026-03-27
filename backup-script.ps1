# Backup Script for Videohub XML Builder
# Creates a complete backup before efficiency improvements

$timestamp = Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'
$backupDir = "backup_pre-efficiency-improvements_$timestamp"
$backupZip = "backup_pre-efficiency-improvements_$timestamp.zip"

Write-Host "Creating backup directory: $backupDir" -ForegroundColor Green

# Create backup directory
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

# Directories to backup
$dirsToBackup = @(
    "app",
    "components",
    "lib",
    "hooks",
    "docs",
    "samples",
    "__tests__",
    "scripts"
)

# Files to backup
$filesToBackup = @(
    "package.json",
    "package-lock.json",
    "tsconfig.json",
    "next.config.js",
    "tailwind.config.ts",
    "postcss.config.js",
    "jest.config.js",
    "jest.setup.js",
    "README.md",
    "SECURITY.md",
    ".gitignore",
    ".nvmrc"
)

Write-Host "Copying directories..." -ForegroundColor Yellow
foreach ($dir in $dirsToBackup) {
    if (Test-Path $dir) {
        Write-Host "  Copying $dir..." -ForegroundColor Gray
        Copy-Item -Path $dir -Destination "$backupDir\$dir" -Recurse -Force
    }
}

Write-Host "Copying files..." -ForegroundColor Yellow
foreach ($file in $filesToBackup) {
    if (Test-Path $file) {
        Write-Host "  Copying $file..." -ForegroundColor Gray
        Copy-Item -Path $file -Destination "$backupDir\$file" -Force
    }
}

# Create a backup info file
$backupInfo = @"
Backup Information
===================
Created: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
Purpose: Pre-efficiency improvements backup
Version: Current state before refactoring

Backup Contents:
- All source code (app/, components/, lib/, hooks/)
- Configuration files (package.json, tsconfig.json, next.config.js)
- Documentation (docs/, README.md, SECURITY.md)
- Test files (__tests__/)
- Sample files (samples/)
- Scripts (scripts/)

This backup was created before implementing efficiency improvements:
- Refactoring app/page.tsx (3,222 lines -> smaller components)
- Adding debouncing for validation
- Optimizing string operations
- Implementing memoization
- Other performance improvements

To restore:
1. Extract this backup
2. Copy files back to project root
3. Run: npm install
"@

$backupInfo | Out-File -FilePath "$backupDir\BACKUP_INFO.txt" -Encoding UTF8

Write-Host "`nCreating ZIP archive..." -ForegroundColor Yellow

# Create ZIP archive
if (Test-Path $backupZip) {
    Remove-Item $backupZip -Force
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($backupDir, $backupZip)

Write-Host "`nBackup complete!" -ForegroundColor Green
Write-Host "  Directory: $backupDir" -ForegroundColor Cyan
Write-Host "  ZIP file: $backupZip" -ForegroundColor Cyan
Write-Host "`nYou can now safely proceed with efficiency improvements." -ForegroundColor Yellow

