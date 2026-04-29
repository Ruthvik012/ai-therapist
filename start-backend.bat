@echo off
cd /d "%~dp0backend"
echo Starting AI Therapist backend on http://localhost:8000
echo Keep this window open while using the app.
echo.
venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
echo.
echo Backend stopped. Check the message above for the reason.
pause
