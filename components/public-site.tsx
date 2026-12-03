import Link from "next/link";
import { ContactForm } from "./contact-form";
import { Icon } from "./icon";
import { workflow } from "@/lib/workflow";
import { profile } from "@/lib/profile";
import { getInquiryCopy, type InquiryEntryPoint } from "@/lib/inquiry-copy";
import styles from "./public-site.module.css";

export { styles as publicStyles };
export function PublicHeader({ inquiry = "#project-inquiry", sectionLinks = false }: { inquiry?: string; sectionLinks?: boolean }) {
  return <header className={styles.header}>
    <Link className={styles.brand} href="/" aria-label="Cendar Lab home"><span aria-hidden="true" className={styles.mark}>cl<span>.</span></span><span>Cendar Lab<small>AEO. Marketing. AI engineering.</small></span></Link>
    {sectionLinks ? <nav className={styles.sectionNav} aria-label="On this page"><a href="#sample-workflow">The workflow</a><a href="#project-process">The build</a><a href="#project-faq">Questions</a></nav> : <nav className={styles.sectionNav} aria-label="Site navigation"><Link href="/services/aeo">AEO services</Link><Link href={workflow.path}>Workflow automation</Link><Link href="/blog">Field notes</Link><Link href="/solutions">Scoping guides</Link></nav>}
    <a className={styles.headerCta} href={inquiry} data-track="contact_open">{sectionLinks ? workflow.cta : "Discuss your project"}<Icon /></a>
  </header>;
}
export function PublicFooter() {
  return <footer className={styles.footer}>
    <div><strong>Cendar Lab<span aria-hidden="true">.</span></strong><p>Remote delivery from Brazil</p></div>
    <div className={styles.footerLinks}>
      <Link href="/services/aeo">AEO services</Link><Link href="/tools/aeo-checker">AEO Analyzer</Link><Link href="/tools/inference-calculator">Inference Calculator</Link><Link href="/services/seo">SEO services</Link><Link href="/services/email-marketing">Email marketing</Link><Link href={workflow.path}>Workflow automation</Link><Link href="/blog">Field notes</Link><Link href="/solutions">Scoping guides</Link><Link href="/resume">Founder’s background</Link>
      <Link href="/privacy">Privacy notice</Link><button type="button" data-privacy-settings>Analytics preferences</button>
    </div>
  </footer>;
}

/**
 * The one place on the site that speaks in the first person. Every fact here is in lib/profile.ts
 * and on /resume. Keeps the endorsement disclaimer that tests/cendar-lab.spec.ts asserts on #work.
 */
export function FounderNote() {
  return <section id="work" className={`${styles.section} ${styles.founder}`} aria-labelledby="founder-heading">
    <div className={styles.founderIntro}>
      <p className={styles.eyebrow}>WHO YOU ARE ACTUALLY TALKING TO</p>
      <h2 id="founder-heading">Work with the person<br />building it.</h2>
      <p>Cendar Lab is a small studio. You speak directly with the engineer doing the work.</p>
    </div>
    <div className={styles.founderBody}>
      <p>{profile.name} works across marketing, Python backends and applied AI. Since 2022 he has worked full time in the IT directorate of a state transport authority in Rio de Janeiro.</p>
      <p>We define the work in writing and show the evidence behind technical recommendations. Institutional work is professional experience, not a Cendar client endorsement.</p>
      <p className={styles.signature}>
        <span>{profile.name}</span>
        <small>{profile.title} · {profile.location} · {profile.timezone}</small>
      </p>
      <Link className={styles.secondary} href="/resume">Read the full background →</Link>
    </div>
  </section>;
}

