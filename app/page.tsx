import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PublicHeader, PublicFooter, ProjectInquiry, FounderNote, publicStyles as s } from "@/components/public-site";
import { blogArticles, readingMinutes } from "@/lib/blog";
import { siteUrl } from "@/lib/profile";

const title = "Domain AI Agents & Training Datasets | Cendar Lab";
const description = "Verified domain datasets for pre-training, post-training, RL and RAG, plus the AI agents built on them. Legal, electoral and math data in Lean 4.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: siteUrl },
  openGraph: { title, description, url: siteUrl, siteName: "Cendar Lab", locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

type OpenDataset = { name: string; badge: { text: string; className: string }; body: string; stats: string; href: string };

const datasetIcons = ["codigo", "busca", "ia"];

// Counts taken from each repository's main branch on 2026-12-15 (theorem and lemma declarations, open `sorry`).
const openDatasets: OpenDataset[] = [
  { name: "Brazil’s 1988 Constitution in Lean 4", badge: { text: "Legal · Portuguese", className: s.badgeEmerald }, body: "Definitions and theorems for the Federal Constitution, each proof checked by the Lean kernel.", stats: "383 theorems and lemmas · 40 files · 1 open proof", href: "https://github.com/Cendar-Lab/constituicao-1988-lean" },
  { name: "Brazil’s 2026 general election in Lean 4", badge: { text: "Electoral · Public data", className: s.badgeIndigo }, body: "President, 27 governors and 54 Senate seats, formalized from the electoral court’s open data.", stats: "128 theorems · 153 files · 0 open proofs", href: "https://github.com/Cendar-Lab/eleicoes-2026-lean" },
  { name: "OBM-Lean: olympiad problems", badge: { text: "Math reasoning", className: s.badgeAmber }, body: "Brazilian math olympiad and ITA entrance-exam problems, formalized with Mathlib.", stats: "10 problems · 1 partial", href: "https://github.com/Cendar-Lab/obm-lean" },
];

const uses: [string, string][] = [
  ["Pre-training", "Domain text in Portuguese, with the source of every document."],
  ["Post-training", "Instruction and answer pairs written and reviewed inside one domain."],
  ["RL with verifiable rewards", "Tasks a proof checker can grade, so the reward needs no human judge."],
  ["RAG", "Cleaned, cited corpora and evaluation questions with known answers."],
  ["API", "The same data served by API, with versions."],
];

const featuredSlugs = ["how-to-evaluate-hugging-face-models", "local-vs-cloud-llm-inference-economics", "what-is-an-ai-agent-harness"];

export default function Home() {
  const featuredNotes = featuredSlugs.flatMap(slug => blogArticles.filter(article => article.slug === slug));
  return <div className={s.shell}>
    <PublicHeader />
    <main id="main">
      <section className={s.hero}>
        <div>
          <p className={s.eyebrow}>DATASETS AND DOMAIN AGENTS</p>
          <h1>Training data <em>you can verify.</em></h1>
          <p className={s.heroDescription}>
            Domain-specialist datasets for pre-training, post-training, RL and RAG, and the agents that use them. Delivered as files or by API.
          </p>
          <div className={s.actions}>
            <a className="button" href="#project-inquiry" data-track="contact_open">
              Request a sample dataset <span aria-hidden="true">↗</span>
            </a>
            <a className={s.secondary} href="#datasets">See the open datasets</a>
          </div>
          <p className={s.caption}>Brazilian domains, Portuguese text, proofs checked by the Lean 4 kernel.</p>
        </div>
        <aside className={s.heroNote}>
          {/* oxlint-disable-next-line next/no-img-element -- arte estática já em webp, no tamanho final; next/image mudaria o markup e o LCP medido */}
          <img className={s.heroNoteArt} src="/brand-elements/cendar-lab/blocos-conectados-3d.webp" alt="" width="640" height="640" fetchPriority="high" />
          <p className={s.eyebrow}>WHAT A SAMPLE SHOWS</p>
          <h2>Inspect the data before you commit.</h2>
          <ul>
            <li>Where every record came from</li>
            <li>How each record was checked</li>
            <li>The license that applies</li>
          </ul>
        </aside>
      </section>

      <section id="datasets" className={s.section}>
        <div className={s.sectionIntro}>
          <p className={s.eyebrow}>OPEN DATASETS</p>
          <h2>Start with what is already public.</h2>
          <p>Three formalizations under the MIT license. Every claim in them compiles, or is marked as open.</p>
        </div>
        <div className={s.serviceGrid}>
          {openDatasets.map((dataset, i) => (
            <article className={s.serviceCard} key={dataset.name}>
              <div className={s.serviceHeader}>
                <span className={s.number} aria-hidden="true">0{i + 1}</span>
                {/* oxlint-disable-next-line next/no-img-element -- ícone SVG estático de 32 px; o otimizador não reduz SVG */}
                <img className={s.serviceIcon} src={`/brand-elements/cendar-lab/${datasetIcons[i]}.svg`} alt="" aria-hidden="true" width="32" height="32" />
                <span className={`${s.badge} ${dataset.badge.className}`}>{dataset.badge.text}</span>
              </div>
              <h3>{dataset.name}</h3>
              <p>{dataset.body}</p>
              <p className={s.serviceExample}>{dataset.stats}</p>
              <a className={s.ctaBtnSecondary} href={dataset.href}>View on GitHub →</a>
            </article>
          ))}
        </div>
      </section>

      <section id="uses" className={s.section} aria-labelledby="uses-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>WHAT THE DATA IS FOR</p><h2 id="uses-heading">One domain, five ways to use it.</h2></div>
        <ol className={s.process}>{uses.map(([name, body], i) => <li key={name}><span className={s.processNumber}>0{i + 1}</span><div><h3>{name}</h3><p>{body}</p></div></li>)}</ol>
      </section>

      <section id="agents" className={s.section} aria-labelledby="agents-heading">
        <div className={s.sectionIntro}>
          <p className={s.eyebrow}>DOMAIN AGENTS</p>
          <h2 id="agents-heading">Agents that stay inside one domain.</h2>
          <p>We build agents on the same data. They read, cite and check their answers within a defined field, and hand off to a person outside it.</p>
          <p>Our research agent, Arandu, turns Portuguese legal text into Lean 4 statements that the kernel audits.</p>
          <a className={s.secondary} href="#project-inquiry" data-track="contact_open">Describe the agent you need →</a>
        </div>
      </section>

      <FounderNote />

      <section id="notes" className={s.section} aria-labelledby="notes-heading">
        <div className={s.splitHeading}>
          <div>
            <p className={s.eyebrow}>FIELD NOTES</p>
            <h2 id="notes-heading">How we evaluate <em>models and data.</em></h2>
          </div>
          <p>
            Guides on model evaluation, retrieval and agent engineering, with their sources.
          </p>
        </div>
        <div className={s.noteGrid}>
          {featuredNotes.map((note) => (
            <article key={note.slug} className={s.noteCard}>
              <p className={s.noteMeta}>
                <span>{note.category}</span>
                <span style={{ fontWeight: 500, color: "#6b7280" }}>≈ {readingMinutes(note)} min read</span>
              </p>
              {note.image && <Image className={s.noteThumb} src={note.image.src} alt={note.image.alt} width={note.image.width} height={note.image.height} sizes="(max-width: 860px) 90vw, 340px" />}
              <h3><Link href={`/blog/${note.slug}`}>{note.title}</Link></h3>
              <p>{note.summary}</p>
            </article>
          ))}
        </div>
        <Link className={s.secondary} href="/blog">See all {blogArticles.length} field notes →</Link>
      </section>

      <ProjectInquiry />
    </main>
    <PublicFooter />
  </div>;
}
