"use client";

import { useState } from "react";
import { links } from "@/content/portfolio";

const ENDPOINT = "https://api.web3forms.com/submit";
const ACCESS_KEY = "a6b6c25d-bfdd-4695-b793-2dc861f5e5d8";

export default function ContactForm({ className }) {
  const [state, setState] = useState("idle"); // idle | sending | sent | error

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setState("sending");
    try {
      const response = await fetch(ENDPOINT, { method: "POST", body: new FormData(form) });
      if (!response.ok) throw new Error(`Web3Forms returned ${response.status}`);
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  return (
    <form className={className} onSubmit={submit}>
      <input type="hidden" name="access_key" value={ACCESS_KEY} />
      <label>
        <span>Name</span>
        <input type="text" name="Name" autoComplete="name" required />
      </label>
      <label>
        <span>Email</span>
        <input type="email" name="Email" autoComplete="email" required />
      </label>
      <label>
        <span>Message</span>
        <textarea name="Message" rows={5} required />
      </label>
      <button type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Sending" : "Send message"}
      </button>
      <p role="status" data-state={state}>
        {state === "sent" && "Message sent. I will reply by email."}
        {state === "error" && (
          <>
            Your message was not sent. Try again, or email me at <a href={`mailto:${links.email}`}>{links.email}</a>.
          </>
        )}
      </p>
    </form>
  );
}
