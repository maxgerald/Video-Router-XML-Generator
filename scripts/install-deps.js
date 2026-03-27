#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 Installing missing dependencies...\n');

try {
  // Install the missing Radix UI components
  console.log('📦 Installing @radix-ui/react-label...');
  execSync('npm install @radix-ui/react-label@^2.1.0', { stdio: 'inherit' });
  
  console.log('📦 Installing @radix-ui/react-checkbox...');
  execSync('npm install @radix-ui/react-checkbox@^1.1.1', { stdio: 'inherit' });
  
  console.log('\n✅ Dependencies installed successfully!');
  console.log('\nNext steps:');
  console.log('1. Run: npm run dev');
  console.log('2. Open: http://localhost:3000');
  console.log('3. Upload your Excel file to test the advanced mapping');
  
} catch (error) {
  console.error('❌ Failed to install dependencies:', error.message);
  console.log('\nTry running manually:');
  console.log('npm install @radix-ui/react-label@^2.1.0');
  console.log('npm install @radix-ui/react-checkbox@^1.1.1');
  process.exit(1);
}
