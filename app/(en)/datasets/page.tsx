import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader, PublicFooter, ProjectInquiry, publicStyles as s } from "@/components/public-site";
import { openDatasets, datasetUses } from "@/lib/datasets";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import d from "./datasets.module.css";
import { socialImages } from "@/lib/root-metadata";

const title = "Verified Datasets for LLM Training and RAG";
const description = "Open and custom domain datasets in Portuguese, with sources, licenses and machine-checked answers. Legal, electoral and math data formalized in Lean 4.";

export const metadata: Metadata = {
  title, description, alternates: { canonical: "/datasets" },
  openGraph: { title: `${title} | Cendar Lab`, description, url: "/datasets", images: socialImages },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description },
};

const tones = { emerald: s.badgeEmerald, indigo: s.badgeIndigo, amber: s.badgeAmber };

export default function DatasetsPage() {
  const schema = [
    { "@type": "DataCatalog", "@id": `${siteUrl}/datasets#catalog`, name: "Cendar Lab datasets", url: `${siteUrl}/datasets`, description,
      publisher: { "@id": `${siteUrl}/#organization` },
      dataset: openDatasets.map(dataset => ({ "@id": `${siteUrl}/datasets/${dataset.slug}#dataset` })) },
    breadcrumbs([["Datasets", "/datasets"]]),
  ];
  return <div className={s.shell}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <PublicHeader />
    <main id="main">
      <header className={d.page}>
        <p className={s.eyebrow}>DATASETS</p>
        <h1>Domain data for pre-training, post-training, RL and RAG.</h1>
        <p className={d.lede}>We build datasets inside one domain, with the source of every record and a check for every answer that can be checked. Start with the open ones.</p>
        <div className={s.actions}>
          <a className="button" href="#project-inquiry" data-track="contact_open">Request a sample dataset <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <section id="open" className={s.section} aria-labelledby="open-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>OPEN DATASETS · MIT</p><h2 id="open-heading">Three formalizations you can check today.</h2></div>
        <div className={s.serviceGrid}>{openDatasets.map(dataset => <article className={s.serviceCard} key={dataset.slug}>
          <div className={s.serviceHeader}><span className={`${s.badge} ${tones[dataset.tone]}`}>{dataset.badge}</span></div>
          <h3>{dataset.name}</h3>
          <p>{dataset.summary}</p>
          <p className={s.serviceExample}>{dataset.headline}</p>
          <Link className={s.ctaBtnSecondary} href={`/datasets/${dataset.slug}`}>See the dataset →</Link>
        </article>)}</div>
      </section>

      <section id="custom" className={s.section} aria-labelledby="custom-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>CUSTOM DATASETS</p><h2 id="custom-heading">Built for the stage you are training.</h2></div>
        <ol className={s.process}>{datasetUses.map(([name, body], i) => <li key={name}><span className={s.processNumber}>0{i + 1}</span><div><h3>{name}</h3><p>{body}</p></div></li>)}</ol>
      </section>

      <section id="delivery" className={s.section} aria-labelledby="delivery-heading">
        <div className={s.sectionIntro}>
          <p className={s.eyebrow}>WHAT EVERY DELIVERY INCLUDES</p>
          <h2 id="delivery-heading">You can trace every record.</h2>
          <ul className={d.list}>
            <li>The source of each record and the license that applies to it</li>
            <li>How each record was checked: by a proof checker, a test or a reviewer</li>
            <li>A sample before any contract, in a format agreed with you</li>
          </ul>
        </div>
      </section>
      <ProjectInquiry />
    </main>
    <PublicFooter />
  </div>;
}
