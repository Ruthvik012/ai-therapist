# How to Run This Project

This project has two parts:

- `backend`: FastAPI server on `http://localhost:8000`
- `frontend`: React app on `http://localhost:3000`

The chat flow also expects Ollama to be running locally at `http://127.0.0.1:11434` with the `mistral` model available.

## 1. Start Ollama

Open a terminal and make sure Ollama is running.

```powershell
ollama serve
```

If the `mistral` model is not installed yet, run:

```powershell
ollama pull mistral
```

## 2. Start the Backend

Open a new terminal:

```powershell
cd C:\Users\ADMIN\Desktop\ai-therapist\backend
.\venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Or double-click:

```text
start-backend.bat
```

Check that it is working:

```powershell
Invoke-RestMethod http://localhost:8000/
```

Expected response:

```text
AI Therapist backend running
```

## 3. Start the Frontend

Open another new terminal:

```powershell
cd C:\Users\ADMIN\Desktop\ai-therapist\frontend
& "C:\Program Files\nodejs\npm.cmd" start
```

Or double-click:

```text
start-frontend.bat
```

Then open:

```text
http://localhost:3000
```

## One-Click Start

You can also double-click this file from the project folder:

```text
start-project.bat
```

It opens the backend and frontend in separate windows. Keep both windows open while using the app.

## Notes

- Use `npm.cmd start` on Windows PowerShell. Running `npm start` may fail if PowerShell script execution is disabled.
- The frontend sends chat requests to `http://localhost:8000/chat`.
- If port `8000` is already in use, stop the other process before starting the backend.
- If the backend starts but chat replies with `sleeping...`, check that Ollama is running and that the `mistral` model is installed.
- If the backend window closes, run `start-backend.bat` directly. The window will stay open and show the exact error.
- If you see `only one usage of each socket address`, the backend is already running on port `8000`. Do not start it twice.
