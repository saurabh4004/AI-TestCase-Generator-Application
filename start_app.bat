@echo off
echo Starting Local AI Test Generator System...
echo =========================================

REM 1. Check if Ollama is running
curl -s http://localhost:11434/api/tags >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Starting Ollama Service...
    start "Ollama Service" ollama serve
    timeout /t 5 >nul
) else (
    echo [INFO] Ollama is already running.
)

REM 2. Start the Production Frontend
echo [INFO] Starting Frontend (Production Mode)...
echo The application will open at http://localhost:4173 automatically.
cd client
start http://localhost:4173
npm run preview
