"use client";

import { useRef, useState } from "react";
import { links } from "@/content/portfolio";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// The backend sleeps when idle and can take about a minute to wake up.
const SLOW_AFTER_MS = 6000;
const GIVE_UP_AFTER_MS = 90000;

export const suggestions = [
  "Tell me about Ganesh's skills",
  "What projects has he built?",
  "What's his experience?",
  "How can I contact him?",
];

export function useChat() {
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hi, I'm Viag, Ganesh's AI assistant. Ask me about his skills, projects or experience." },
  ]);
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const sessionId = useRef(null);

  async function send(raw) {
    const text = raw.trim();
    if (!text || busy) return;

    sessionId.current ??= `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    setMessages((all) => [...all, { role: "user", text }]);
    setBusy(true);
    const slowTimer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, session_id: sessionId.current }),
        signal: AbortSignal.timeout(GIVE_UP_AFTER_MS),
      });
      if (!response.ok) throw new Error(`Chat API returned ${response.status}`);
      const data = await response.json();
      if (!data.response) throw new Error("Chat API returned no answer");
      setMessages((all) => [...all, { role: "bot", text: data.response }]);
    } catch {
      setMessages((all) => [
        ...all,
        {
          role: "error",
          text: `I can't answer right now. The chat server is asleep or offline. Try again in a minute, or email Ganesh at ${links.email}.`,
        },
      ]);
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      setBusy(false);
    }
  }

  return { messages, busy, slow, send };
}
