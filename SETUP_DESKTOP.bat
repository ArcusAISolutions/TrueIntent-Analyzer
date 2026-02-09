@echo off
echo ===================================================
echo   TrueIntent Analyzer - Desktop Setup & Launch
echo ===================================================
echo.
echo [1/4] Stopping lingering processes...
taskkill /F /IM node.exe /T 2>nul
echo Done.

echo.
echo [2/4] Cleaning environment...
if exist node_modules (
    echo Removing old node_modules (this may take a moment)...
    rmdir /s /q node_modules
)
echo Done.

echo.
echo [3/4] Installing dependencies (including Electron)...
echo This makes sure the desktop binaries are downloaded.
call npm install
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Installation failed. Please check your internet connection.
    pause
    exit /b %errorlevel%
)
echo Done.

echo.
echo [4/4] Launching TrueIntent Analyzer Desktop...
echo.
echo The app should appear shortly.
call npm run electron:dev

pause
