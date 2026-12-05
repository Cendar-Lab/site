import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PublicHeader, PublicFooter, ProjectInquiry, FounderNote, publicStyles as s } from "@/components/public-site";
import { blogArticles, readingMinutes } from "@/lib/blog";
import { workflow } from "@/lib/workflow";
import { aeo } from "@/lib/aeo";
import { siteUrl, profile } from "@/lib/profile";
import { jsonLd } from "@/lib/schema";

export const metadata: Metadata = {
  title: { absolute: "AEO, SEO & AI Automation for B2B | Cendar Lab" },
  description: "Connect search visibility with business execution. Cendar Lab offers AEO, technical SEO, email marketing and AI automation for B2B teams.",
  alternates: { canonical: siteUrl },
  openGraph: {
    title: "AEO, SEO & AI Automation for B2B | Cendar Lab",
    description: "Connect search visibility with business execution. Cendar Lab offers AEO, technical SEO, email marketing and AI automation for B2B teams.",
    url: siteUrl,
    siteName: "Cendar Lab",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AEO, SEO & AI Automation for B2B | Cendar Lab",
    description: "Connect search visibility with business execution. Cendar Lab offers AEO, technical SEO, email marketing and AI automation for B2B teams.",
  },
};

type Service = {
  title: string;
  badge: { text: string; className: string };
  body: string;
  href: string;
  label: string;
  example: string;
  extra?: [string, string][];
};

const serviceIcons = ["busca", "ia", "nuvem", "codigo"];

const services: Service[] = [
  { title: "Show up for the questions that matter.", badge: { text: "Search visibility", className: s.badgeEmerald }, body: "AEO, SEO and content that explain your expertise where buyers research their options.", example: "Start with the pages that shape your next customer’s decision.", href: aeo.path, label: "Explore search visibility services", extra: [["Technical SEO", "/services/seo"]] },
  { title: "Keep the conversation moving.", badge: { text: "Email marketing", className: s.badgeIndigo }, body: "Email journeys that give interested readers a useful reason to return.", example: "Connect signup, welcome content and the next sales conversation.", href: "/services/email-marketing", label: "Plan your email program" },
  { title: "Move work across your tools.", badge: { text: "Workflow automation", className: s.badgeSky }, body: "Connect the handoffs between sales, onboarding and delivery.", example: "Put client details and the next task where your team needs them.", href: workflow.path, label: "Explore workflow automation" },
  { title: "Put AI to work on a defined business task.", badge: { text: "AI engineering", className: s.badgeAmber }, body: "Agents, voice systems and inference infrastructure shaped around your workload.", example: "Start with a useful outcome, then choose the model and systems to support it.", href: "/services/ai-workload-infrastructure", label: "Explore AI engineering", extra: [["Voice AI", "/services/voice-ai-systems"], ["SRE agents", "/services/autonomous-sre-agents"]] },
];

