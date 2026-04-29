import React from "react";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "./firebase";

export default function Login({ setUser }) {
  const login = async () => {
    const result = await signInWithPopup(auth, provider);
    setUser(result.user);
  };

  return (
    <div className="login-page">
      <h1 className="title">AI Therapist</h1>
      <button className="neon-btn" onClick={login}>
        Sign in with Google
      </button>
    </div>
  );
}