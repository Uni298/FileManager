@echo off
echo ========================================
echo   Web File Manager - Starting...
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [1/4] Checking Node.js version...
node --version
echo.

REM Install root dependencies if needed
if not exist "node_modules\" (
    echo [2/4] Installing backend dependencies...
    call npm install
    echo.
) else (
    echo [2/4] Backend dependencies already installed
    echo.
)

REM Install client dependencies if needed
if not exist "client\node_modules\" (
    echo [3/4] Installing frontend dependencies...
    cd client
    call npm install
    cd ..
    echo.
) else (
    echo [3/4] Frontend dependencies already installed
    echo.
)

echo [4/4] Starting Web File Manager...
echo.
echo ========================================
echo   Server: http://localhost:3001
echo   Client: http://localhost:5173
echo ========================================
echo.
echo Press Ctrl+C to stop the server
echo.

REM Start both server and client
call npm run dev
