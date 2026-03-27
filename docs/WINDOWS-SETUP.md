# Windows Setup Guide

This guide explains how to set up and run the Videohub XML Builder on Windows using the provided batch files.

## 📍 Where to keep this project

Use a **folder on a local drive** (not a cloud-synced directory). This checkout is intended to live at **`C:\videohub-xml-builder`**.

- **Why:** Google Drive, OneDrive, or similar sync under `G:\My Drive\...` can interfere with `node_modules`, slow installs, or cause intermittent Next.js / webpack I/O errors during `npm run build`.
- **Scripts:** Batch files resolve paths from where they run (`%~dp0` and the project root). You do not need to edit them when the project sits under `C:\...`; only avoid keeping the *active* dev copy inside a sync folder.

## 🚀 Quick Start (Recommended)

**Double-click `quick-start.bat`** - This will automatically:
1. Check if dependencies are installed
2. Run setup if needed
3. Launch the application

## 📋 Available Batch Files

### `setup.bat` - Initial Setup
- **Purpose**: Install all dependencies and configure the project
- **When to use**: First time setup or after cloning the repository
- **What it does**:
  - Checks Node.js installation
  - Installs npm dependencies
  - Installs missing UI components
  - Runs security checks
  - Provides setup completion status

### `launch.bat` - Start Development Server
- **Purpose**: Start the development server
- **When to use**: After setup is complete
- **What it does**:
  - Checks if dependencies are installed
  - Starts the development server
  - Opens the app at http://localhost:3000

### `quick-start.bat` - All-in-One Solution
- **Purpose**: Setup and launch in one step
- **When to use**: Any time you want to run the app
- **What it does**:
  - Runs setup if needed
  - Launches the application
  - Perfect for daily use

### `fix-missing-deps.bat` - Fix Missing Dependencies
- **Purpose**: Install missing UI components
- **When to use**: When you get dependency errors like "Module not found"
- **What it does**:
  - Installs @radix-ui/react-checkbox
  - Installs @radix-ui/react-label
  - Fixes common dependency issues

### `check-dependencies.bat` - Dependency Checker
- **Purpose**: Check all required dependencies
- **When to use**: Troubleshooting dependency issues
- **What it does**:
  - Checks Node.js and npm
  - Verifies all Radix UI components
  - Reports missing dependencies

### `build-and-deploy.bat` - Production Build
- **Purpose**: Build the app for production deployment
- **When to use**: When ready to deploy to a server
- **What it does**:
  - Creates production build
  - Provides deployment instructions
  - Shows output directory location

## 🔧 Prerequisites

Before running any batch file, ensure you have:

1. **Node.js** (version 18 LTS or 20 LTS)
   - Download from: https://nodejs.org/
   - Make sure to check "Add to PATH" during installation

2. **Windows 10/11** (batch files are optimized for modern Windows)

## 📖 Step-by-Step Instructions

### First Time Setup

1. **Download/Clone** the project to your computer
2. **Navigate** to the project folder in Windows Explorer
3. **Double-click** `setup.bat`
4. **Wait** for the setup to complete (may take 2-5 minutes)
5. **Double-click** `launch.bat` to start the app

### Daily Usage

Simply **double-click** `quick-start.bat` - it handles everything automatically!

### Troubleshooting

#### "Node.js is not installed"
- Install Node.js from https://nodejs.org/
- Restart your command prompt/terminal
- Try running the batch file again

#### "Dependencies not installed"
- Run `setup.bat` first
- Make sure you're in the correct project directory
- Check that you have internet connection

#### "Port 3000 is already in use"
- Close other applications using port 3000
- Or modify the port in `package.json` scripts

#### "Module not found: Can't resolve '@radix-ui/react-checkbox'"
- **Quick fix**: Double-click `fix-missing-deps.bat`
- **Alternative**: Run `npm install @radix-ui/react-checkbox@^1.1.1`
- **Check**: Run `check-dependencies.bat` to see what's missing

#### Batch file won't run
- Right-click the batch file
- Select "Run as administrator"
- Or open Command Prompt and run: `setup.bat`

## 🌐 Accessing the Application

Once launched, the application will be available at:
- **Local URL**: http://localhost:3000
- **Network URL**: http://[your-ip]:3000 (for other devices on your network)

## 🛠️ Manual Commands

If you prefer using Command Prompt or PowerShell:

```bash
# Setup (first time only)
npm install
npm install @radix-ui/react-label@^2.1.0
npm install @radix-ui/react-checkbox@^1.1.1

# Launch development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

## 📁 File Structure

```
videohub-xml-builder/
├── setup.bat              # Initial setup
├── launch.bat             # Start development server
├── quick-start.bat        # All-in-one launcher
├── build-and-deploy.bat   # Production build
├── WINDOWS-SETUP.md       # This guide
└── ... (other project files)
```

## 🆘 Getting Help

If you encounter issues:

1. **Check the console output** in the batch file window
2. **Ensure Node.js is installed** and in your PATH
3. **Run setup.bat** if dependencies are missing
4. **Check the main README.md** for detailed troubleshooting
5. **Verify internet connection** for dependency downloads

## 🎯 Tips

- **Keep the batch file window open** while the app is running
- **Use Ctrl+C** to stop the development server
- **Run setup.bat again** if you encounter dependency issues
- **Use quick-start.bat** for the easiest experience

---

**Happy routing! 🎬📊**
