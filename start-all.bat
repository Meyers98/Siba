@echo off
echo ===== INICIANDO PROYECTO SIBAYA =====

REM Backend
start cmd /k "cd backend && call venv\Scripts\activate && uvicorn server:app --reload --port 8001"

REM Esperar un poco
timeout /t 5

REM Frontend
start cmd /k "cd frontend && npm start"

echo ===== PROYECTO EN EJECUCION =====
pause
