"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Ring } from "./Pen";
import s from "../style.module.css";

// Every skill with evidence is a button. Picking one shows the projects and job points behind it.
export default function Skills({ groups, first }) {
  const [picked, setPicked] = useState(first);

  return (
    <div className={s.skillGrid} style={{ "--rows": groups.length }}>
      {groups.map(({ group, items, core }) => {
        const open = items.find((item) => item.name === picked);
        return (
          <div key={group} className={s.skillRow}>
            <div className={s.skillList} data-core={core}>
              <h3>{group}</h3>
              <ul>
                {items.map(({ name, proof }) => (
                  <li key={name}>
                    {proof ? (
                      <button type="button" aria-pressed={name === picked} onClick={() => setPicked(name)}>
                        {name === picked ? <Ring>{name}</Ring> : name}
                      </button>
                    ) : (
                      <span>{name}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            {open && (
              <div key={picked} className={s.proof} role="region" aria-label={`Where I used ${picked}`} aria-live="polite">
                <h3>{picked}</h3>
                {open.proof.used.length > 0 && (
                  <ul>
                    {open.proof.used.map(({ title, href, line }) => (
                      <li key={title}>
                        <a href={href} target="_blank" rel="noopener noreferrer">
                          {title} <ArrowUpRight size={18} aria-hidden="true" />
                          <span className={s.srOnly}>(opens in a new tab)</span>
                        </a>
                        {line && <p>{line}</p>}
                      </li>
                    ))}
                  </ul>
                )}
                {open.proof.certs.map(({ name, exam, date }) => (
                  <p key={name}>
                    <b>Certification:</b> {name}. {exam}, {date.toLowerCase() === "in progress" ? "in progress" : date}.
                  </p>
                ))}
                {open.proof.jobs.map(({ company, text }) => (
                  <p key={text}>
                    <b>At {company}:</b> {text}
                  </p>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
