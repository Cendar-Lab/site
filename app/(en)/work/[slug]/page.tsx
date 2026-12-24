import Link from "next/link";
import { notFound } from "next/navigation";
import { profile } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { socialImages } from "@/lib/root-metadata";

export function generateStaticParams() { return profile.projects.map(p => ({ slug: p.id })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = profile.projects.find(project => project.id === slug);
  const title = p ? `${p.name} — ${p.label.toLowerCase()}` : "Project";
  return {
    title,
    description: p?.summary,
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      title: `${title} | Cendar Lab`,
      description: p?.summary,
      url: `/work/${slug}`,
      images: socialImages,
    },
  };
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = profile.projects.find(project => project.id === slug);
  if (!p) notFound();

  const schema = [
    breadcrumbs([["Selected work", "/#work"], [p.name, `/work/${slug}`]]),
  ];

  return <main id="main" className="inner-page">
    <Link className="back-link" href="/#work">← Back to selected work</Link>
    <div className="eyebrow">{p.label} / {p.name.toUpperCase()}</div>
    <h1>{p.name}</h1>
    <p className="case-focus">{p.focus}</p>
    <p>{p.summary}</p>
    <div className="tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div>
    <h2>The problem</h2>
    <p>{p.problem}</p>
    <h2>The approach</h2>
    <p>{p.approach}</p>
    <h2>The evidence</h2>
    <p className="evidence">{p.evidence}</p>
    <h2>Want to go deeper?</h2>
    <p>I can walk through the architecture, the decisions behind it and what I would change next.</p>
    <Link href="/#contact" className="button" data-track="contact_open">Discuss this work →</Link>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
  </main>;
}
