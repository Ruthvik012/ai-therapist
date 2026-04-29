@echo off
cd /d "%~dp0frontend"
echo Starting AI Therapist frontend on http://localhost:3000
echo Keep this window open while using the app.
echo.
"C:\Program Files\nodejs\npm.cmd" start
echo.
echo Frontend stopped. Check the message above for the reason.
pause
