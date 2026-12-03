import type { Metadata } from "next";
import { HandoffDiagram, PublicHeader, PublicFooter, ProjectInquiry, WorkflowExample, publicStyles as s } from "@/components/public-site";
import { Icon } from "@/components/icon";
import { workflow } from "@/lib/workflow";
import { siteUrl } from "@/lib/profile";
import { faqPage, breadcrumbs, jsonLd } from "@/lib/schema";

export const metadata: Metadata = {
  title: workflow.title, description: workflow.description,
  alternates: { canonical: workflow.path },
  openGraph: { title: `${workflow.title} | Cendar Lab`, description: workflow.description, url: workflow.path },
};
export default function WorkflowAutomation() {
  const url = `${siteUrl}${workflow.path}`;
  const schema = [
    { "@type": "Service", "@id": `${url}#service`, name: "Workflow Automation & Systems Integration",
      description: workflow.description, url, provider: { "@id": `${siteUrl}/#organization` } },
    faqPage(url, workflow.faqs),
    breadcrumbs([["Services", "/services/aeo"], ["Workflow automation", workflow.path]]),
  ];
  return <div className={`${s.shell} ${s.landing}`}>
    <PublicHeader sectionLinks />
    <main id="main">
      <section className={s.hero} aria-labelledby="hero-heading">
        <div className={s.heroCopy}>
          <p className={s.eyebrow}><span className={s.eyebrowLine} aria-hidden="true" />WORKFLOW AUTOMATION & CRM INTEGRATION</p>
          <h1 id="hero-heading">{workflow.headline} <em>{workflow.headlineAccent}</em></h1>
          <p className={s.heroDescription}>{workflow.intro}</p>
          <div className={s.actions}><a className={`button ${s.primaryCta}`} href="#project-inquiry" data-track="contact_open">{workflow.cta}<Icon /></a><a className={s.secondary} href="#sample-workflow">{workflow.secondaryCta}<span aria-hidden="true">↓</span></a></div>
          <p className={s.caption}>One workflow to start. A project quote, not another subscription.</p>
        </div>
        <HandoffDiagram />
      </section>
      <div className={s.scopeStrip}><p>CONNECT THE HANDOFFS</p><ul><li>CRM → Operations</li><li>Intake → Onboarding</li><li>Project tools → Reporting</li></ul></div>
      <section id="workflow-problems" className={s.section}>
        <div className={s.splitHeading}><div><p className={s.eyebrow}>THE MANUAL WORK BETWEEN TOOLS</p><h2>Good tools.<br /><em>Disconnected work.</em></h2></div><p>Your CRM, inbox, and project board each do their job. The gaps between them still land on your team.</p></div>
        <div className={s.problemGrid}>{workflow.problems.map(([title, body, connection], i) => <article className={s.problem} key={title}><span className={s.number}>0{i + 1}</span><h3>{title}</h3><p>{body}</p><span className={s.problemConnection}>{connection}</span></article>)}</div>
      </section>
      <WorkflowExample />
      <section id="project-process" className={s.section}>
        <div className={s.splitHeading}><div><p className={s.eyebrow}>WHAT GOES INTO THE BUILD</p><h2>Your workflow, connected in 3 stages.</h2></div><p>A useful integration needs field mapping, access rules, and a way to handle failures. Those belong in the scope—not in a surprise after launch.</p></div>
        <ol className={s.process}>{workflow.process.map(([title, body, deliverable], i) => <li key={title}><span className={s.processNumber}>0{i + 1}</span><div><h3>{title}</h3><p>{body}</p><p className={s.deliverable}><Icon name="document" /><span>{deliverable}</span></p></div></li>)}</ol>
        <aside className={s.nativeFirst}><Icon name="layers" /><div><h3>Already paying for a connector?</h3><p>We check what it can do first. Custom code is for the gap your current setup cannot cover.</p></div></aside>
      </section>
      <section id="project-faq" className={`${s.section} ${s.faqSection}`}>
        <div className={s.sectionIntro}><p className={s.eyebrow}>COST. ACCESS. OWNERSHIP.</p><h2>Before you connect<br />another system.</h2><p>The practical questions behind a custom integration.</p></div>
        <div className={s.faq}>{workflow.faqs.map(([question, answer]) => <details key={question}><summary><span>{question}</span><Icon name="plus" /></summary><p>{answer}</p></details>)}</div>
      </section>
      <ProjectInquiry entryPoint="workflow" />
    </main>
    <PublicFooter />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
  </div>;
}
