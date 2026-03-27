@echo off
title Create Desktop Shortcut
color 0C

echo.
echo ========================================
echo   Create Desktop Shortcut
echo ========================================
echo.

set "PROJECT_PATH=%~dp0"
set "DESKTOP=%USERPROFILE%\Desktop"
set "SHORTCUT_NAME=Videohub XML Builder"

echo Creating desktop shortcut for: %SHORTCUT_NAME%
echo Project path: %PROJECT_PATH%
echo.

REM Create VBScript to create the shortcut
echo Set oWS = WScript.CreateObject("WScript.Shell") > "%TEMP%\CreateShortcut.vbs"
echo sLinkFile = "%DESKTOP%\%SHORTCUT_NAME%.lnk" >> "%TEMP%\CreateShortcut.vbs"
echo Set oLink = oWS.CreateShortcut(sLinkFile) >> "%TEMP%\CreateShortcut.vbs"
echo oLink.TargetPath = "%PROJECT_PATH%quick-start.bat" >> "%TEMP%\CreateShortcut.vbs"
echo oLink.WorkingDirectory = "%PROJECT_PATH%" >> "%TEMP%\CreateShortcut.vbs"
echo oLink.Description = "Videohub XML Builder - Quick Start" >> "%TEMP%\CreateShortcut.vbs"
echo oLink.IconLocation = "%PROJECT_PATH%quick-start.bat,0" >> "%TEMP%\CreateShortcut.vbs"
echo oLink.Save >> "%TEMP%\CreateShortcut.vbs"

REM Execute the VBScript
cscript //nologo "%TEMP%\CreateShortcut.vbs"

REM Clean up
del "%TEMP%\CreateShortcut.vbs"

if exist "%DESKTOP%\%SHORTCUT_NAME%.lnk" (
    echo ✅ Desktop shortcut created successfully!
    echo.
    echo You can now double-click the shortcut on your desktop
    echo to launch Videohub XML Builder.
) else (
    echo ❌ Failed to create desktop shortcut
    echo.
    echo You can still run the app by double-clicking:
    echo %PROJECT_PATH%quick-start.bat
)

echo.
pause
