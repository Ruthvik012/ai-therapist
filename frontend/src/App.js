import "./styles/global.css";
import { motion, AnimatePresence } from "framer-motion";
import { signInWithPopup, signOut } from "firebase/auth";
import { auth, provider, db } from "./firebase";

import {
  doc,
  setDoc,
  collection,
  getDocs,
  query,
  orderBy
} from "firebase/firestore";

import { useState, useEffect } from "react";

export default function App() {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [chatDates, setChatDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [readOnlyChat, setReadOnlyChat] = useState(false);

  // ---------------- TODAY DATE ----------------
  const getTodayDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  // ---------------- DEFAULT CHAT ----------------
  const defaultBotMessage = [
    {
      text: "Hello 👋 I’m your AI therapist.",
      sender: "bot"
    }
  ];

  // ---------------- LOGIN ----------------
  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const loggedUser = result.user;

      await setDoc(doc(db, "users", loggedUser.uid), {
        name: loggedUser.displayName,
        email: loggedUser.email,
        photoURL: loggedUser.photoURL || "",
        createdAt: new Date()
      });

      setUser(loggedUser);

    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- LOAD HISTORY DATES ----------------
  const loadChatDates = async (uid) => {
    try {
      const datesRef = collection(
        db,
        "chats",
        uid,
        "dates"
      );

      const snapshot = await getDocs(datesRef);

      let dates = snapshot.docs.map((doc) => doc.id);

      const today = getTodayDate();

      // Always show today
      if (!dates.includes(today)) {
        dates.push(today);
      }

      dates.sort().reverse();

      setChatDates(dates);

    } catch (err) {
      console.log(err);

      setChatDates([getTodayDate()]);
    }
  };

  // ---------------- LOAD SPECIFIC CHAT ----------------
  const loadSpecificChat = async (date) => {
    try {
      const messagesRef = collection(
        db,
        "chats",
        user.uid,
        "dates",
        date,
        "messages"
      );

      const q = query(
        messagesRef,
        orderBy("timestamp")
      );

      const snapshot = await getDocs(q);

      let loadedMessages = snapshot.docs.map((doc) => ({
        text: doc.data().text,
        sender: doc.data().sender
      }));

      if (loadedMessages.length === 0) {
        loadedMessages = defaultBotMessage;
      }

      setMessages(loadedMessages);
      setSelectedDate(date);

      setReadOnlyChat(date !== getTodayDate());

      setMenuOpen(false);

    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- AUTO LOAD TODAY ----------------
  useEffect(() => {
    if (user) {
      const today = getTodayDate();

      setSelectedDate(today);

      loadChatDates(user.uid);
      loadSpecificChat(today);
    }
  }, [user]);

  // ---------------- LOGOUT ----------------
  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setProfileOpen(false);

    setMessages([]);
    setChatDates([]);
  };

  // ---------------- SEND MESSAGE ----------------
  const sendMessage = async () => {
    if (!input.trim() || readOnlyChat) return;

    const userText = input;

    const userMsg = {
      text: userText,
      sender: "user"
    };

    const typingMsg = {
      text: "typing...",
      sender: "bot",
      status: "loading"
    };

    setMessages((prev) => [...prev, userMsg, typingMsg]);
    setInput("");

    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          uid: user.uid,
          message: userText,
          date: selectedDate || getTodayDate()
        })
      });

      const data = await res.json();

      setMessages((prev) => {
        const updated = [...prev];

        updated[updated.length - 1] = {
          text:
            data.reply && data.reply !== "sleeping..."
              ? data.reply
              : "sleeping...",
          sender: "bot",
          status:
            data.reply && data.reply !== "sleeping..."
              ? ""
              : "error"
        };

        return updated;
      });

      loadChatDates(user.uid);

    } catch (err) {
      console.log(err);

      setMessages((prev) => {
        const updated = [...prev];

        updated[updated.length - 1] = {
          text: "sleeping...",
          sender: "bot",
          status: "error"
        };

        return updated;
      });
    }
  };

  return (
    <div className="app">
      <div className="bg-layer"></div>

      <div className="main-frame">

        {!user ? (
          <div className="login-container">
            <h1 className="login-title">AI Therapist</h1>

            <button
              className="google-btn"
              onClick={handleLogin}
            >
              <img
                src="https://cdn-icons-png.flaticon.com/512/281/281764.png"
                alt="google"
              />
              Sign in with Google
            </button>
          </div>
        ) : (
          <div className="chat-ui">

            {/* TOP BAR */}
            <div className="top-bar">
              <div
                className="menu"
                onClick={() => setMenuOpen(true)}
              >
                ☰
              </div>

              <div className="title">
                AI Therapist
              </div>

              <img
                className="dp"
                src={
                  user.photoURL ||
                  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                }
                alt="dp"
                onClick={() => setProfileOpen(true)}
              />
            </div>

            {/* CHAT */}
            <div className="chat-area">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`message ${msg.sender} ${
                    msg.status ? "dull" : ""
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>

            {/* INPUT */}
            <div className="input-bar">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  readOnlyChat
                    ? "Old chats are read only"
                    : "Type..."
                }
                disabled={readOnlyChat}
                onKeyDown={(e) =>
                  e.key === "Enter" && sendMessage()
                }
              />

              <button
                onClick={sendMessage}
                disabled={readOnlyChat}
              >
                ➤
              </button>
            </div>
          </div>
        )}

        {/* LEFT HISTORY PANEL */}
        <AnimatePresence>
          {menuOpen && (
            <>
              <motion.div
                className="overlay"
                onClick={() => setMenuOpen(false)}
              />

              <motion.div
                className="side-panel"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
              >
                <div className="panel-header">
                  <span>Chat History</span>

                  <button
                    onClick={() => setMenuOpen(false)}
                  >
                    ✕
                  </button>
                </div>

                <div className="panel-content">
                  {chatDates.map((date) => (
                    <div
                      key={date}
                      className="history-item"
                      onClick={() =>
                        loadSpecificChat(date)
                      }
                    >
                      {date === getTodayDate()
                        ? `${date} (Today)`
                        : date}
                    </div>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* RIGHT PROFILE PANEL */}
        <AnimatePresence>
          {profileOpen && (
            <>
              <motion.div
                className="overlay"
                onClick={() =>
                  setProfileOpen(false)
                }
              />

              <motion.div
                className="right-panel"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
              >
                <button
                  className="close-btn"
                  onClick={() =>
                    setProfileOpen(false)
                  }
                >
                  ✕
                </button>

                <div className="profile-content">
                  <img
                    className="profile-dp"
                    src={
                      user.photoURL ||
                      "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                    }
                    alt="dp"
                  />

                  <h2>{user.displayName}</h2>

                  <button
                    className="logout-btn"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}