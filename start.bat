@echo off
echo Starting Instagram Post Generator...
echo.

REM Check if .env exists
if not exist "backend\.env" (
    echo Warning: backend\.env not found!
    echo Please copy backend\.env.example to backend\.env and add your API keys
    echo.
    pause
)

echo Starting backend server...
start "Instagram Generator Backend" cmd /k "cd backend && npm start"

timeout /t 3 /nobreak > nul

echo Starting frontend...
start "Instagram Generator Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo Application started!
echo Frontend: http://localhost:3000
echo Backend: http://localhost:3001
echo.
echo Close both terminal windows to stop the services
pause
