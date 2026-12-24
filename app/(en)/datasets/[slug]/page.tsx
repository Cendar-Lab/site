import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader, PublicFooter, ProjectInquiry, publicStyles as s } from "@/components/public-site";
import { openDatasets, githubUrl } from "@/lib/datasets";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { datasetSeoDescriptions } from "@/lib/seo-meta";
import d from "../datasets.module.css";
import { socialImages } from "@/lib/root-metadata";

export function generateStaticParams() { return openDatasets.map(dataset => ({ slug: dataset.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const dataset = openDatasets.find(item => item.slug === slug);
  if (!dataset) return {};
  const path = `/datasets/${dataset.slug}`;
  const description = datasetSeoDescriptions[dataset.slug] ?? dataset.description;
  return {
    title: dataset.name, description, alternates: { canonical: path },
    openGraph: { title: `${dataset.name} | Cendar Lab`, description, url: path, images: socialImages },
    twitter: { card: "summary_large_image", title: `${dataset.name} | Cendar Lab`, description },
  };
}

export default async function DatasetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dataset = openDatasets.find(item => item.slug === slug);
  if (!dataset) notFound();
  const path = `/datasets/${dataset.slug}`;
  const github = githubUrl(dataset);
  const schema = [
    { "@type": "Dataset", "@id": `${siteUrl}${path}#dataset`, name: dataset.name, description: dataset.description,
      url: `${siteUrl}${path}`, sameAs: github, license: "https://opensource.org/licenses/MIT", isAccessibleForFree: true,
      creator: { "@id": `${siteUrl}/#organization` }, inLanguage: "pt-BR", keywords: dataset.keywords,
      dateModified: dataset.measuredAt, ...(dataset.temporalCoverage ? { temporalCoverage: dataset.temporalCoverage } : {}),
      includedInDataCatalog: { "@id": `${siteUrl}/datasets#catalog` },
      distribution: [{ "@type": "DataDownload", encodingFormat: "application/zip", contentUrl: `${github}/archive/refs/heads/main.zip` }] },
    breadcrumbs([["Datasets", "/datasets"], [dataset.name, path]]),
  ];
  return <div className={s.shell}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <PublicHeader />
    <main id="main">
      <article className={d.page}>
        <Link className={d.back} href="/datasets">← All datasets</Link>
        <p className={s.eyebrow} style={{ marginTop: 28 }}>{dataset.badge.toUpperCase()} · OPEN DATASET · MIT</p>
        <h1>{dataset.name}</h1>
        <p className={d.lede}>{dataset.description}</p>
        <div className={s.actions}>
          <a className="button" href="#project-inquiry" data-track="contact_open">Request a sample or a custom set <span aria-hidden="true">↗</span></a>
          <a className={s.secondary} href={github}>View on GitHub</a>
        </div>

        <h2>In numbers</h2>
        <dl className={d.stats}>{dataset.stats.map(([label, value]) => <div key={label} style={{ display: "contents" }}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <p className={d.note}>From the repository README, measured on {dataset.measuredAt}.</p>

        <h2>What it covers</h2>
        <ul className={d.list}>{dataset.covers.map(item => <li key={item}>{item}</li>)}</ul>

        <h2>What it does not cover</h2>
        <ul className={d.list}>{dataset.limits.map(item => <li key={item}>{item}</li>)}</ul>

        <h2>What it is useful for</h2>
        <ul className={d.list}>{dataset.uses.map(item => <li key={item}>{item}</li>)}</ul>

        <h2>Check it yourself</h2>
        <p>Requires Linux and <a href="https://github.com/leanprover/elan">elan</a>; the Lean version is pinned in the repository.</p>
        <pre className={d.code}><code>{dataset.run.join("\n")}</code></pre>

        <h2>Source and license</h2>
        <p>{dataset.source} Code and proofs are under the MIT license.</p>
        {dataset.article && <p>Field note: <a className={d.inline} href={`/blog/${dataset.article.slug}`}>{dataset.article.title}</a>.</p>}
      </article>
      <ProjectInquiry headline="Need more data like this?" intro="Tell us the domain, the training stage and the volume. We reply with questions and a sample." />
    </main>
    <PublicFooter />
  </div>;
}
