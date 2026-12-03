import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { blogArticles, readingMinutes } from "@/lib/blog";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { PublicHeader, PublicFooter, publicStyles } from "@/components/public-site";
import s from "./blog.module.css";

export const metadata: Metadata = {
  title: "AEO, SEO & AI Automation Guides",
  description: "Explore practical AEO, SEO, AI agent and automation guides. Get checklists, architecture insights and ideas for your next business project.",
  alternates: { canonical: "/blog" },
  openGraph: { title: "AEO, SEO & AI Automation Guides | Cendar Lab", description: "Explore practical AEO, SEO, AI agent and automation guides. Get checklists, architecture insights and ideas for your next business project.", url: "/blog" },
  twitter: { card: "summary_large_image", title: "AEO, SEO & AI Automation Guides | Cendar Lab", description: "Explore practical AEO, SEO, AI agent and automation guides. Get checklists, architecture insights and ideas for your next business project." },
};

/** Editorial clusters. Each one names the question it answers, not a keyword. */
const clusters = [
  { title: "AEO and search", body: "Make a useful page findable, readable and measurable.", links: [["What is AEO?", "/blog/what-is-aeo-and-how-it-relates-to-seo"], ["AEO, GEO or SEO?", "/blog/aeo-vs-geo-vs-seo"], ["Website readiness checklist", "/blog/aeo-readiness-checklist"]] },
  { title: "Model decisions", body: "Check the task, evidence and limits before choosing a model.", links: [["September model updates", "/blog/ai-model-updates-september-2026"], ["Jev by TypeSafe AI", "/blog/jev-typesafe-system-one-decision-model"], ["Evaluate Hugging Face models", "/blog/how-to-evaluate-hugging-face-models"]] },
  { title: "Coding agents", body: "Understand the software around the model and how to compare it.", links: [["What is a harness?", "/blog/what-is-an-ai-agent-harness"], ["Codex, Claude Code and Pi", "/blog/codex-claude-code-pi-coding-harnesses"], ["Sandbox or microVM?", "/blog/sandbox-vs-microvm-for-ai-agents"]] },
  { title: "Tools and orchestration", body: "Give each action an owner, permission boundary and recovery path.", links: [["MCP in production", "/blog/model-context-protocol-in-production"], ["Agent orchestration", "/blog/agent-orchestration-mcp-tools"], ["Scope a CRM integration", "/blog/how-to-scope-a-crm-integration"]] },
] as const;

export default function BlogIndexPage() {
  const schema = [
    { "@type": "Blog", "@id": `${siteUrl}/blog#blog`, name: "Cendar Lab — Field notes", url: `${siteUrl}/blog`,
      description: "Evidence-led guides on AEO, SEO and applied AI engineering.", inLanguage: "en",
      publisher: { "@id": `${siteUrl}/#organization` } },
    { "@type": "ItemList", "@id": `${siteUrl}/blog#list`, itemListOrder: "https://schema.org/ItemListUnordered",
      numberOfItems: blogArticles.length,
      itemListElement: blogArticles.map((article, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl}/blog/${article.slug}`, name: article.title })) },
    breadcrumbs([["Field notes", "/blog"]]),
  ];
  const [featured, ...rest] = blogArticles;
  return <div className={publicStyles.shell}>
    <PublicHeader inquiry="/#project-inquiry" />
    <main id="main">
      <header className={s.hero}>
        <p className={s.eyebrow}>CENDAR FIELD NOTES</p>
        <h1>Find your next growth <em>or automation opportunity.</em></h1>
        <p className={s.lede}>Practical guides to AI search, smarter workflows and the systems behind them. Find an idea you can apply to your website, your team or your next project.</p>
        <p className={s.byline}>Written and edited at Cendar Lab by <Link href="/resume">Moisés Costa</Link> · {blogArticles.length} guides · Updated September 2026</p>
      </header>

      <section className={s.clusters} aria-label="Where to start">
        {clusters.map(cluster => <div key={cluster.title} className={s.cluster}>
          <h2>{cluster.title}</h2><p>{cluster.body}</p>
          <ul>{cluster.links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
        </div>)}
      </section>

      <section className={s.articleGrid} aria-label="All guides">
        <article className={s.featured}>
          {featured.image && <Image className={s.cardImage} src={featured.image.src} alt={featured.image.alt} width={featured.image.width} height={featured.image.height} sizes="(max-width: 1200px) 90vw, 1096px" priority />}
          <div className={s.featuredCopy}>
            <div className={s.articleMeta}><span className={s.chip}>{featured.category}</span><span>≈ {readingMinutes(featured)} min read</span></div>
            <h2><Link href={`/blog/${featured.slug}`}>{featured.title}</Link></h2>
            <p>{featured.summary}</p>
            <Link className={s.readLink} href={`/blog/${featured.slug}`}>Read the guide <span aria-hidden="true">↗</span><span className="sr-only">: {featured.title}</span></Link>
          </div>
        </article>
        {rest.map(article => <article key={article.slug} className={s.card}>
          {article.image && <Image className={s.cardImage} src={article.image.src} alt={article.image.alt} width={article.image.width} height={article.image.height} sizes="(max-width: 700px) 90vw, 500px" />}
          <div className={s.articleMeta}><span className={s.chip}>{article.category}</span><span>≈ {readingMinutes(article)} min read</span></div>
          <h2><Link href={`/blog/${article.slug}`}>{article.title}</Link></h2>
          <p>{article.summary}</p>
          <Link className={s.readLink} href={`/blog/${article.slug}`}>Read the guide <span aria-hidden="true">↗</span><span className="sr-only">: {article.title}</span></Link>
        </article>)}
      </section>

      <aside className={s.callout}>
        <h2>Let’s move your project forward.</h2>
        <p>Tell us what you want to improve. We’ll review your goals and discuss the next step.</p>
        <Link className="button" href="/#project-inquiry" data-track="contact_open">Discuss your project →</Link>
      </aside>
    </main>
    <PublicFooter />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
  </div>;
}
