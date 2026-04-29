# AI Therapist Code Walkthrough

This document explains how the project code is used, how the frontend and backend connect, and what each important file does.

## Project Overview

AI Therapist is a local AI chat application. A user signs in with Google, sends a message, and receives a short therapist-style response from a local Ollama `mistral` model. Chat messages are saved in Firebase Firestore by user and date.

## Folder Structure

```text
ai-therapist/
  backend/
    main.py
    firebase-key.json        local only, not pushed to GitHub
    requirements.txt
  frontend/
    public/
    src/
      App.js
      Login.js
      firebase.js
      index.js
      styles/global.css
    package.json
  docs/
    CODE_WALKTHROUGH.md
    PRD.md
  RUNNING.md
  start-project.bat
  start-backend.bat
  start-frontend.bat
```

## Runtime Services

The project needs three services:

- Frontend React app: `http://localhost:3000`
- Backend FastAPI app: `http://localhost:8000`
- Ollama model server: `http://127.0.0.1:11434`

The frontend sends chat messages to the backend. The backend sends prompts to Ollama and stores messages in Firebase Firestore.

## Frontend Code

### `frontend/src/App.js`

This is the main React application.

Main responsibilities:

- Shows Google login when no user is logged in.
- Stores the logged-in user in React state.
- Loads chat dates from Firebase.
- Loads chat messages for a selected date.
- Sends the current user message to the backend.
- Shows bot replies in the chat UI.
- Opens and closes the history side panel.
- Opens and closes the profile side panel.
- Logs the user out.

Important React state:

```js
const [user, setUser] = useState(null);
const [messages, setMessages] = useState([]);
const [input, setInput] = useState("");
const [chatDates, setChatDates] = useState([]);
const [selectedDate, setSelectedDate] = useState("");
const [readOnlyChat, setReadOnlyChat] = useState(false);
```

How login works:

1. User clicks `Sign in with Google`.
2. `handleLogin()` runs.
3. Firebase opens a Google popup.
4. User data is saved into Firestore under `users/{uid}`.
5. React updates `user`, which changes the screen from login to chat.

How chat history works:

1. After login, `useEffect()` loads today's chat.
2. `loadChatDates(uid)` reads available date documents from Firestore.
3. `loadSpecificChat(date)` loads messages for that date.
4. Old dates become read-only so the user can view history without editing it.

How sending a message works:

1. User types text and presses Enter or the send button.
2. `sendMessage()` adds the user message to the UI immediately.
3. A temporary `typing...` bot message appears.
4. The frontend sends a POST request to `http://localhost:8000/chat`.
5. The backend returns `{ "reply": "..." }`.
6. The temporary `typing...` message is replaced with the AI reply.

Backend request body:

```json
{
  "uid": "firebase-user-id",
  "message": "user message text",
  "date": "2026-04-29"
}
```

### `frontend/src/firebase.js`

This file configures Firebase for the frontend.

It exports:

- `auth`: Firebase Authentication instance.
- `provider`: Google login provider.
- `db`: Firestore database instance.

The frontend uses Firebase Authentication for Google login and Firestore for reading chat history.

### `frontend/src/Login.js`

This is a small login component. The current app mostly handles login directly in `App.js`, so this file is not central to the current flow. It can be reused later if login is separated into its own screen.

### `frontend/src/styles/global.css`

This file controls the visual design of the app, including:

- Login screen
- Chat layout
- Message bubbles
- Top bar
- Side history panel
- Profile panel
- Buttons and input area

## Backend Code

### `backend/main.py`

This is the FastAPI backend.

Main responsibilities:

- Starts a FastAPI server.
- Enables CORS so the React frontend can call it.
- Connects to Firebase Admin using `firebase-key.json`.
- Exposes a health check route.
- Exposes a `/chat` route.
- Saves user messages to Firestore.
- Sends the prompt to Ollama.
- Saves bot replies to Firestore.
- Returns the bot reply to the frontend.

### Health Check Route

```py
@app.get("/")
def home():
    return {"message": "AI Therapist backend running"}
```

Used to check whether the backend is active:

```powershell
Invoke-RestMethod http://localhost:8000/
```

### Chat Route

```py
@app.post("/chat")
def chat(req: ChatRequest):
```

The route accepts:

```py
class ChatRequest(BaseModel):
    uid: str
    message: str
    date: str
```

Processing steps:

1. Read `uid`, `message`, and `date` from the request.
2. Save the user message to Firestore.
3. Build a therapist-style prompt.
4. Send the prompt to Ollama at `http://127.0.0.1:11434/api/generate`.
5. Read the generated response.
6. Save the bot reply to Firestore.
7. Return the reply to the frontend.

Ollama request:

```py
response = requests.post(
    "http://127.0.0.1:11434/api/generate",
    json={
        "model": "mistral",
        "prompt": prompt,
        "stream": False
    },
    timeout=60
)
```

The timeout is `60` seconds because local model responses can take longer than normal API calls.

## Firebase Data Model

### Users

```text
users/{uid}
```

Example fields:

```json
{
  "name": "User Name",
  "email": "user@example.com",
  "photoURL": "https://...",
  "createdAt": "timestamp"
}
```

### Chats

```text
chats/{uid}/dates/{date}/messages/{messageId}
```

Example message:

```json
{
  "sender": "user",
  "text": "I feel stressed today",
  "timestamp": "server timestamp"
}
```

Bot messages use:

```json
{
  "sender": "bot",
  "text": "That sounds difficult. What feels heaviest right now?",
  "timestamp": "server timestamp"
}
```

## Full Chat Flow

```text
User
  -> React frontend
  -> Firebase Auth confirms login
  -> User sends message
  -> React POSTs to FastAPI /chat
  -> FastAPI saves user message in Firestore
  -> FastAPI calls Ollama mistral model
  -> Ollama returns therapist-style reply
  -> FastAPI saves bot reply in Firestore
  -> FastAPI returns reply to React
  -> React displays reply in chat
```

## Running the Project

Use the guide in `RUNNING.md`.

Quick version:

1. Start Ollama:

```powershell
ollama serve
```

2. Start backend:

```powershell
cd C:\Users\ADMIN\Desktop\ai-therapist\backend
.\venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

3. Start frontend:

```powershell
cd C:\Users\ADMIN\Desktop\ai-therapist\frontend
& "C:\Program Files\nodejs\npm.cmd" start
```

4. Open:

```text
http://localhost:3000
```

## Common Problems

### Backend says port 8000 is already in use

This means the backend is already running. Do not start it twice.

Check:

```powershell
Invoke-RestMethod http://localhost:8000/
```

### Chat says sleeping or connection error

This usually means Ollama is not ready or the local model failed.

Check:

```powershell
ollama list
ollama run mistral
```

### PowerShell blocks npm

Use:

```powershell
& "C:\Program Files\nodejs\npm.cmd" start
```

instead of:

```powershell
npm start
```

## Security Notes

- `backend/firebase-key.json` is a private service account key.
- It must stay local and must not be pushed to GitHub.
- The frontend Firebase config is public-facing Firebase app config, but Firestore rules still need to be secure.
- The app is not a medical device and should include a visible safety disclaimer before real use.
