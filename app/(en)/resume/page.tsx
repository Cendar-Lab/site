import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { socialImages } from "@/lib/root-metadata";

export const metadata: Metadata = {
  title: "Résumé — Python & AI Engineering",
  description: `${profile.name} — ${profile.title}. Background, technical focus, experience and selected software engineering projects at Cendar Lab.`,
  alternates: { canonical: "/resume" },
  openGraph: {
    title: "Résumé — Python & AI Engineering | Cendar Lab",
    description: `${profile.name} — ${profile.title}. Background, technical focus, experience and selected software engineering projects.`,
    url: "/resume",
    images: socialImages,
  },
  twitter: { card: "summary_large_image" },
};

export default function Resume() {
  const schema = [
    breadcrumbs([["Résumé", "/resume"]]),
  ];

  return <main id="main" className="inner-page">
    <Link className="back-link" href="/">← Back to portfolio</Link>
    <div className="resume-top">
      <div><h1>{profile.name}</h1><p>{profile.title}</p></div>
      <div className="resume-actions">
        <a className="button" href="/moises-costa-resume.pdf" download data-track="resume_download">Download PDF</a>
        <a className="text-link" href="/moises-costa-curriculo-pt.pdf" download lang="pt-BR">Currículo em português</a>
        <button className="print-button" data-print>Print</button>
        <button className="print-button" data-privacy-settings>Analytics preferences</button>
      </div>
    </div>
    <p className="resume-contact">{profile.location} · UTC−3<br/><a href={`mailto:${profile.email}`}>{profile.email}</a><br/><a href={profile.linkedin}>linkedin.com/in/moises-costa-rj</a> · <a href={profile.github}>github.com/Finish-Him</a></p>
    <h2>Profile</h2>
    <p>{profile.summary} My focus is on clear data contracts, validation, maintainability and observability.</p>
    <h2>Technical focus</h2>
    {profile.skillGroups.map(g => <div key={g.name}><h3>{g.name}</h3><p>{g.items.join(" · ")}</p></div>)}
    <h2>Experience</h2>
    {profile.experience.map(e => <section className="resume-entry" key={e.period}><h3>{e.title}</h3><small>{e.company} | {e.period}</small><p>{e.description}</p></section>)}
    <h2>Education</h2>
    <section className="resume-entry"><h3>{profile.education.course}</h3><small>{profile.education.institution} | {profile.education.period}</small></section>
    <h2>Selected work</h2>
    {profile.projects.map(p => <section className="resume-entry" key={p.id}><h3>{p.name}</h3><p>{p.summary}</p><small>{p.tags.join(" · ")}</small></section>)}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
  </main>;
}
