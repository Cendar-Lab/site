import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader, PublicFooter, ProjectInquiry, publicStyles as s } from "@/components/public-site";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import d from "../datasets/datasets.module.css";
import { socialImages } from "@/lib/root-metadata";

const title = "Domain AI Agents Built on Verified Data";
const description = "AI agents that work inside one domain: they read its sources, cite them, check answers where a checker exists and hand off to a person outside their scope.";

export const metadata: Metadata = {
  title, description, alternates: { canonical: "/agents" },
  openGraph: { title: `${title} | Cendar Lab`, description, url: "/agents", images: socialImages },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description },
};

const steps: [string, string][] = [
  ["Define the domain", "The tasks, the sources the agent may use and the questions it must refuse."],
  ["Build the data and the checks", "A corpus with sources and an evaluation set with known answers, before any agent exists."],
  ["Build the agent", "Retrieval that cites its sources, tools with permission limits and a hand-off to a person."],
  ["Measure before launch", "Run the evaluation set and show the results, including the answers it got wrong."],
];

export default function AgentsPage() {
  const schema = [
    { "@type": "Service", "@id": `${siteUrl}/agents#service`, name: title, description, url: `${siteUrl}/agents`,
      provider: { "@id": `${siteUrl}/#organization` }, serviceType: "Domain-specific AI agent development" },
    breadcrumbs([["Agents", "/agents"]]),
  ];
  return <div className={s.shell}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <PublicHeader />
    <main id="main">
      <header className={d.page}>
        <p className={s.eyebrow}>DOMAIN AGENTS</p>
        <h1>Agents that stay inside one domain.</h1>
        <p className={d.lede}>{description}</p>
        <div className={s.actions}>
          <a className="button" href="#project-inquiry" data-track="contact_open">Describe the agent you need <span aria-hidden="true">↗</span></a>
          <Link className={s.secondary} href="/datasets">See the data behind them</Link>
        </div>
      </header>

      <section id="process" className={s.section} aria-labelledby="process-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>HOW WE BUILD ONE</p><h2 id="process-heading">Data first, then the agent.</h2></div>
        <ol className={s.process}>{steps.map(([name, body], i) => <li key={name}><span className={s.processNumber}>0{i + 1}</span><div><h3>{name}</h3><p>{body}</p></div></li>)}</ol>
      </section>

      <section id="research" className={s.section} aria-labelledby="research-heading">
        <div className={s.sectionIntro}>
          <p className={s.eyebrow}>RESEARCH</p>
          <h2 id="research-heading">Arandu: Portuguese law into checked statements.</h2>
          <p>Arandu is our research agent. It turns Portuguese legal text into Lean 4 statements that the kernel audits. It is private research, with no public demo yet.</p>
          <p>The <Link className={d.inline} href="/datasets/brazil-constitution-1988-lean">1988 Constitution dataset</Link> shows the kind of output it works toward.</p>
        </div>
      </section>

      <section id="inputs" className={s.section} aria-labelledby="inputs-heading">
        <div className={s.sectionIntro}>
          <p className={s.eyebrow}>WHAT WE NEED FROM YOU</p>
          <h2 id="inputs-heading">Four answers to start.</h2>
          <ul className={d.list}>
            <li>The domain and the tasks the agent should handle</li>
            <li>The sources you can share, and their licenses</li>
            <li>Which answers must go to a person</li>
            <li>Who on your side reviews the evaluation results</li>
          </ul>
        </div>
      </section>
      <ProjectInquiry headline="Which agent do you need?" intro="Tell us the domain, the tasks and the sources. We reply with questions and a first scope." />
    </main>
    <PublicFooter />
  </div>;
}
