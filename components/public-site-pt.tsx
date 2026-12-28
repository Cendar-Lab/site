import Link from "next/link";
import { ContactForm } from "./contact-form";
import { Icon } from "./icon";
import { inquiryCopyFor } from "@/lib/inquiry-copy";
import { aiTestPath } from "@/lib/legal-benchmark-pt";
import styles from "./public-site.module.css";

const orgLinkedin = "https://www.linkedin.com/company/cendar-lab";

export function PtHeader({ inquiry = "#project-inquiry" }: { inquiry?: string }) {
  return <header className={styles.header}>
    <Link className={styles.brand} href="/pt" aria-label="Cendar Lab, página inicial em português"><span aria-hidden="true" className={styles.mark}>cl<span>.</span></span><span>Cendar Lab<small>Agentes de IA que citam a fonte.</small></span></Link>
    <nav className={styles.sectionNav} aria-label="Navegação do site"><Link href={aiTestPath}>Teste das IAs</Link><Link href="/pt/dados-juridicos">Dados jurídicos</Link><Link href="/pt/agentes/juridico">Agentes jurídicos</Link><Link href="/pt/portfolio">Portfólio</Link><Link href="/pt/blog">Blog</Link><Link href="/" hrefLang="en" lang="en">English</Link></nav>
    <a className={styles.headerCta} href={inquiry} data-track="contact_open">Pedir diagnóstico<Icon /></a>
  </header>;
}

export function PtFooter() {
  return <footer className={styles.footer}>
    <div><strong>Cendar Lab<span aria-hidden="true">.</span></strong><p>Rio de Janeiro</p></div>
    <div className={styles.footerLinks}>
      <Link prefetch={false} href={aiTestPath}>Teste das IAs</Link><Link prefetch={false} href="/pt/dados-juridicos">Dataset jurídico</Link><Link prefetch={false} href="/pt/agentes/juridico">Agentes para escritórios</Link><Link prefetch={false} href="/pt/agentes/setor-publico">Análise de edital</Link>
      <Link prefetch={false} href="/datasets" hrefLang="en">Datasets (EN)</Link><Link prefetch={false} href="/pt/blog">Blog</Link><Link prefetch={false} href="/blog" hrefLang="en">Blog (EN)</Link><Link prefetch={false} href="/pt/portfolio">Portfólio</Link><Link prefetch={false} href="/pt/jogos">Jogos</Link>
      <a href={orgLinkedin} data-track="linkedin_click">LinkedIn</a><Link prefetch={false} href="/resume">Quem atende</Link>
      <Link prefetch={false} href="/privacy">Privacidade (EN)</Link><button type="button" data-privacy-settings>Preferências de medição</button>
    </div>
  </footer>;
}

export function PtInquiry({ headline, intro, entryPoint = "pt" }: { headline: string; intro: string; entryPoint?: "pt" | "legal" | "teste" }) {
  return <section id="contact" className={`${styles.section} ${styles.inquiry}`}>
    <div className={styles.inquiryIntro}><p className={styles.eyebrow}>COMECE PELO DIAGNÓSTICO</p><h2 id="inquiry-heading">{headline}</h2>
      <p>{intro}</p>
      <div className={styles.inquiryExample}><span>UM BOM PRIMEIRO PEDIDO</span><p>{inquiryCopyFor(entryPoint, "pt").example}</p></div>
      <div className={styles.nextStep}><Icon name="mail" /><p><strong>O que acontece depois?</strong>Lemos o pedido e respondemos por e-mail com perguntas e uma proposta de diagnóstico com preço fechado.</p></div>
    </div>
    <div id="project-inquiry" className={styles.formPanel} aria-labelledby="inquiry-heading"><div className={styles.formHeading}><h3>Seu caso, em poucas frases.</h3><p>Não precisa de briefing técnico.</p></div><ContactForm entryPoint={entryPoint} locale="pt" /></div>
  </section>;
}
