// Editorial source: Alexandria/_Sistema/Workspace/109-linkedin-objetivo-plano-e-execucao-2026-09-05.md.
// Do not add performance figures, credentials or employment dates without evidence.
// Compared with the authenticated LinkedIn profile on 2026-09-09.
// English proficiency and recognition claims remain unassessed; see README.
export const profile = {
  name: "Moisés Costa",
  title: "Senior Python & AI Engineer",
  email: "moises.costa12345@gmail.com",
  linkedin: "https://www.linkedin.com/in/moises-costa-rj/",
  github: "https://github.com/Finish-Him",
  location: "Rio de Janeiro, Brazil",
  timezone: "UTC−3",
  education: { course: "Marketing", institution: "Estácio", period: "2014 — 2018" },
  summary: "I build Python backends and AI systems that turn complex workflows into clear, reliable products.",
  skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "RAG", "MCP", "LLM agents", "Pydantic"],
  skillGroups: [
    {name:"Backend engineering",items:["Python", "FastAPI", "PostgreSQL", "Docker"]},
    {name:"Applied AI",items:["RAG", "MCP", "LLM agents", "Evaluation"]},
    {name:"Structured data",items:["Pydantic", "Document extraction", "Semantic search"]}
  ],
  experience: [
    { company: "DETRAN-RJ · Directorate of IT", title: "Senior Python Engineer · AI & Backend Architecture", period: "2019 — present", description: "Joined the IT directorate in 2019 in systems analysis and technical documentation. Full-time Python engineering since 2022, building backend systems, workflow automation and applied AI." },
    { company: "DETRAN-RJ · Internal Affairs & Ombudsman", title: "Project Coordinator & Operations Analyst", period: "Apr 2014 — Mar 2019", description: "Served as an IT reference for administrative workflows, requirements and technical documentation. Connected technical teams with legal, operational and citizen-service stakeholders." }
  ],
  projects: [
    { id: "atlas", focus: "Semantic search", number: "01", name: "Atlas", label: "KNOWLEDGE & SEARCH", title: "Find the right answer.", summary: "Semantic search for institutional asset information. Built to help teams navigate complex records.", problem: "Useful information is difficult to find when records live across complex institutional datasets.", approach: "Connect search, structured data and backend workflows around the questions the team actually needs to answer.", evidence: "Internal project at DETRAN-RJ. This overview describes the engineering approach; institutional records and source code are not published here.", tags: ["Python", "PostgreSQL", "Semantic search"], tone: "sage" },
    { id: "logos", focus: "Document extraction", number: "02", name: "Logos", label: "DOCUMENT INTELLIGENCE", title: "Documents into decisions.", summary: "Structured extraction that turns complex documents into validated, usable data.", problem: "Document-heavy workflows need consistent fields, not another block of generated text.", approach: "Extract structured JSON and validate data contracts with Pydantic before passing results downstream.", evidence: "Internal project described on my professional profile. Examples discussed in interviews use synthetic data.", tags: ["Python", "Pydantic", "Structured outputs"], tone: "sand" },
    { id: "gateway", focus: "LLM infrastructure", number: "03", name: "AI Gateway", label: "PRODUCTION AI", title: "Keep AI under control.", summary: "A common entry point for model calls, with attention to validation, observability and cost.", problem: "Scattered model integrations make failures harder to diagnose and costs harder to understand.", approach: "Bring model access behind a clear API boundary, with explicit data contracts and operational visibility.", evidence: "Internal engineering work. No unverified latency, savings or accuracy claims are used in this portfolio.", tags: ["APIs", "LLM systems", "Observability"], tone: "blue" },
    { id: "artemis", focus: "Constitutional-law tutor", number: "04", name: "Artemis", label: "LEGAL EDUCATION", title: "Artemis — Constitutional-law tutor", summary: "An AI tutor for the second phase of Brazil’s OAB bar exam, focused on legal reasoning and written answers.", problem: "Preparing for a written law exam requires structured reasoning and answer practice.", approach: "Guide study around constitutional-law reasoning, essay structure and exam preparation.", evidence: "Listed in my résumé and LinkedIn profile. This overview does not claim measured learning outcomes or a public demo.", tags: ["AI tutoring", "Legal reasoning", "Structured learning"], tone: "sand" },
    { id: "arquimedes", focus: "Mathematics study assistant", number: "05", name: "Arquimedes", label: "AI FOR LEARNING", title: "Arquimedes — Mathematics study assistant", summary: "A RAG-based mathematics tutor and study assistant for structured learning workflows.", problem: "Mathematics study benefits from explanations connected to the material being learned.", approach: "Use retrieval to support a mathematics tutor within structured educational flows.", evidence: "Listed in my résumé and LinkedIn profile. No unverified accuracy claims or student results are published.", tags: ["RAG", "AI tutoring", "Mathematics"], tone: "sage" }
  ]
} as const;

export const siteUrl = process.env.SITE_URL || "http://127.0.0.1:3260";
