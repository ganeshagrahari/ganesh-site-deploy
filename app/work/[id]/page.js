import { links, projects } from "@/content/portfolio";
import CopyEmail from "../../components/CopyEmail";
import { Marked, Ring } from "../../components/Pen";
import System from "../../components/Systems";
import { projectHref, tones } from "../../site";
import s from "../../style.module.css";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ id }) => ({ id }));

const find = (id) => projects.find((project) => project.id === id);

export function generateMetadata({ params }) {
  const project = find(params.id);
  const title = `${project.title}, ${project.subtitle}`;
  const description = project.description ?? project.problem;
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default function ProjectPage({ params }) {
  const project = find(params.id);
  const { id, title, subtitle, context, date, live, problem, flow, built, result, limits, stack, metrics } = project;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <main id="main" className={`${s.page} ${s.story}`}>
      <header>
        <a className={s.back} href="/#projects">
          All projects
        </a>
        <h1>{title}</h1>
        <p className={s.sub}>
          {subtitle}
          <br />
          {context}
          {date && `, ${date}`}
        </p>
        <p className={s.dek}>{problem}</p>
        {live && (
          <a className={`${s.primary} ${s.live}`} href={live} target="_blank" rel="noopener">
            Try it live
            <span className={s.srOnly}> (opens in a new tab)</span>
          </a>
        )}
        <dl>
          {metrics.map(({ value, label }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <Ring data-ink>{value}</Ring>
              </dd>
            </div>
          ))}
        </dl>
      </header>

      {flow && (
        <ol className={s.flow} aria-label="How it works">
          {flow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}

      <div data-tone={tones[id]}>
        <System id={id} />
      </div>

      <section className={s.detail}>
        <h2>What I built</h2>
        <ul>
          {built.map((item) => (
            <li key={item}>
              <Marked>{item}</Marked>
            </li>
          ))}
        </ul>
        <h2>Result</h2>
        <p className={s.result}>
          <Marked>{result}</Marked>
        </p>
        {limits && (
          <>
            <h2>Limits</h2>
            <p>{limits}</p>
          </>
        )}
        <h2>Stack</h2>
        <p>{stack.join(", ")}</p>
      </section>

      <section className={s.closing}>
        <h2>Need someone who builds this?</h2>
        <div>
          <a className={s.primary} href={links.resume} target="_blank" rel="noopener">
            View resume
          </a>
          <CopyEmail className={s.secondary} />
        </div>
      </section>

      <a className={s.next} href={projectHref(next.id)}>
        <span>Next project</span>
        <b>{next.title}</b>
      </a>
    </main>
  );
}
