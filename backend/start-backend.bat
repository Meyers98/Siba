@echo off
echo ===== INICIANDO BACKEND =====

REM Ir a la carpeta backend
cd /d %~dp0

REM Activar entorno virtual
call venv\Scripts\activate

REM Ejecutar FastAPI
uvicorn server:app --reload --port 8001

pause
