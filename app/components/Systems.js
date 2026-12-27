"use client";

import { useEffect, useRef, useState } from "react";
import c from "./systems.module.css";

/*
 * Small working models of the four projects.
 * A script is a list of frames. `at` says which nodes are active, `say` is the caption.
 * `start` runs when the model comes on screen and ends on a frame that waits for the visitor.
 */
const scripts = {
  "agent-service": {
    heading: "You are the approver",
    label: "An admin request goes to an orchestrator, then to search and email agents, then waits for human approval.",
    start: [
      { at: ["request"], say: "An admin asks for a campaign." },
      { at: ["plan"], say: "The orchestrator splits the work." },
      { at: ["search", "email"], say: "The search and email agents do their parts." },
      { at: ["door"], say: "Nothing is sent until a person approves it. Your call." },
    ],
    choices: [
      ["Approve", [{ at: ["sent"], mode: "open", say: "Approved. The crash-safe queue sends the campaign." }]],
      ["Reject", [{ at: ["door"], mode: "shut", say: "Rejected. Nothing was sent." }]],
    ],
  },
  orgbrain: {
    heading: "You judge the search results",
    label: "A question goes to keyword and vector search, then a corrective check picks one of three routes.",
    start: [
      { at: ["question"], say: "A question comes in." },
      { at: ["search"], say: "Keyword and vector search run together." },
      { at: ["check"], say: "The check decides what to do with the results. How good are they?" },
    ],
    choices: [
      ["Strong", [{ at: ["answer"], say: "Good enough to use. It answers directly." }]],
      [
        "Weak",
        [
          { at: ["retry"], say: "Too weak to trust. It searches again." },
          { at: ["turn"], say: "Too weak to trust. It searches again.", ms: 450 },
          { at: ["search"], say: "Keyword and vector search run once more." },
          { at: ["check"], say: "The new results are checked too." },
          { at: ["answer"], say: "Better this time. Now it answers." },
        ],
      ],
      ["No use", [{ at: ["person"], say: "It does not guess. A person or a web search takes over." }]],
    ],
  },
  interviews: {
    heading: "Run an interview",
    label: "A candidate talks to Azure OpenAI Realtime over a live session, which leaves three records.",
    start: [{ mode: "live", say: "The interview runs live over WebSockets." }],
    choices: [
      ["End the interview", [{ mode: "ended", say: "It leaves a recording, a transcript and a feedback report." }]],
      ["Start another", [{ mode: "live", say: "The interview runs live over WebSockets." }]],
    ],
  },
  miit: {
    heading: "Group the students",
    label: "Dots that stand for student profiles, sorted into three groups by k-means.",
    start: [{ round: -1, say: "Each dot is a student profile. This data is made up." }],
    choices: [
      ["Group similar students", null], // filled in below, once the rounds are known
      ["Clear the groups", [{ round: -1, say: "Each dot is a student profile. This data is made up." }]],
    ],
  },
};

/* Boxes and arrows */
const boards = {
  "agent-service": {
    nodes: {
      request: [200, 24, "Admin request"],
      plan: [200, 82, "Orchestrator"],
      search: [104, 142, "Search agent"],
      email: [296, 142, "Email agent"],
      door: [200, 208, ""],
      sent: [200, 274, "Campaign sent"],
    },
    edges: ["M200 24V82", "M200 82L104 142", "M200 82L296 142", "M104 142L200 208", "M296 142L200 208", "M200 208V274"],
    door: true,
  },
  orgbrain: {
    nodes: {
      question: [176, 24, "Question"],
      search: [176, 88, "Keyword and vector search"],
      check: [130, 160, "Corrective check"],
      retry: [330, 160, "Retrieve again"],
      turn: [330, 88],
      answer: [66, 262, "Direct answer"],
      person: [278, 262, "Person or web search"],
    },
    edges: ["M176 24V88", "M176 88L130 160", "M130 160H330V88H176", "M130 160L66 262", "M130 160L278 262"],
  },
};

