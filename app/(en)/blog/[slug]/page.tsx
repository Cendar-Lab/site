import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { blogArticles, readingMinutes } from "@/lib/blog";
import { siteUrl, profile } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { PublicHeader, PublicFooter, ProjectInquiry, publicStyles } from "@/components/public-site";
import { blogSeo } from "@/lib/seo-meta";
import s from "../blog.module.css";
const brandImage = { src: "/social-card.png", socialSrc: "/social-card.png", width: 1200, height: 630, alt: "Cendar Lab: domain AI agents and verified training datasets", caption: "Cendar Lab social card." };
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return blogArticles.map(a => ({ slug: a.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const original = blogArticles.find(a => a.slug === slug);
  const article = original ? { ...original, image: original.image || brandImage } : undefined;
  if (!article) return {};
  const seo = blogSeo[article.slug];
  const description = seo?.description ?? article.summary;
  return { title: seo?.title ?? article.title, description, alternates: { canonical: `/blog/${article.slug}` },
    openGraph: { title: article.title, description, type: "article", url: `/blog/${article.slug}`, modifiedTime: article.updatedAt, ...(article.publishedAt ? { publishedTime: article.publishedAt } : {}), ...(article.image ? { images: [{ url: article.image.socialSrc, width: article.image.width, height: article.image.height, alt: article.image.alt }] } : {}) },
    ...(article.image ? { twitter: { card: "summary_large_image", title: article.title, description, images: [article.image.socialSrc] } } : {}) };
}
export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const original = blogArticles.find(a => a.slug === slug);
  const article = original ? { ...original, image: original.image || brandImage } : undefined; if (!article) notFound();
  const url = `${siteUrl}/blog/${article.slug}`;
  const schema = [
    { "@type": "BlogPosting", "@id": `${url}#article`, headline: article.title, description: article.summary, dateModified: article.updatedAt,
      ...(article.publishedAt ? { datePublished: article.publishedAt } : {}), articleSection: article.category,
      author: { "@id": `${siteUrl}/#organization` }, editor: { "@id": `${siteUrl}/resume#person` },
      publisher: { "@id": `${siteUrl}/#organization` }, mainEntityOfPage: url, isPartOf: { "@id": `${siteUrl}/blog#blog` },
      inLanguage: "en", ...(article.image ? { image: `${siteUrl}${article.image.socialSrc}` } : {}), ...(article.sources?.length ? { citation: article.sources.map(source => source.url) } : {}) },
    breadcrumbs([["Field notes", "/blog"], [article.title, `/blog/${article.slug}`]]),
  ];
  return <div className={publicStyles.shell}><PublicHeader /><main id="main">
    <div className={s.breadcrumb}><Link href="/blog">← Field notes</Link><span>{article.category}</span></div>
    <article className={s.article}>
      <header><p className={s.eyebrow}>{article.category}</p><h1>{article.title}</h1><p className={s.subtitle}>{article.summary}</p><div className={s.articleMeta}><span>Cendar Lab · edited by <Link prefetch={false} href="/resume">{profile.name}</Link></span><span>Updated <time dateTime={article.updatedAt}>{article.updatedAt}</time></span><span>≈ {readingMinutes(article)} min read</span></div></header>
      {article.image && <figure className={s.cover}><Image src={article.image.src} alt={article.image.alt} width={article.image.width} height={article.image.height} sizes="(max-width: 860px) calc(100vw - 40px), 780px" loading="eager" /><figcaption>{article.image.caption}</figcaption></figure>}
      {article.disclaimer && <aside role="note" className={s.disclaimer}>{article.disclaimer}</aside>}
      {article.sections.filter(section => section.id && section.download).map(section => <aside key={section.id} className={s.callout}><a href={`#${section.id}`}>Jump to the worksheet and blank CSV ↓</a></aside>)}
      <aside className={s.takeaways}><h2>Decisions to take into the project</h2><ul>{article.takeaways.map(item => <li key={item}>{item}</li>)}</ul></aside>
      <nav className={s.contents} aria-label="In this guide"><h2>In this guide</h2><ol>{article.sections.map((section, i) => <li key={section.heading}><a href={`#${section.id ?? `section-${i + 1}`}`}>{section.heading}</a></li>)}</ol>{article.sources?.length ? <a href="#sources">Sources and scope</a> : null}</nav>
      <div id="article-body" className={s.body}>{article.sections.map((section, i) => <section id={section.id ?? `section-${i + 1}`} key={section.heading}>
        <h2>{section.heading}</h2>{section.paragraphs.map(text => <p key={text}>{text}</p>)}
        {section.items && <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>}
        {section.steps && <ol>{section.steps.map(step => <li key={step}>{step}</li>)}</ol>}
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- região rolável da tabela precisa de foco para rolar pelo teclado (WCAG 2.1.1) */}
        {section.table && <div className={s.tableScroll} role="region" aria-label={section.table.caption} tabIndex={0}><table><caption>{section.table.caption}</caption><thead><tr>{section.table.headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead><tbody>{section.table.rows.map(row => <tr key={row[0]}>{row.map((cell, column) => column === 0 ? <th scope="row" key={column}>{cell}</th> : <td key={column}>{cell}</td>)}</tr>)}</tbody></table></div>}
        {section.download && <p className={s.download}><a href={section.download.href} download>{section.download.label}</a></p>}
        {section.sourceIds?.length ? <p className={s.citations}>References: {section.sourceIds.map(id => {
          const source = article.sources?.find(item => item.id === id);
          return source ? <a key={id} href={`#source-${id}`}>{source.title}</a> : null;
        })}</p> : null}
      </section>)}</div>
      {article.sources?.length ? <section id="sources" className={s.sources} aria-labelledby="sources-heading"><h2 id="sources-heading">Sources and scope</h2><p>{article.sourcesNote ?? "By Cendar Lab. This guide references the documentation below; it does not imply vendor affiliation or a comparative test. Consult the scope note for the distinction between documented facts, recommendations and illustrative examples."}</p><ul>{article.sources.map(source => <li id={`source-${source.id}`} key={source.id}><a href={source.url}>{source.title}</a><p>{source.note} Consulted <time dateTime={source.accessedAt}>{source.accessedAt}</time>.</p></li>)}</ul></section> : null}
      <section className={s.related}><h2>Read next</h2>{article.relatedSlugs.map(related => blogArticles.find(a => a.slug === related)).filter(a => a !== undefined).map(a => <Link prefetch={false} key={a.slug} href={`/blog/${a.slug}`}>{a.title} →</Link>)}</section>
      {article.serviceLink && <aside className={s.callout}><h2>Need help with implementation?</h2><Link className={publicStyles.secondary} href={article.serviceLink.href}>{article.serviceLink.label} →</Link></aside>}
    </article>
    <ProjectInquiry entryPoint="blog" />
  </main><PublicFooter /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} /></div>;
}
