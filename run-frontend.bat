@echo off
echo ========================================
echo Starting ClearWork Frontend Server
echo ========================================
echo.

cd frontend

echo Checking Node.js installation...
node -v
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

echo.
echo Checking if node_modules exists...
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
)

echo.
echo Starting React development server...
echo Frontend will run on http://localhost:3000
echo.

call npm start

pause



