"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { suggestions, useChat } from "./useChat";
import s from "./Chat.module.css";

// `theme` is a class that sets the --chat-* variables.
export default function Chat({ theme, label = "Ask my AI" }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const { messages, busy, slow, send } = useChat();
  const launcher = useRef(null);
  const input = useRef(null);
  const log = useRef(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, busy, slow, open]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  function submit(event) {
    event.preventDefault();
    if (busy) return;
    send(draft);
    setDraft("");
  }

  return (
    <div className={`${s.root} ${theme}`} onKeyDown={(event) => event.key === "Escape" && open && close()}>
      {open && (
        <section className={s.panel} role="dialog" aria-label="Chat with Viag, Ganesh's AI assistant">
          <header className={s.head}>
            <div>
              <p className={s.name}>Viag</p>
              <p>Ganesh&apos;s AI assistant</p>
            </div>
            <button type="button" onClick={close} aria-label="Close chat">
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          <div className={s.log} ref={log} role="log" aria-live="polite" tabIndex={0} aria-label="Conversation">
            {messages.map((message, index) => (
              <p key={index} className={s[message.role]}>
                {message.text}
              </p>
            ))}
            {busy && (
              <p className={s.wait}>{slow ? "Waking up the chat server. This can take a minute." : "Thinking"}</p>
            )}
            {messages.length === 1 && !busy && (
              <ul className={s.suggestions}>
                {suggestions.map((text) => (
                  <li key={text}>
                    <button type="button" onClick={() => send(text)}>
                      {text}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form className={s.form} onSubmit={submit}>
            <input
              ref={input}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Type a question"
              aria-label="Your question"
              maxLength={1000}
            />
            <button type="submit" disabled={busy || !draft.trim()} aria-label="Send question">
              <Send size={18} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      <button
        ref={launcher}
        type="button"
        className={s.launcher}
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
      >
        {open ? <X size={18} aria-hidden="true" /> : <MessageCircle size={18} aria-hidden="true" />}
        {open ? "Close chat" : label}
      </button>
    </div>
  );
}
