# Product Requirements Document: AI Therapist

## 1. Product Summary

AI Therapist is a web-based emotional support chat application. Users sign in with Google, write about how they feel, and receive short, empathetic responses from a locally running AI model through Ollama. The app stores each user's chat history by date using Firebase Firestore.

## 2. Problem Statement

Many people want a simple private space to express feelings, reflect on problems, and receive calming follow-up questions. Existing chatbot tools can be too broad, require internet-hosted AI APIs, or do not organize conversations by day. This project provides a focused chat experience with local AI generation and daily history.

## 3. Goals

- Provide a clean AI therapist-style chat interface.
- Allow Google sign-in for user identity.
- Save user and bot messages by user and date.
- Let users view previous chat history.
- Use a local Ollama model instead of a paid external model API.
- Keep responses short, calm, and empathetic.
- Make the app easy to run locally on Windows.

## 4. Non-Goals

- This app is not a replacement for a licensed therapist.
- This app should not diagnose medical or mental health conditions.
- This app should not handle emergencies without directing users to real help.
- This app does not currently support multiple AI models from the UI.
- This app does not currently support production deployment.

## 5. Target Users

Primary users:

- Students or individuals who want a private reflection chat.
- Developers testing local AI chatbot workflows.
- Demo users reviewing a mental wellness assistant concept.

Admin or developer users:

- Project owner maintaining the Firebase setup.
- Developer running the backend, frontend, and Ollama locally.

## 6. User Personas

### Persona 1: Daily Reflection User

The user wants to talk about stress, worries, or emotional confusion. They expect a gentle reply and a question that helps them think.

Needs:

- Simple login.
- Fast chat input.
- Calm interface.
- Saved history.

### Persona 2: Developer Demo User

The user wants to run and demonstrate an AI chat app locally.

Needs:

- Clear setup instructions.
- Backend health check.
- Easy scripts for frontend/backend.
- Local model support.

## 7. Current Features

### Google Sign-In

Users sign in through Firebase Authentication with Google popup login.

Acceptance criteria:

- User can click `Sign in with Google`.
- User profile information is stored in Firestore.
- Logged-in user sees the chat interface.

### Chat Interface

Users can type messages and receive AI responses.

Acceptance criteria:

- User can send a message with Enter or the send button.
- User message appears immediately.
- A temporary `typing...` message appears.
- AI reply replaces the temporary message.

### Local AI Response

Backend calls Ollama `mistral` locally.

Acceptance criteria:

- Backend sends prompt to `http://127.0.0.1:11434/api/generate`.
- Backend uses `mistral`.
- Backend returns a reply to frontend.
- Backend handles model failure with a clear fallback message.

### Firestore Chat Storage

Messages are stored by user and date.

Acceptance criteria:

- User messages are saved.
- Bot messages are saved.
- Messages are ordered by timestamp.
- Previous dates can be loaded from history.

### Chat History

Users can open a side panel and select a date.

Acceptance criteria:

- Today appears in history.
- Dates are sorted newest first.
- Selecting a date loads messages from that date.
- Older chats are read-only.

### Profile Panel

Users can open their profile panel and logout.

Acceptance criteria:

- User profile image appears in the top bar.
- Clicking profile image opens profile panel.
- Logout signs out the user and clears local chat state.

## 8. User Stories

### Authentication

As a user, I want to sign in with Google so my chats are saved under my account.

As a user, I want to log out so another person cannot access my chat on the same computer.

### Chat

As a user, I want to type what I am feeling so I can receive a supportive response.

As a user, I want the assistant to ask meaningful follow-up questions so I can reflect more deeply.

As a user, I want a visible loading state so I know the app is working.

### History

As a user, I want to view previous chats by date so I can reflect on past conversations.

As a user, I want old chats to be read-only so historical records are not accidentally changed.

### Developer Setup

As a developer, I want clear run scripts so I can start the frontend and backend easily.

As a developer, I want a backend health check so I can confirm the server is running.

## 9. Functional Requirements

### Frontend

- Must render login screen when no user is signed in.
- Must authenticate with Firebase Google provider.
- Must save user profile details to Firestore.
- Must render chat UI after login.
- Must send chat request to backend `/chat`.
- Must display AI response.
- Must load chat dates from Firestore.
- Must load messages for selected dates.
- Must disable input for old dates.
- Must allow logout.