export default function Home() {
  const featuredNotes = blogArticles.slice(0, 3);
  const schema = [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Cendar Lab",
      url: siteUrl,
      description:
        "AEO and SEO services for B2B websites, plus scoped AI, cloud and workflow engineering.",
      founder: { "@id": `${siteUrl}/resume#person` },
      sameAs: ["https://github.com/Cendar-Lab"],
      knowsAbout: [
        "Answer Engine Optimization",
        "Model Context Protocol",
        "AI Agent Readiness",
        "Inference FinOps",
        "Retrieval-Augmented Generation",
        "Cloud Infrastructure",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Cendar Lab",
      inLanguage: "en-US",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/resume#person`,
      name: profile.name,
      jobTitle: profile.title,
      url: `${siteUrl}/resume`,
      sameAs: [profile.linkedin, profile.github],
      worksFor: { "@id": `${siteUrl}/#organization` },
    },
  ];

  return <div className={s.shell}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd(schema) }}
    />
    <PublicHeader />
    <main id="main">
      <section className={s.hero}>
        <div>
          <p className={s.eyebrow}>AEO, SEO & AI ENGINEERING FOR B2B</p>
          <h1>Get found. Earn trust. <em>Win the next conversation.</em></h1>
          <p className={s.heroDescription}>
            Bring the right buyers closer to your business with AEO, technical SEO and content built around their questions. Connect that demand to email, automation and AI systems that help your team deliver.
          </p>
          <div className={s.actions}>
            <Link className="button" href={aeo.path}>
              Explore AEO services <span aria-hidden="true">↗</span>
            </Link>
            <Link className={s.secondary} href={workflow.path}>Find your automation opportunity</Link>
          </div>
          <p className={s.caption}>Work directly with the engineer shaping your strategy and building your solution.</p>
        </div>
        <aside className={s.heroNote}>
          {/* oxlint-disable-next-line next/no-img-element -- arte estática já em webp, no tamanho final; next/image mudaria o markup e o LCP medido */}
          <img className={s.heroNoteArt} src="/brand-elements/cendar-lab/blocos-conectados-3d.webp" alt="" width="640" height="640" fetchPriority="high" />
          <p className={s.eyebrow}>FROM QUESTION TO PROJECT</p>
          <h2>Start with one page or one handoff.</h2>
          <p>Bring the URL, process or decision that is causing friction. We turn it into a reviewable scope.</p>
          <div style={{ marginBlock: "18px 12px" }}>
            <Link className={s.ctaBtnPrimary} href="/solutions">
              See scoping guides →
            </Link>
          </div>
          <ul>
            <li>What is failing or unclear?</li>
            <li>Which facts and access can we verify?</li>
            <li>What change can the team review?</li>
          </ul>
        </aside>
      </section>

      <section id="services" className={s.section}>
        <div className={s.sectionIntro}>
          <p className={s.eyebrow}>CHOOSE THE PROBLEM TO SOLVE</p>
          <h2>Build the path from discovery to delivery.</h2>
          <p>
            Start with the question your audience cannot answer or the task your team still handles by hand.
          </p>
        </div>
        <div className={s.serviceGrid}>
          {services.map((service, i) => (
            <article className={s.serviceCard} key={service.title}>
              <div className={s.serviceHeader}>
                <span className={s.number} aria-hidden="true">0{i + 1}</span>
                {/* oxlint-disable-next-line next/no-img-element -- ícone SVG estático de 32 px; o otimizador não reduz SVG */}
                <img className={s.serviceIcon} src={`/brand-elements/cendar-lab/${serviceIcons[i]}.svg`} alt="" aria-hidden="true" width="32" height="32" />
                <span className={`${s.badge} ${service.badge.className}`}>{service.badge.text}</span>
              </div>
              <h3>{service.title}</h3>
              <p>{service.body}</p>
              
              <p className={s.serviceExample}>{service.example}</p>

              <Link className={s.ctaBtnSecondary} href={service.href}>
                {service.label} →
              </Link>
              
              {service.extra && (
                <div className={s.serviceLinks}>
                  {service.extra.map(([label, href]) => (
                    <Link key={href} href={href}>{label}</Link>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className={s.section} aria-labelledby="approach-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>3 STEPS TO YOUR NEXT PROJECT</p><h2 id="approach-heading">From your business challenge to a working solution.</h2></div>
        <ol className={s.process}>{[
          ["Find the opportunity", "Identify where buyers lose the thread or your team loses time. Define the outcome and scope."],
          ["Build the solution", "Turn the agreed priorities into content, integrations or AI systems your team can use."],
          ["Measure what changes", "Verify the implementation and review the business signals that matter to your project."],
        ].map(([title, body], i) => <li key={title}><span className={s.processNumber}>0{i + 1}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}</ol>
      </section>
      <FounderNote />

      <section id="notes" className={s.section} aria-labelledby="notes-heading">
        <div className={s.splitHeading}>
          <div>
            <p className={s.eyebrow}>FIELD NOTES</p>
            <h2 id="notes-heading">Read the method <em>behind</em> the work.</h2>
          </div>
          <p>
            These guides explain product choices, technical boundaries and what needs testing before use.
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
              <h3><Link href={`/blog/${note.slug}`}>{note.title}</Link></h3>
              <p>{note.summary}</p>
            </article>
          ))}
        </div>
        <Link className={s.secondary} href="/blog">See all {blogArticles.length} field notes →</Link>
      </section>

      <ProjectInquiry headline="What is slowing your next stage of growth?" intro="Tell us where buyers lose the thread or your team loses time. We’ll help define the next project." />
    </main>
    <PublicFooter />
  </div>;
}
