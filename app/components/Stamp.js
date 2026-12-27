import s from "../style.module.css";

// A rubber stamp: words around the rim, one short line in the middle.
export default function Stamp({ id, top, bottom, middle, className = "" }) {
  return (
    <svg className={`${s.stamp} ${className}`} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <path id={`${id}-top`} d="M28 100a72 72 0 0 1 144 0" />
        <path id={`${id}-bottom`} d="M15 100a85 85 0 0 0 170 0" />
      </defs>
      <circle cx="100" cy="100" r="96" />
      <circle cx="100" cy="100" r="60" />
      <text>
        <textPath href={`#${id}-top`} startOffset="50%">
          {top}
        </textPath>
      </text>
      <text>
        <textPath href={`#${id}-bottom`} startOffset="50%">
          {bottom}
        </textPath>
      </text>
      <text x="100" y="112" data-middle>
        {middle}
      </text>
    </svg>
  );
}
