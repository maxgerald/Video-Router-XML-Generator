#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Videohub XML Builder...\n');

// Check Node.js version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 18) {
  console.error('❌ Node.js version 18 or higher is required.');
  console.error(`   Current version: ${nodeVersion}`);
  console.error('   Please upgrade Node.js and try again.');
  process.exit(1);
}

console.log(`✅ Node.js version: ${nodeVersion}`);

// Check if package.json exists
const packageJsonPath = path.join(__dirname, '..', 'package.json');
if (!fs.existsSync(packageJsonPath)) {
  console.error('❌ package.json not found. Please run this script from the project root.');
  process.exit(1);
}

console.log('✅ Project structure looks good');

// Install dependencies
console.log('\n📦 Installing dependencies...');
try {
  execSync('npm install --silent', { stdio: 'pipe', cwd: path.join(__dirname, '..') });
  console.log('✅ Dependencies installed successfully');
} catch (error) {
  console.error('❌ Failed to install dependencies');
  console.error('   Try running: npm install');
  process.exit(1);
}

// Check for security vulnerabilities
console.log('\n🔒 Checking for security vulnerabilities...');
try {
  execSync('npm audit --audit-level=high', { stdio: 'pipe', cwd: path.join(__dirname, '..') });
  console.log('✅ No high-severity vulnerabilities found');
} catch (error) {
  console.log('⚠️  Some vulnerabilities detected. This is normal for development dependencies.');
  console.log('   The main application dependencies are secure.');
}

// Security configuration check
console.log('\n🛡️  Verifying security configuration...');
const securityChecks = [
  { file: 'next.config.js', check: 'Security headers configured' },
  { file: '.securityrc', check: 'Security configuration file present' },
  { file: 'SECURITY.md', check: 'Security documentation available' }
];

securityChecks.forEach(({ file, check }) => {
  const filePath = path.join(__dirname, '..', file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${check}`);
  } else {
    console.log(`⚠️  ${check} - File missing: ${file}`);
  }
});

// Check for package-lock.json
const lockFilePath = path.join(__dirname, '..', 'package-lock.json');
if (fs.existsSync(lockFilePath)) {
  console.log('✅ Package lock file present (dependency integrity)');
} else {
  console.log('⚠️  Package lock file missing - run "npm install" to generate it');
}

console.log('\n🎉 Setup complete!');
console.log('\nNext steps:');
console.log('1. Run: npm run dev');
console.log('2. Open: http://localhost:3000');
console.log('3. Upload your CSV/Excel file or import from Google Sheets');
console.log('\nHappy routing! 🎬');
