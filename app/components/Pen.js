import { keyPoints } from "../site";
import s from "../style.module.css";

const pattern = new RegExp(`(${keyPoints.map((p) => p.replace(/[.+]/g, "\\$&")).join("|")})`);

// Underlines the key points inside a piece of copy.
export function Marked({ children }) {
  return children.split(pattern).map((part, i) =>
    i % 2 ? (
      <mark key={i} className={s.mark} data-ink>
        {part}
      </mark>
    ) : (
      part
    )
  );
}

// Draws a loose pen circle around something short.
export function Ring({ children, className = "", ...rest }) {
  return (
    <span className={`${s.ring} ${className}`} {...rest}>
      {children}
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d="M16 9C40-1 88 0 96 14c6 13-16 22-47 23C20 38 1 31 3 19 5 7 36 1 68 4" />
      </svg>
    </span>
  );
}