const width = (label) => label.length * 6.9 + 24;

function Board({ nodes, edges, door, frame, lit }) {
  const [a, b = a] = frame.at;
  return (
    <>
      {edges.map((d) => (
        <path key={d} d={d} className={c.edge} />
      ))}
      {[a, b].map((id, i) => (
        <circle key={i} r="7" className={c.token} style={{ transform: `translate(${nodes[id][0]}px, ${nodes[id][1]}px)` }} />
      ))}
      {Object.entries(nodes).map(
        ([id, [x, y, label]]) =>
          label && (
            <g key={id} className={c.node} data-lit={lit.has(id) || undefined}>
              <rect x={x - width(label) / 2} y={y - 15} width={width(label)} height="30" />
              <text x={x} y={y + 4.5}>
                {label}
              </text>
            </g>
          )
      )}
      {door && (
        <g className={c.door} data-mode={frame.mode} data-lit={frame.at[0] === "door" || undefined}>
          <g>
            <rect x="136" y="192" width="64" height="32" />
            <text x="168" y="212.5">
              Human
            </text>
          </g>
          <g>
            <rect x="200" y="192" width="72" height="32" />
            <text x="236" y="212.5">
              approval
            </text>
          </g>
          <path pathLength="1" className={c.cross} d="M128 186L280 230M280 186L128 230" />
        </g>
      )}
    </>
  );
}

/* A live voice session that turns into three documents */
const bars = Array.from({ length: 45 }, (_, i) => {
  const swell = Math.sin((i / 44) * Math.PI) * 0.65 + 0.2;
  return { x: 24 + i * 8, h: Math.round(swell * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7))) * 96), wait: -((i * 37) % 90) / 60 };
});
const records = [
  ["Recording", "M12 38v-8M20 44V24M28 40V28M36 48V20M44 42V26M52 38v-8M60 36v-4"],
  ["Transcript", "M12 18h50M12 28h38M12 38h46M12 48h26"],
  ["Feedback report", "M12 20l5 5 8-10M34 20h28M12 40l5 5 8-10M34 40h20"],
];

function Voice({ frame }) {
  return (
    <g className={c.voice} data-mode={frame.mode}>
      <path d="M100 24H220" className={c.edge} />
      {[
        [62, "Candidate"],
        [290, "Azure OpenAI Realtime"],
      ].map(([x, label]) => (
        <g key={label} className={c.node} data-lit={frame.mode === "live" || undefined}>
          <rect x={x - width(label) / 2} y="9" width={width(label)} height="30" />
          <text x={x} y="28.5">
            {label}
          </text>
        </g>
      ))}
      <g className={c.wave}>
        {bars.map(({ x, h, wait }) => (
          <rect key={x} x={x - 2} y={120 - h / 2} width="4" height={h} style={{ animationDelay: `${wait}s` }} />
        ))}
      </g>
      {records.map(([label, d], i) => (
        <g key={label} className={c.record} style={{ transitionDelay: `${i * 90}ms` }}>
          <g transform={`translate(${28 + i * 134} 196)`}>
            <rect width="76" height="64" />
            <path d={d} />
            <text x="38" y="84">
              {label}
            </text>
          </g>
        </g>
      ))}
    </g>
  );
}

/* Real k-means on 45 made-up points, run once when the file loads */
const students = (() => {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const middles = [[104, 94], [294, 92], [204, 212]];
  return Array.from({ length: 45 }, (_, i) => {
    const [x, y] = middles[i % 3];
    const angle = random() * Math.PI * 2;
    const reach = Math.sqrt(random()) * 84;
    return [Math.round(x + Math.cos(angle) * reach * 1.1), Math.round(y + Math.sin(angle) * reach * 0.95)];
  });
})();