### Backend

- Must expose `GET /` health endpoint.
- Must expose `POST /chat`.
- Must validate `uid`, `message`, and `date`.
- Must save user messages to Firestore.
- Must call Ollama with a therapist prompt.
- Must save bot replies to Firestore.
- Must return JSON response to frontend.
- Must handle Ollama errors gracefully.

### Data

- Must store users under `users/{uid}`.
- Must store chats under `chats/{uid}/dates/{date}/messages/{messageId}`.
- Must include `sender`, `text`, and `timestamp` for each message.

## 10. Non-Functional Requirements

### Performance

- Frontend should respond instantly when a user sends a message.
- Backend should allow up to 60 seconds for local model response.
- Chat history should load quickly for normal daily use.

### Reliability

- Backend should not crash when Ollama fails.
- Frontend should show a fallback message when backend or model fails.
- Run scripts should keep terminal windows open so errors are visible.

### Privacy

- Firebase service account key must not be committed to GitHub.
- Chat data should be protected by Firebase security rules.
- User should be informed that chats are stored in Firestore.

### Safety

- The app should clearly state that it is not a licensed therapist.
- For medical emergencies, self-harm, or crisis situations, the app should direct users to emergency services or crisis support.
- The AI should avoid diagnosis and encourage professional help when appropriate.

## 11. API Specification

### `GET /`

Purpose:

Check whether backend is running.

Response:

```json
{
  "message": "AI Therapist backend running"
}
```

### `POST /chat`

Purpose:

Send a user message and receive an AI therapist response.

Request:

```json
{
  "uid": "firebase-user-id",
  "message": "I feel stressed",
  "date": "2026-04-29"
}
```

Success response:

```json
{
  "reply": "That sounds stressful. What part of it feels hardest right now?"
}
```

Fallback response:

```json
{
  "reply": "I am having trouble connecting to the local AI model. Please check Ollama and try again."
}
```

## 12. Data Model

### User Document

Path:

```text
users/{uid}
```

Fields:

- `name`: display name from Google.
- `email`: email from Google.
- `photoURL`: profile image URL.
- `createdAt`: creation date.

### Message Document

Path:

```text
chats/{uid}/dates/{date}/messages/{messageId}
```

Fields:

- `sender`: `user` or `bot`.
- `text`: message text.
- `timestamp`: Firestore server timestamp.

## 13. Technical Architecture

```text
React frontend
  -> Firebase Auth
  -> Firestore for history reads
  -> FastAPI backend /chat
      -> Firestore for writes
      -> Ollama local API
          -> mistral model
```

Technology stack:

- React 18
- Firebase Auth
- Firebase Firestore
- FastAPI
- Firebase Admin SDK
- Ollama
- Mistral local model

## 14. Setup Requirements

Developer machine must have:

- Node.js
- Python virtual environment with backend dependencies
- Ollama
- `mistral` model installed
- Firebase project
- `backend/firebase-key.json`

Run commands are documented in `RUNNING.md`.

## 15. Risks and Mitigations

### Risk: Ollama is not running

Impact:

Chat returns fallback response.

Mitigation:

Add startup checks or a visible model status indicator.

### Risk: Port 8000 already in use

Impact:

Backend cannot start twice.

Mitigation:

Use health check before starting backend. Show clear documentation.

### Risk: Firebase key exposure

Impact:

Service account could be misused.

Mitigation:

Keep `backend/firebase-key.json` in `.gitignore`.

### Risk: AI gives unsafe mental health advice

Impact:

User may receive inappropriate guidance.

Mitigation:

Add safety prompt rules, crisis handling, disclaimers, and escalation guidance.

## 16. Future Improvements

- Add visible safety disclaimer before chat.
- Add crisis/self-harm detection and emergency guidance.
- Add backend endpoint to check Ollama status.
- Move frontend Firebase config into environment variables.
- Add `.env` support for model name and backend URL.
- Add loading spinner instead of plain `typing...`.
- Add delete chat history feature.
- Add export chat feature.
- Add production deployment plan.
- Add automated tests for backend `/chat`.
- Add Firestore security rules documentation.

## 17. Success Metrics

- User can sign in successfully.
- User can send a message and receive a reply.
- Chat history is saved and reloadable.
- Backend health endpoint returns success.
- App can run locally using documented steps.
- No private Firebase service account key is pushed to GitHub.
