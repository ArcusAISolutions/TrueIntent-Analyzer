@echo off
setlocal enabledelayedexpansion

echo ===================================================
echo   TrueIntent Analyzer - Build Process
echo ===================================================
echo.

:: Find npm - try PATH first, then common locations
where npm >nul 2>&1
if %errorlevel% equ 0 (
    set "NPM=npm"
) else if exist "C:\Program Files\nodejs\npm.cmd" (
    set "NPM=C:\Program Files\nodejs\npm.cmd"
) else if exist "%APPDATA%\npm\npm.cmd" (
    set "NPM=%APPDATA%\npm\npm.cmd"
) else (
    echo [ERROR] npm not found! Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo Using npm: %NPM%
echo.

echo [1/3] Verifying Build Tools...
call "%NPM%" list electron-builder >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing missing build tools...
    call "%NPM%" install electron-builder cross-env --save-dev
) else (
    echo Build tools found.
)

echo.
echo [2/3] Building Windows Executable...
echo This will compile the React app and package it.
echo Please wait...
call "%NPM%" run electron:build
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Build failed.
    echo.
    echo TIP: Try running this script as Administrator
    echo      (Right-click -^> Run as administrator)
    pause
    exit /b %errorlevel%
)

echo.
echo [3/3] Build Complete!
echo Opening output directory...
explorer dist-electron

pause
