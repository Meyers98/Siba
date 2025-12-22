@echo off
echo ===== INICIANDO FRONTEND =====

REM Ir a la carpeta frontend
cd /d %~dp0

REM Ejecutar React
npm start

pause