const rounds = (() => {
  let centers = [[176, 40], [214, 66], [236, 40]];
  const out = [];
  for (let n = 0; n < 12; n++) {
    const groups = students.map(([x, y]) => {
      const far = centers.map(([cx, cy]) => (x - cx) ** 2 + (y - cy) ** 2);
      return far.indexOf(Math.min(...far));
    });
    if (out.length && groups.every((g, i) => g === out.at(-1).groups[i])) break;
    out.push({ centers, groups });
    centers = centers.map((old, k) => {
      const own = students.filter((_, i) => groups[i] === k);
      return own.length ? [0, 1].map((axis) => Math.round(own.reduce((sum, p) => sum + p[axis], 0) / own.length)) : old;
    });
  }
  return out;
})();

scripts.miit.choices[0][1] = rounds.map((_, round) => ({
  round,
  ms: 700,
  say:
    round < rounds.length - 1
      ? `Round ${round + 1}. Each dot joins its nearest center, then the centers move.`
      : `Settled after ${rounds.length} rounds. Similar students are now together.`,
}));

function Groups({ frame }) {
  const { centers, groups } = rounds[Math.max(frame.round, 0)];
  const on = frame.round >= 0;
  return (
    <g className={c.groups} data-on={on || undefined}>
      {on &&
        students.map(([x, y], i) => (
          <line key={`${frame.round}-${i}`} x1={x} y1={y} x2={centers[groups[i]][0]} y2={centers[groups[i]][1]} />
        ))}
      {students.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5.5" data-group={on ? groups[i] : undefined} />
      ))}
      {centers.map(([x, y], i) => (
        <path key={i} d="M-9 0H9M0-9V9" className={c.center} style={{ transform: `translate(${x}px, ${y}px)` }} />
      ))}
    </g>
  );
}

export default function System({ id, preview = false }) {
  const { heading, label, start, choices } = scripts[id];
  const [{ frames, i }, setPlay] = useState({ frames: start, i: start.length - 1 });
  const timer = useRef(null);
  const box = useRef(null);
  const frame = frames[i];

  function play(next, from = 0) {
    clearTimeout(timer.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) from = next.length - 1;
    setPlay({ frames: next, i: from });
    if (from + 1 < next.length) timer.current = setTimeout(() => play(next, from + 1), next[from].ms ?? 950);
  }

  useEffect(() => {
    const element = box.current;
    // The interview cover stays live, because a finished one is mostly empty.
    const run = () => play(preview && id !== "interviews" ? [...start, ...choices[0][1]] : start);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        run();
      },
      { threshold: 0.6 }
    );
    observer.observe(element);
    const card = preview ? element.closest("a") : null;
    card?.addEventListener("pointerenter", run);
    return () => {
      observer.disconnect();
      clearTimeout(timer.current);
      card?.removeEventListener("pointerenter", run);
    };
    // The script never changes for a given page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lit = new Set(frames.slice(0, i + 1).flatMap((f) => f.at ?? []));
  const drawing = (
    <svg
      ref={box}
      viewBox="0 0 400 300"
      className={c.drawing}
      {...(preview ? { "aria-hidden": true } : { role: "img", "aria-label": label })}
    >
      {boards[id] && <Board {...boards[id]} frame={frame} lit={lit} />}
      {id === "interviews" && <Voice frame={frame} />}
      {id === "miit" && <Groups frame={frame} />}
    </svg>
  );

  if (preview) return drawing;

  return (
    <section className={c.system} aria-labelledby="try">
      {drawing}
      <div className={c.panel}>
        <h2 id="try">{heading}</h2>
        <p className={c.say} aria-live="polite">
          {frame.say}
        </p>
        <div className={c.choices}>
          {choices.map(([name, then]) => (
            <button key={name} type="button" onClick={() => play([...start, ...then], start.length)}>
              {name}
            </button>
          ))}
        </div>
        <p className={c.note}>A simplified model of how it works, not the live system.</p>
      </div>
    </section>
  );
}
