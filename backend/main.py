import requests
import firebase_admin
from firebase_admin import credentials, firestore
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ---------------- FASTAPI ----------------
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- FIREBASE ----------------
cred = credentials.Certificate("firebase-key.json")

if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)

db = firestore.client()


# ---------------- REQUEST MODEL ----------------
class ChatRequest(BaseModel):
    uid: str
    message: str
    date: str


# ---------------- HEALTH CHECK ----------------
@app.get("/")
def home():
    return {"message": "AI Therapist backend running"}


# ---------------- CHAT ----------------
@app.post("/chat")
def chat(req: ChatRequest):
    try:
        user_message = req.message
        uid = req.uid
        date = req.date

        print("Received:", user_message)

        # Save user message
        db.collection("chats") \
            .document(uid) \
            .collection("dates") \
            .document(date) \
            .collection("messages") \
            .add({
                "sender": "user",
                "text": user_message,
                "timestamp": firestore.SERVER_TIMESTAMP
            })

        prompt = f"""
You are a professional therapist.

Rules:
- Be empathetic
- Ask meaningful follow-up questions
- Be calm
- Keep replies short
- Understand emotions deeply

User: {user_message}
Therapist:
"""

        response = requests.post(
            "http://127.0.0.1:11434/api/generate",
            json={
                "model": "mistral",
                "prompt": prompt,
                "stream": False
            },
            timeout=60
        )

        print("Ollama status:", response.status_code)

        if response.status_code != 200:
            print("Ollama response:", response.text)
            raise Exception("Ollama failed")

        data = response.json()

        bot_reply = data.get("response", "").strip()

        if not bot_reply:
            raise Exception("Empty response")

        # Save bot message
        db.collection("chats") \
            .document(uid) \
            .collection("dates") \
            .document(date) \
            .collection("messages") \
            .add({
                "sender": "bot",
                "text": bot_reply,
                "timestamp": firestore.SERVER_TIMESTAMP
            })

        return {"reply": bot_reply}

    except Exception as e:
        print("BACKEND ERROR:", e)
        return {"reply": "I am having trouble connecting to the local AI model. Please check Ollama and try again."}
