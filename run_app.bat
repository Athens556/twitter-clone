@echo off
echo Stopping existing Node.js processes...
taskkill /F /IM node.exe >nul 2>&1

echo Starting Backend...
start "Twitter Backend" cmd /k "cd backend && npm run dev"

echo Waiting for Backend to initialize...
timeout /t 5 >nul

echo Starting Frontend...
start "Twitter Frontend" cmd /k "cd frontend && npm run dev"

echo Twitter Clone started!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
pause
