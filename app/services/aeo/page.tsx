import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { aeo } from "@/lib/aeo";
import { siteUrl } from "@/lib/profile";
import { PublicHeader, PublicFooter, ProjectInquiry, publicStyles as s } from "@/components/public-site";
import { Icon } from "@/components/icon";
import { faqPage, breadcrumbs, jsonLd } from "@/lib/schema";

export const metadata: Metadata = {
  title: aeo.title,
  description: aeo.description,
  alternates: { canonical: aeo.path },
  openGraph: {
    title: `${aeo.title} | Cendar Lab`,
    description: aeo.description,
    url: aeo.path,
    images: [{ url: "/images/blog/aeo-readiness.png", width: 1200, height: 630, alt: "AEO strategy, discovery and verification framework for B2B websites." }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${aeo.title} | Cendar Lab`,
    description: aeo.description,
    images: ["/images/blog/aeo-readiness.png"],
  },
};

export default function AeoServicePage() {
  const url = `${siteUrl}${aeo.path}`;
  const schema = [
    { "@type": "Service", "@id": `${url}#service`, name: aeo.name, serviceType: "Answer Engine Optimization",
      description: aeo.description, url, provider: { "@id": `${siteUrl}/#organization` },
      image: `${siteUrl}/images/blog/aeo-readiness.png` },
    faqPage(url, aeo.faqs),
    breadcrumbs([["AEO services", aeo.path]]),
  ];
  return <div className={s.shell}>
    <PublicHeader />
    <main id="main">
      <section className={s.hero} aria-labelledby="aeo-heading">
        <div>
          <p className={s.eyebrow}>AEO & GEO SERVICES FOR B2B</p>
          <h1 id="aeo-heading">Make your expertise the answer buyers find.</h1>
          <p className={s.heroDescription}>Build a stronger presence in AI search with content that answers buying questions, technical foundations that support discovery and a clear plan for improving your most important pages.</p>
          <div className={s.actions}><a className="button" href="#project-inquiry" data-track="contact_open">Request an AEO audit <Icon /></a><Link className={s.secondary} href="/blog/aeo-readiness-checklist#audit-worksheet">Check your website’s readiness →</Link></div>
          <p className={s.caption}>Share your website and goals. We’ll discuss the scope of your audit.</p>
        </div>
        <figure className={s.serviceFigure}><Image src="/images/blog/aeo-readiness.svg" alt="AEO audit map: check access, answer quality, evidence and the next step before prioritizing work." width={1200} height={630} sizes="(max-width: 860px) 90vw, 520px" priority /><figcaption>An audit records the page, observed result and next check. The diagram is illustrative.</figcaption></figure>
      </section>
      <section id="aeo-audit" className={s.section} aria-labelledby="aeo-audit-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>DIAGNOSIS BEFORE MORE CONTENT</p><h2 id="aeo-audit-heading">Your next customer may start with an AI answer.</h2><p>Buyers are comparing options before they reach your website. Make your services easier to understand, support your claims and give readers a clear path to the next conversation.</p></div>
        <div className={s.process}>
          <article className={s.card}><h3>A finding you can inspect</h3><p>The page, observed behavior, evidence and impact. Unavailable data stays unmeasured; a sample does not certify the entire site.</p></article>
          <article className={s.card}><h3>A fix with an owner</h3><p>A prioritized backlog, proposed responsibilities and acceptance checks. Content, technical fixes and release approval are scoped separately.</p></article>
          <article className={s.card}><h3>A result you can verify</h3><p>Repeat the same check after an agreed change. A corrected page is an implementation result, not proof of a ranking or AI citation.</p></article>
        </div>
        <div className={s.serviceLinks}><Link className={s.secondary} href="/blog/aeo-readiness-checklist#audit-worksheet">Use the audit worksheet →</Link><Link className={s.secondary} href="/blog/aeo-readiness-checklist#implementation-example">See our internal implementation example</Link></div>
        <p className={s.caption}>Start with your public URL and the decision you need to make. Access, deliverables, price and timing are agreed after review. Do not send credentials or customer records.</p>
      </section>
      <section className={s.section} aria-labelledby="search-study-heading"><div className={s.sectionIntro}><p className={s.eyebrow}>THE CHANGING SEARCH JOURNEY</p><h2 id="search-study-heading">8% vs. 15%</h2><p>In Pew Research Center’s 2025 study, traditional search results received clicks on 8% of Google visits with an AI summary, compared with 15% without one.</p><p className={s.caption}>U.S. browsing panel, March 2025; observed behavior, not a forecast for your site. <a href="https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/">Source: Pew Research Center, July 2025</a>.</p></div></section>
      <section id="deliverables" className={s.section}>
        <div className={s.sectionIntro}><p className={s.eyebrow}>STRATEGY THROUGH IMPLEMENTATION</p><h2>Know what to fix. Have a team that can build it.</h2><p>Get a prioritized audit, buyer-focused content recommendations, scoped technical implementation and a measurement plan.</p></div>
        <div className={s.process}>{aeo.deliverables.map(item => <article className={s.card} key={item.title}><h3>{item.title}</h3><p>{item.body}</p><p><strong>Deliverable:</strong> {item.output}</p></article>)}</div>
      </section>
      <section className={s.section} aria-labelledby="aeo-process-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>AN EVIDENCE-LED PROCESS</p><h2 id="aeo-process-heading">Find the gap. Improve the page. Check the result.</h2></div>
        <ol className={s.process}>{aeo.process.map(([title, body], i) => <li key={title}><span className={s.processNumber}>0{i + 1}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}</ol>
      </section>
      <section className={`${s.section} ${s.faqSection}`} aria-labelledby="aeo-faq-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>SCOPE AND LIMITS</p><h2 id="aeo-faq-heading">Before an AEO project.</h2><p>Clear expectations matter more than a promise to appear in every answer.</p><Link className={s.secondary} href="/blog">Explore our engineering field notes →</Link></div>
        <div className={s.faq}>{aeo.faqs.map(([question, answer]) => <details key={question}><summary><span>{question}</span><Icon name="plus" /></summary><p>{answer}</p></details>)}</div>
      </section>
      <section className={s.section}><div className={s.sectionIntro}><p className={s.eyebrow}>GO DEEPER WHERE IT MATTERS</p><h2>Focused services. Useful reading.</h2><p>Choose a specific implementation need or start with the method behind AEO.</p></div><div className={s.serviceLinks}><Link className={s.secondary} href="/services/seo">Technical SEO & content →</Link><Link className={s.secondary} href="/services/email-marketing">B2B email marketing →</Link><Link className={s.secondary} href="/blog/what-is-aeo-and-how-it-relates-to-seo">What is AEO? →</Link><Link className={s.secondary} href="/blog/aeo-vs-geo-vs-seo">AEO, GEO or SEO? →</Link><Link className={s.secondary} href="/blog/which-ai-crawlers-should-you-allow">Which AI crawlers to allow →</Link><Link className={s.secondary} href="/blog/does-llms-txt-do-anything">Does llms.txt do anything? →</Link><Link className={s.secondary} href="/blog/how-to-measure-ai-citations">Measure AI citations →</Link><Link className={s.secondary} href="/blog/aeo-readiness-checklist">Website readiness checklist →</Link></div></section>
      <ProjectInquiry headline="Give buyers a clearer reason to choose your business." serviceSlug="aeo" />
    </main>
    <PublicFooter />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
  </div>;
}
