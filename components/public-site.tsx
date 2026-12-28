import Link from "next/link";
import { ContactForm } from "./contact-form";
import { Icon } from "./icon";
import { profile } from "@/lib/profile";
import { inquiryCopyFor, type InquiryEntryPoint } from "@/lib/inquiry-copy";
import styles from "./public-site.module.css";

export { styles as publicStyles };
const orgGithub = "https://github.com/Cendar-Lab";
const orgLinkedin = "https://www.linkedin.com/company/cendar-lab";
export function PublicHeader({ inquiry = "#project-inquiry" }: { inquiry?: string }) {
  return <header className={styles.header}>
    <Link className={styles.brand} href="/" aria-label="Cendar Lab home"><span aria-hidden="true" className={styles.mark}>cl<span>.</span></span><span>Cendar Lab<small>Domain agents. Verified datasets.</small></span></Link>
    <nav className={styles.sectionNav} aria-label="Site navigation"><Link href="/datasets">Datasets</Link><Link href="/agents">Agents</Link><Link prefetch={false} href="/portfolio">Portfolio</Link><Link href="/blog">Field notes</Link><Link prefetch={false} href="/pt" hrefLang="pt-BR" lang="pt-BR">Português</Link></nav>
    <a className={styles.headerCta} href={inquiry} data-track="contact_open">Request a sample<Icon /></a>
  </header>;
}
export function PublicFooter() {
  return <footer className={styles.footer}>
    <div><strong>Cendar Lab<span aria-hidden="true">.</span></strong><p>Remote delivery from Brazil</p></div>
    <div className={styles.footerLinks}>
      <Link prefetch={false} href="/datasets">Datasets</Link><Link prefetch={false} href="/agents">Domain agents</Link><Link prefetch={false} href="/tools/inference-calculator">Inference Calculator</Link><Link prefetch={false} href="/blog">Field notes</Link><Link prefetch={false} href="/portfolio">Portfolio</Link><Link prefetch={false} href="/games">Games</Link><a href={orgGithub}>GitHub</a><a href={orgLinkedin} data-track="linkedin_click">LinkedIn</a><Link prefetch={false} href="/resume">Marketing director’s background</Link>
      <Link prefetch={false} href="/privacy">Privacy notice</Link><button type="button" data-privacy-settings>Analytics preferences</button>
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
      <h2 id="founder-heading">A small lab,<br />a direct answer.</h2>
      <p>Cendar Lab is a small lab in Rio de Janeiro. Your message reaches someone who knows how the data and the agents are built.</p>
    </div>
    <div className={styles.founderBody}>
      <p>{profile.name} is Cendar Lab’s marketing director. He also builds Python backends, RAG systems and LLM agents, and works on the formal verification behind our datasets.</p>
      <p>Every dataset ships with its sources, its license and how it was checked. Institutional work is professional experience, not a Cendar client endorsement.</p>
      <p className={styles.signature}>
        <span>{profile.name}</span>
        <small>Marketing Director, Cendar Lab · {profile.location} · {profile.timezone}</small>
      </p>
      <Link prefetch={false} className={styles.secondary} href="/resume">Read the full background →</Link>
    </div>
  </section>;
}

export function ProjectInquiry({ entryPoint = "home", headline, intro }: { entryPoint?: InquiryEntryPoint; headline?: string; intro?: string }) {
  return <section id="contact" className={`${styles.section} ${styles.inquiry}`}>
    <div className={styles.inquiryIntro}><p className={styles.eyebrow}>START WITH YOUR DOMAIN</p><h2 id="inquiry-heading">{headline ?? "Which domain do you need data for?"}</h2>
      <p>{intro ?? "Tell us the domain, the training stage and the volume you need. We reply with questions and a sample."}</p>
      <div className={styles.inquiryExample}><span>A USEFUL FIRST MESSAGE</span><p>{inquiryCopyFor(entryPoint, "en").example}</p></div>
      <div className={styles.nextStep}><Icon name="mail" /><p><strong>What happens after you send it?</strong>We review your description and reply with questions about your project. No calendar booking or newsletter signup.</p></div>
    </div>
    <div id="project-inquiry" className={styles.formPanel} aria-labelledby="inquiry-heading"><div className={styles.formHeading}><h3>Your project, in a few sentences.</h3><p>No technical brief needed to start.</p></div><ContactForm entryPoint={entryPoint} /></div>
  </section>;
}
