import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publicStyles } from "@/components/public-site";
import { PtHeader, PtFooter, PtInquiry } from "@/components/public-site-pt";
import { ptArticles } from "@/lib/blog-pt";
import { profile, siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import s from "../../../(en)/blog/blog.module.css";

type Props = { params: Promise<{ slug: string }> };
const image = { url: "/social-card.png", width: 1200, height: 630, alt: "Cendar Lab" };
const day = (iso: string) => iso.split("-").reverse().join("/");

export function generateStaticParams() { return ptArticles.map(article => ({ slug: article.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = ptArticles.find(a => a.slug === slug);
  if (!article) return {};
  const { title, summary: description } = article;
  const path = `/pt/blog/${slug}`;
  return { title, description, alternates: { canonical: path },
    openGraph: { title, description, type: "article", url: path, locale: "pt_BR", publishedTime: article.publishedAt, modifiedTime: article.updatedAt, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] } };
}

export default async function PtArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = ptArticles.find(a => a.slug === slug);
  if (!article) notFound();
  const url = `${siteUrl}/pt/blog/${slug}`;
  const sources = article.sources ?? [];
  const schema = [
    { "@type": "BlogPosting", "@id": `${url}#article`, headline: article.title, description: article.summary, datePublished: article.publishedAt, dateModified: article.updatedAt,
      articleSection: article.category, inLanguage: "pt-BR", author: { "@id": `${siteUrl}/#organization` }, editor: { "@id": `${siteUrl}/resume#person` },
      publisher: { "@id": `${siteUrl}/#organization` }, mainEntityOfPage: url, isPartOf: { "@id": `${siteUrl}/pt/blog#blog` }, image: `${siteUrl}${image.url}`, citation: sources.map(source => source.url) },
    breadcrumbs([["Português", "/pt"], ["Blog", "/pt/blog"], [article.title, `/pt/blog/${slug}`]]),
  ];
  return <div className={publicStyles.shell}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <PtHeader />
    <main id="main">
      <div className={s.breadcrumb}><Link href="/pt/blog">← Blog</Link></div>
      <article className={s.article}>
        <header><h1>{article.title}</h1><p className={s.subtitle}>{article.summary}</p>
          <div className={s.articleMeta}><span>Cendar Lab · edição de <Link href="/resume" hrefLang="en">{profile.name}</Link></span><span>Atualizado em <time dateTime={article.updatedAt}>{day(article.updatedAt)}</time></span></div></header>
        <nav className={s.contents} aria-label="Neste artigo"><h2>Neste artigo</h2><ol>{article.sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.heading}</a></li>)}</ol></nav>
        <div id="article-body" className={s.body}>{article.sections.map(section => <section id={section.id} key={section.heading}>
          <h2>{section.heading}</h2>{section.paragraphs.map(text => <p key={text}>{text}</p>)}
          {section.items && <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>}
          {section.steps && <ol>{section.steps.map(step => <li key={step}>{step}</li>)}</ol>}
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- região rolável da tabela precisa de foco para rolar pelo teclado (WCAG 2.1.1) */}
          {section.table && <div className={s.tableScroll} role="region" aria-label={section.table.caption} tabIndex={0}><table style={{ minWidth: 0 }}><caption>{section.table.caption}</caption>
            <thead><tr>{section.table.headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
            <tbody>{section.table.rows.map(([name, ...cells]) => <tr key={name}><th scope="row">{section.rowLinks?.[name] ? <a href={section.rowLinks[name]}>{name}</a> : name}</th>{cells.map((cell, i) => <td key={section.table!.headers[i + 1]}>{cell}</td>)}</tr>)}</tbody></table></div>}
          {section.links?.map(link => <p key={link.href}><Link href={link.href}>{link.label}</Link></p>)}
          {section.download && <p className={s.download}><a href={section.download.href} download>{section.download.label}</a></p>}
          {section.sourceIds && <p className={s.citations}>Fontes: {sources.filter(source => section.sourceIds!.includes(source.id)).map(source => <a key={source.id} href={source.url}>{source.title}</a>)}</p>}
        </section>)}</div>
        <section id="fontes" className={s.sources} aria-labelledby="fontes-heading"><h2 id="fontes-heading">Fontes</h2>
          <ul>{sources.map(source => <li key={source.id}><a href={source.url}>{source.title}</a><p>{source.note} Consulta em <time dateTime={source.accessedAt}>{day(source.accessedAt)}</time>.</p></li>)}</ul></section>
        <section className={s.related}><h2>Leia também</h2>{ptArticles.filter(other => article.relatedSlugs.includes(other.slug)).map(other => <Link key={other.slug} href={`/pt/blog/${other.slug}`}>{other.title} →</Link>)}</section>
      </article>
      <PtInquiry entryPoint="teste" headline="Quanto erra a IA do seu escritório?" intro="Medimos em 20 a 40 casos da área de vocês, com preço fechado antes de começar." />
    </main>
    <PtFooter />
  </div>;
}
