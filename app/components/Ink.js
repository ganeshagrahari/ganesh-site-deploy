"use client";

import { useEffect } from "react";

// Lets the pen marks and covers wait until they are on screen. Without JS, or with reduced
// motion, data-motion is never set and everything is simply drawn already.
export default function Ink() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.dataset.motion = "";
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          target.dataset.seen = "";
          observer.unobserve(target);
        }),
      { rootMargin: "0px 0px -12% 0px" }
    );
    document.querySelectorAll("[data-ink]").forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      delete document.documentElement.dataset.motion;
    };
  }, []);
  return null;
}
