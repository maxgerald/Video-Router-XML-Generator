@echo off
setlocal enabledelayedexpansion
echo ========================================
echo   DEBUG MODE - Quick Start Script
echo ========================================
echo.
echo Current directory: %CD%
echo Script location: %~dp0
echo.
pause
echo.
echo Calling scripts\windows\quick-start.bat...
echo.
call "%~dp0scripts\windows\quick-start.bat"
echo.
echo Script returned with errorlevel: !errorlevel!
echo.
pause

