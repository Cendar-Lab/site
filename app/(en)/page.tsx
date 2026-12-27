import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PublicHeader, PublicFooter, ProjectInquiry, FounderNote, publicStyles as s } from "@/components/public-site";
import { listedArticles, readingMinutes } from "@/lib/blog";
import { siteUrl } from "@/lib/profile";
import { openDatasets, datasetUses as uses } from "@/lib/datasets";
import { socialImages } from "@/lib/root-metadata";

const title = "Brazilian Legal Training Data & AI Agents | Cendar Lab";
const description = "Brazilian legal datasets you can verify: the 1988 Constitution in Lean 4 and STJ precedents, each answer tied to its source, for training and RAG.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: siteUrl, languages: { en: "/", "pt-BR": "/pt", "x-default": "/" } },
  openGraph: { title, description, url: siteUrl, siteName: "Cendar Lab", locale: "en_US", type: "website", images: socialImages },
  twitter: { card: "summary_large_image", title, description },
};

const datasetIcons = ["codigo", "busca", "ia"];
const tones = { emerald: s.badgeEmerald, indigo: s.badgeIndigo, amber: s.badgeAmber };

const featuredSlugs = ["measuring-legal-citation-hallucination-portuguese", "brazilian-legal-data-official-sources", "brazil-constitution-1988-lean-dataset"];

export default function Home() {
  const featuredNotes = featuredSlugs.flatMap(slug => listedArticles.filter(article => article.slug === slug));
  return <div className={s.shell}>
    <PublicHeader />
    <main id="main">
      <section className={s.hero}>
        <div>
          <p className={s.eyebrow}>BRAZILIAN LEGAL DATA AND AGENTS</p>
          <h1>Brazilian law, <em>as data you can verify.</em></h1>
          <p className={s.heroDescription}>
            Datasets built from Brazil’s Constitution and STJ precedents, with every answer tied to the article or thesis it came from. For pre-training, post-training, RL and RAG, and for the legal agents that use them.
          </p>
          <div className={s.actions}>
            <a className="button" href="#project-inquiry" data-track="contact_open">
              Request a sample dataset <span aria-hidden="true">↗</span>
            </a>
            <Link className={s.secondary} href="/datasets/brazilian-legal-data">See the legal dataset</Link>
          </div>
          <p className={s.caption}>Open today: the 1988 Constitution in Lean 4, 393 theorems checked by the kernel.</p>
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
          <p>Three formalizations under the MIT license. Every proof in them is checked by the Lean kernel.</p>
        </div>
        <div className={s.serviceGrid}>
          {openDatasets.map((dataset, i) => (
            <article className={s.serviceCard} key={dataset.slug}>
              <div className={s.serviceHeader}>
                <span className={s.number} aria-hidden="true">0{i + 1}</span>
                {/* oxlint-disable-next-line next/no-img-element -- ícone SVG estático de 32 px; o otimizador não reduz SVG */}
                <img className={s.serviceIcon} src={`/brand-elements/cendar-lab/${datasetIcons[i]}.svg`} alt="" aria-hidden="true" width="32" height="32" />
                <span className={`${s.badge} ${tones[dataset.tone]}`}>{dataset.badge}</span>
              </div>
              <h3>{dataset.name}</h3>
              <p>{dataset.summary}</p>
              <p className={s.serviceExample}>{dataset.headline}</p>
              <Link className={s.ctaBtnSecondary} href={`/datasets/${dataset.slug}`}>See the dataset →</Link>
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
          <Link className={s.secondary} href="/agents">How we build domain agents →</Link>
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
              <h3><Link prefetch={false} href={`/blog/${note.slug}`}>{note.title}</Link></h3>
              <p>{note.summary}</p>
            </article>
          ))}
        </div>
        <Link className={s.secondary} href="/blog">See all {listedArticles.length} field notes →</Link>
      </section>

      <ProjectInquiry />
    </main>
    <PublicFooter />
  </div>;
}
