// Everything specific to this design's content: links, cover colours, what the red pen marks, and proof for skills.
import { certifications, experience, moreProjects, projects, skills } from "@/content/portfolio";

export const projectHref = (id) => `/work/${id}`;

export const tones = { "agent-service": "ink", orgbrain: "grey", interviews: "red", resumeguard: "white" };

// Phrases the red pen underlines wherever they appear. Each must match the copy exactly.
export const keyPoints = [
  "50,000+ users",
  "led the AWS to Azure migration",
  "a multi-agent platform",
  "cut monthly cost by 80%",
  "test, build and release them",
  "full stack features in Node.js, React and MongoDB",
  "10,000 rankings per month",
  "20,000+ CVs queued",
  "live on the App Store and Google Play",
  "RAG pipeline",
  "improved document categorization accuracy by 20%",
  "human approval required before any campaign is sent",
  "permission-checked tool calling",
  "crash-safe mailing queue",
  "up to 1,600 emails per hour",
  "50 real queries and 30 attack prompts",
  "Three-tier corrective logic",
  "50-question eval set",
  "Raised correct answers to 86%",
  "from 11\u00a0s to 7.7\u00a0s",
  "10,000 live AI sessions",
  "Recordings, transcripts and feedback reports",
  "compares the text inside the file with what a person sees",
  "84 of 90 attacks",
  "5 models scored 400 made-up resumes",
  "fell from 51% to 8%",
];

// What AI engineer job posts ask for most, limited to what the resume backs up. Shown first and large.
const core = [
  "Python",
  "AI agents",
  "RAG",
  "LLM evaluation",
  "Vector search",
  "AWS",
  "Azure",
  "FastAPI",
  "LangChain",
  "CI/CD",
  "Docker",
  "Full stack",
];

// Skills whose name is written differently in the project and job descriptions.
const alias = {
  "AI agents": /multi-agent|\bagents?\b/i,
  "CI/CD": /CI\/CD|github actions/i,
  "Full stack": /full stack|\breact\b|next\.js/i,
  React: /\breact\b(?! native)|next\.js website/i,
  "LLM evaluation": /eval set|evaluated on|benchmark/i,
  "LLM guardrails": /guardrail|hidden-text/i,
  "Realtime voice AI": /realtime api/i,
  "Corrective RAG": /corrective/i,
  "Hybrid search": /hybrid/i,
  Embeddings: /embedding/i,
  "Azure Container Apps": /container apps/i,
  "Azure Functions": /azure functions?\b/i,
  "Azure Key Vault": /key vault/i,
  "Azure Event Grid": /event grid/i,
  "AWS Bedrock": /bedrock/i,
  "AWS Lambda": /\blambda\b/i,
  "Amazon SageMaker": /sagemaker/i,
  pytest: /pytest|runs the tests/i,
  "Deep learning": /\bcnn\b/i,
};

const work = [
  ...projects.map((p) => ({
    title: p.title,
    href: projectHref(p.id),
    lines: [...p.built, p.result],
    text: [p.subtitle, ...p.stack].join(" "),
  })),
  ...moreProjects.map((p) => ({ title: p.title, href: p.href, lines: [], text: [p.text, ...p.stack].join(" ") })),
];

function proofFor(skill) {
  const pattern = alias[skill] ?? new RegExp(`(?<!\\w)${skill.replace(/[.+]/g, "\\$&")}(?!\\w)`, "i");
  const used = work
    .map(({ title, href, lines, text }) => ({ title, href, line: lines.find((l) => pattern.test(l)), named: pattern.test(text) }))
    .filter(({ line, named }) => line || named);
  const jobs = experience.flatMap((job) =>
    job.points.filter((point) => pattern.test(point)).map((text) => ({ company: job.company, text }))
  );
  const certs = certifications.filter((cert) => cert.featured && pattern.test(cert.name));
  return used.length || jobs.length ? { used: used.slice(0, 3), jobs: jobs.slice(0, 2), certs } : null;
}

const withProof = (names) => names.map((name) => ({ name, proof: proofFor(name) }));

export const skillGroups = [
  { group: "Core stack", core: true, items: withProof(core) },
  ...skills.map(({ group, items }) => ({ group, items: withProof(items.filter((name) => !core.includes(name))) })),
];
