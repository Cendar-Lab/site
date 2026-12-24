import type { Metadata } from "next";
import Link from "next/link";
import { publicStyles } from "@/components/public-site";
import { PtHeader, PtFooter, PtInquiry } from "@/components/public-site-pt";
import { ptArticles } from "@/lib/blog-pt";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import s from "../../(en)/blog/blog.module.css";
import { socialImages } from "@/lib/root-metadata";

const title = "Blog: IA no Escritório de Advocacia";
const description = "Guias para usar IA no escritório sem citar decisão falsa: o que os tribunais decidiram, o que medimos em cada IA e como conferir antes de protocolar.";
const path = "/pt/blog";

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { title: `${title} | Cendar Lab`, description, url: path, locale: "pt_BR", images: socialImages },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description },
};

export default function PtBlogPage() {
  const schema = [
    { "@type": "Blog", "@id": `${siteUrl}${path}#blog`, name: "Cendar Lab: IA no escritório", url: `${siteUrl}${path}`, description, inLanguage: "pt-BR", publisher: { "@id": `${siteUrl}/#organization` } },
    breadcrumbs([["Português", "/pt"], ["Blog", path]]),
  ];
  return <div className={publicStyles.shell}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <PtHeader />
    <main id="main">
      <header className={s.hero}><h1>IA no escritório, com fonte conferida.</h1></header>
      <section className={s.articleGrid} aria-label="Artigos">
        {ptArticles.map(article => <article key={article.slug} className={s.card}>
          <h2><Link href={`${path}/${article.slug}`}>{article.title}</Link></h2>
          <p>{article.summary}</p>
        </article>)}
      </section>
      <PtInquiry entryPoint="teste" headline="Que IA o escritório usa hoje?" intro="Medimos quanto ela erra em casos da área de vocês." />
    </main>
    <PtFooter />
  </div>;
}
