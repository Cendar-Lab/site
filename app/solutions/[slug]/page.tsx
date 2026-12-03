import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cendar } from "@/lib/cendar";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, faqPage, jsonLd } from "@/lib/schema";
import { PublicHeader, PublicFooter, ProjectInquiry, publicStyles } from "@/components/public-site";
import s from "../../blog/blog.module.css";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return cendar.solutions.map(solution => ({ slug: solution.id })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const solution = cendar.solutions.find(item => item.id === slug);
  if (!solution) return {};
  return {
    title: solution.name,
    description: solution.description,
    alternates: { canonical: `/solutions/${slug}` },
    openGraph: {
      title: `${solution.name} | Cendar Lab`,
      description: solution.description,
      url: `/solutions/${slug}`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${solution.name} | Cendar Lab`,
      description: solution.description,
    },
  };
}
export default async function SolutionPage({ params }: Props) {
  const { slug } = await params; const solution = cendar.solutions.find(item => item.id === slug); if (!solution) notFound();
  const url = `${siteUrl}/solutions/${solution.id}`;
  const schema = [
    {
      "@type": "TechArticle",
      "@id": `${url}#article`,
      headline: solution.name,
      description: solution.description,
      url,
      inLanguage: "en",
      author: { "@id": `${siteUrl}/#organization` },
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    faqPage(url, [
      ["What happens before a build?", "We review the existing workflow and native platform features first. If custom development fits, scope, acceptance checks, milestones, pricing, and ongoing responsibilities are agreed before work starts."],
    ]),
    breadcrumbs([["Scoping guides", "/solutions"], [solution.name, `/solutions/${solution.id}`]]),
  ];
  return <div className={publicStyles.shell}><PublicHeader /><main id="main"><div className={s.breadcrumb}><Link href="/solutions">← Scoping guides</Link></div>
    <article className={s.article}><header><p className={s.eyebrow}>SCOPING GUIDE</p><h1>{solution.name}</h1><p className={s.subtitle}>{solution.description}</p></header>
      <aside className={s.disclaimer}>This page replaces an earlier product offer at the same URL. Cendar Lab scopes custom projects; it does not offer a standard agent subscription, a guaranteed delivery deadline, or a guaranteed business result.</aside>
      <section className={s.takeaways} id="pain-points"><h2>Questions to resolve first</h2><ul>{solution.questions.map(question => <li key={question}>{question}</li>)}</ul></section>
      <div className={s.body}><section id="how-it-works"><h2>One possible workflow</h2><p>{solution.example}</p><p>Illustrative example, not a live integration or customer result. Feasibility depends on the systems, APIs, permissions, data, and support requirements reviewed during scoping.</p></section><section id="faq"><h2>What happens before a build?</h2><p>We review the existing workflow and native platform features first. If custom development fits, scope, acceptance checks, milestones, pricing, and ongoing responsibilities are agreed before work starts.</p><Link href="/blog">Explore the engineering field notes →</Link></section></div>
    </article><div id="contact"><ProjectInquiry /></div>
  </main><PublicFooter /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} /></div>;
}