/** A diagram of a possible integration, never a live dashboard or an execution receipt. */
export function HandoffDiagram() {
  return <figure className={styles.blueprint} aria-labelledby="handoff-caption">
    <div className={styles.blueprintHeading}><span>SALES → DELIVERY</span><span className={styles.exampleLabel}>Illustrative flow</span></div>
    <div className={styles.diagramBody}>
      <div className={styles.sourceNodes}>
        <div className={styles.sourceNode}><Icon name="layers" /><strong>CRM</strong><span>Client + agreed scope</span></div>
        <div className={styles.sourceNode}><Icon name="document" /><strong>Intake form</strong><span>Brief + requirements</span></div>
      </div>
      <div className={styles.mergeLines} aria-hidden="true" />
      <div className={styles.validationNode}><span className={styles.nodeIcon}><Icon name="code" /></span><div><span>THE HANDOFF RULES</span><strong>Check. Map. Route.</strong></div></div>
      <div className={styles.diagramConnector} aria-hidden="true" />
      <div className={styles.destinationNode}>
        <div className={styles.destinationHeading}><Icon name="layers" /><strong>Project workspace</strong></div>
        <div className={styles.fieldMapping}><span>Client details</span><span>Project owner</span><span>First tasks</span></div>
      </div>
      <p className={styles.reviewBranch}><span aria-hidden="true">↳</span><span>Missing a detail? <strong>Route it for review.</strong></span></p>
    </div>
    <figcaption id="handoff-caption">Illustrative example. Not a live integration.</figcaption>
  </figure>;
}
export function WorkflowExample() {
  return <section id="sample-workflow" className={`${styles.section} ${styles.example}`} aria-labelledby="workflow-heading">
    <div className={styles.exampleIntro}>
      <p className={styles.eyebrow}>ONE HANDOFF, END TO END</p><h2 id="workflow-heading">From signed deal<br />to first task.</h2>
      <p>For a consulting or service team, a sale is the start of delivery. Here is how that handoff could work without rebuilding the whole operation.</p>
      <p className={styles.exampleDisclaimer}>Illustrative example—not a client result. The systems, rules, and approval steps depend on your project.</p>
      <a className={styles.inverseLink} href="#project-inquiry" data-track="contact_open">{workflow.cta}<Icon /></a>
    </div>
    <ol className={styles.flow}>{workflow.steps.map(([title, detail], i) => <li key={title}><span className={styles.flowNumber} aria-hidden="true">0{i + 1}</span><div><h3>{title}</h3><p>{detail}</p></div></li>)}</ol>
  </section>;
}
export function ProjectInquiry({ entryPoint = "home", headline, intro, serviceSlug }: { entryPoint?: InquiryEntryPoint; headline?: string; intro?: string; serviceSlug?: string }) {
  const isWorkflow = entryPoint === "workflow";
  const copy = getInquiryCopy(entryPoint, serviceSlug);
  return <section id="contact" className={`${styles.section} ${styles.inquiry}`}>
    <div className={styles.inquiryIntro}><p className={styles.eyebrow}>{isWorkflow ? "START WITH THE MANUAL STEP" : "START WITH YOUR QUESTION"}</p><h2 id="inquiry-heading">{headline ?? (isWorkflow ? "Which step is your team still copying by hand?" : "Let’s move your project forward.")}</h2>
      <p>{intro ?? (isWorkflow ? "Tell us which tools you use and what your team moves between them." : "Tell us what you want to improve. We’ll review your goals and discuss the next step.")}</p>
      <div className={styles.inquiryExample}><span>A USEFUL FIRST MESSAGE</span><p>{copy.example}</p></div>
      <div className={styles.nextStep}><Icon name="mail" /><p><strong>What happens after you send it?</strong>We review your description and reply with questions about {isWorkflow ? "the workflow" : "your project"}. No calendar booking or newsletter signup.</p></div>
    </div>
    <div id="project-inquiry" className={styles.formPanel} aria-labelledby="inquiry-heading"><div className={styles.formHeading}><h3>{isWorkflow ? "Your workflow, in a few sentences." : "Your project, in a few sentences."}</h3><p>No technical brief needed to start.</p></div><ContactForm entryPoint={entryPoint} serviceSlug={serviceSlug} /></div>
  </section>;
}
