@echo off
echo ========================================
echo Starting ClearWork - Full Stack
echo ========================================
echo.
echo This will start both backend and frontend in separate windows.
echo.

start "ClearWork Backend" cmd /k "cd /d %~dp0 && run-backend.bat"
timeout /t 3 /nobreak > nul
start "ClearWork Frontend" cmd /k "cd /d %~dp0 && run-frontend.bat"

echo.
echo Both services are starting in separate windows.
echo Backend: http://localhost:8081
echo Frontend: http://localhost:3000
echo.
pause



