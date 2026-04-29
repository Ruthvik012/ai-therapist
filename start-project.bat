@echo off
cd /d "%~dp0"
echo Starting AI Therapist project...
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:3000
echo.
echo Make sure Ollama is running with:
echo   ollama serve
echo.
start "AI Therapist Backend" "%~dp0start-backend.bat"
timeout /t 3 /nobreak >nul
start "AI Therapist Frontend" "%~dp0start-frontend.bat"
echo Open http://localhost:3000 in your browser.
pause
