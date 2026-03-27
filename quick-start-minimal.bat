@echo off
echo Starting...
echo.

cd /d "%~dp0"
echo Current directory: %CD%

if not exist "package.json" (
    echo ERROR: package.json not found!
    pause
    exit /b 1
)

echo Found package.json

if not exist "scripts\windows\quick-start.bat" (
    echo ERROR: scripts\windows\quick-start.bat not found!
    pause
    exit /b 1
)

echo Found quick-start script
echo.
echo Calling scripts\windows\quick-start.bat...
echo.

call "scripts\windows\quick-start.bat"

echo.
echo Script finished with errorlevel: %errorlevel%
pause

