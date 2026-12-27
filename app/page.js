import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  about,
  certifications,
  education,
  experience,
  links,
  moreProjects,
  profile,
  projects,
  traffic,
} from "@/content/portfolio";
import ContactForm from "./components/ContactForm";
import CopyEmail from "./components/CopyEmail";
import { Marked, Ring } from "./components/Pen";
import Skills from "./components/Skills";
import Stamp from "./components/Stamp";
import System from "./components/Systems";
import Traffic from "./components/Traffic";
import { projectHref, skillGroups, tones } from "./site";
import s from "./style.module.css";

const HEADLINE_POINTS = 5; // the rest of a long job sits behind "Show more"
const [current] = experience;
const [degree] = education;
const newTab = <span className={s.srOnly}> (opens in a new tab)</span>;

const [azure, aws] = certifications;
const otherCerts = certifications.filter((cert) => !cert.featured);

const facts = [
  ["Now", `${current.role} at ${current.company}, since August 2025`],
  ["Certified", <mark key="cert" className={s.mark} data-ink>{`${azure.name}, ${azure.issuer}`}</mark>],
  ["Based in", profile.location],
  ["Degree", `${degree.degree}, ${degree.school}`],
];

export default function CoverStory() {
  return (
    <main id="main" className={s.page}>
      <header className={s.hero}>
        <h1 aria-label={profile.name}>
          {profile.name.split(" ").map((word) => (
            <span key={word} className={s.word} aria-hidden="true">
              <span>{word}</span>
            </span>
          ))}
        </h1>

        <div className={s.lede}>
          <p className={s.role}>
            <Ring>{profile.title}</Ring>
          </p>
          <p className={s.pitch}>{profile.pitch}</p>
          <div className={s.actions}>
            <a className={s.primary} href={links.resume} target="_blank" rel="noopener">
              View resume
            </a>
            <a className={s.secondary} href="#contact">
              Contact
            </a>
          </div>
          <label className={s.skim}>
            <input type="checkbox" role="switch" name="skim" id="skim" />
            <span>Short on time? Highlight the key points</span>
          </label>
        </div>

        <div className={s.plate}>
          <Image
            {...profile.photo}
            priority
            sizes="(max-width: 700px) 440px, 520px"
          />
          <ul>
            {traffic
              .filter((item) => item.project)
              .map(({ value, label, project }) => (
                <li key={label}>
                  <a href={projectHref(project)} target="_blank" rel="noopener">
                    <b>{value}</b> {label}
                    {newTab}
                  </a>
                </li>
              ))}
          </ul>
          <a className={s.seal} href="#certifications" aria-label={`Microsoft Certified, exam ${azure.exam}. See certifications`}>
            <Stamp id="seal" top="Microsoft Certified" bottom="Azure AI Apps and Agents" middle={azure.exam} />
          </a>
        </div>
      </header>

      <label htmlFor="skim" className={s.skimBar}>
        Key points are highlighted. <u>Show everything</u>
      </label>

      <dl className={s.facts}>
        {facts.map(([term, text]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>

      <Traffic />

      <section id="projects" className={s.work}>
        <h2>Projects</h2>
        <p className={s.intro}>Four systems I built. Each opens in its own tab, with a working model you can try.</p>
        <ul>
          {projects.map(({ id, title, subtitle, context, metrics: [metric] }) => (
            <li key={id} data-tone={tones[id]} data-ink>
              <a href={projectHref(id)} target="_blank" rel="noopener">
                <h3>{title}</h3>
                <p>
                  {subtitle}. {context}.
                </p>
                <System id={id} preview />
                <p className={s.stat}>
                  {metric ? (
                    <>
                      <b>{metric.value}</b> {metric.label}
                    </>
                  ) : (
                    <b>In development</b>
                  )}
                </p>
                <span className={s.open}>
                  Open project <ArrowUpRight size={22} aria-hidden="true" />
                  {newTab}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.more} aria-label="More projects">
        <ul>
          {moreProjects.map(({ title, text, stack, image, href, linkLabel }) => (
            <li key={title}>
              <a href={href} target="_blank" rel="noopener noreferrer">
                <h3>{title}</h3>
                <p className={s.dim}>
                  {text} {stack.join(", ")}.
                </p>
                <span className={s.open}>
                  {linkLabel} <ArrowUpRight size={20} aria-hidden="true" />
                  {newTab}
                </span>
                <span className={s.thumb}>
                  <Image src={image} alt="" fill sizes="240px" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section id="certifications" className={s.certs}>
        <h2>Certified</h2>
        <ul>
          <li data-ink>
            <h3>{azure.name}</h3>
            <p>
              {azure.issuer}. Exam {azure.exam}, Developing AI Apps and Agents on Azure.
            </p>
            <p>{azure.date}</p>
            <Stamp id="passed" top="Microsoft Certified" bottom="Azure AI Apps and Agents" middle={azure.exam} />
          </li>
          <li>
            <h3>{aws.name}</h3>
            <p>
              {aws.issuer}. Exam {aws.exam}.
            </p>
            <p>{aws.date}</p>
          </li>
        </ul>
        <p>
          Also completed: {otherCerts.map((cert) => `${cert.name} (${cert.issuer})`).join(", ")}.
        </p>
      </section>

      <section id="experience" className={s.experience}>
        <h2>Experience</h2>
        {experience.map((job) => {
          const rest = job.points.slice(HEADLINE_POINTS);
          const list = (points) => (
            <ul className={s.dim}>
              {points.map((point) => (
                <li key={point}>
                  <Marked>{point}</Marked>
                </li>
              ))}
            </ul>
          );
          return (
            <article key={job.id}>
              <header>
                <h3>{job.role}</h3>
                <p>{job.company}</p>
                <p>{job.dates}</p>
              </header>
              <div>
                {list(job.points.slice(0, HEADLINE_POINTS))}
                {rest.length > 0 && (
                  <details>
                    <summary>Show {rest.length} more from this role</summary>
                    {list(rest)}
                  </details>
                )}
              </div>
            </article>
          );
        })}
      </section>

      <section id="skills" className={s.skills}>
        <h2>Skills, with proof</h2>
        <p className={s.intro}>Pick any underlined skill to see where I used it.</p>
        <Skills groups={skillGroups} first="AI agents" />
      </section>

      <section id="about" className={s.about}>
        <h2>About</h2>
        <div className={s.dim}>
          {about.map((text) => (
            <p key={text}>
              <Marked>{text}</Marked>
            </p>
          ))}
        </div>
        <h2>Education</h2>
        <ul>
          {education.map((item) => (
            <li key={item.degree}>
              <h3>{item.degree}</h3>
              <p>
                {item.school}, {item.dates}. {item.note}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="contact" className={s.contact}>
        <div>
          <h2>Write to me</h2>
          <p>Hiring for an AI Engineer role, or have a question about a project? I would like to hear from you.</p>
          <CopyEmail className={s.copy} />
          <ul>
            <li>
              <a href={`mailto:${links.email}`}>{links.email}</a>
            </li>
            <li>
              <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={links.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
          </ul>
        </div>
        <ContactForm className={s.form} />
      </section>
    </main>
  );
}
