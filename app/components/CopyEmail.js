"use client";

import { useState } from "react";
import { links } from "@/content/portfolio";

export default function CopyEmail({ className }) {
  const [state, setState] = useState("idle"); // idle | copied | failed

  async function copy() {
    try {
      await navigator.clipboard.writeText(links.email);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  }

  return (
    <button type="button" className={className} onClick={copy}>
      <span aria-live="polite">
        {state === "idle" && "Copy email address"}
        {state === "copied" && "Email address copied"}
        {state === "failed" && links.email}
      </span>
    </button>
  );
}
