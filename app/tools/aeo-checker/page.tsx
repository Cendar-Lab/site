import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/lib/profile";
import { PublicHeader, PublicFooter, publicStyles as s } from "@/components/public-site";
import { AeoAnalyzer } from "@/components/AeoAnalyzer";
import { NewsletterCapture } from "@/components/newsletter-capture";
import { jsonLd, breadcrumbs } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Free AEO & Agent Readiness Analyzer",
  description:
    "Review Schema.org markup, search and training crawler access, and optional /llms.txt discovery. Browser-based checks do not predict rankings or AI citations.",
  alternates: { canonical: "/tools/aeo-checker" },
  openGraph: {
    title: "Free AEO & Agent Readiness Analyzer | Cendar Lab",
    description:
      "Review structured data, search and training crawler directives, and optional /llms.txt. No ranking or citation guarantees.",
    url: "/tools/aeo-checker",
    images: [{ url: "/images/blog/structured-data-ai.png", width: 1200, height: 630, alt: "Cendar Lab AEO & Agent Readiness Analyzer" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free AEO & Agent Readiness Analyzer | Cendar Lab",
    description:
      "Review structured data, crawler directives, and optional /llms.txt; results do not predict citations.",
    images: ["/images/blog/structured-data-ai.png"],
  },
};

export default function AeoCheckerPage() {
  const url = `${siteUrl}/tools/aeo-checker`;

  const toolSchema = {
    "@type": "WebApplication",
    "@id": `${url}#webapp`,
    name: "Cendar AEO & Agent Readiness Analyzer",
    url,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "All",
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    description:
      "A browser-based checklist for structured data, crawler access signals, and optional /llms.txt; it does not measure ranking or citations.",
    provider: { "@id": `${siteUrl}/#organization` },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <div className={s.shell}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd([toolSchema, breadcrumbs([["Tools", "/tools/aeo-checker"], ["AEO Checker", "/tools/aeo-checker"]])]),
        }}
      />
      <PublicHeader inquiry="/services/aeo#project-inquiry" />
      <main id="main">
        {/* Breadcrumb Visual */}
        <nav aria-label="Breadcrumb" style={{ padding: "16px 0", fontSize: 12, color: "var(--color-muted)" }}>
          <Link href="/" style={{ color: "var(--color-muted)" }}>Home</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <span style={{ color: "var(--color-ink)", fontWeight: 600 }}>AEO & Agent Readiness Analyzer</span>
        </nav>

        {/* Hero Section */}
        <section style={{ padding: "24px 0 40px", maxWidth: 800 }}>
          <p className={s.eyebrow}>ENGINEERING AS MARKETING · FREE B2B TOOL</p>
          <h1 style={{ font: "400 clamp(2rem, 4vw, 3.2rem)/1.1 Georgia, serif", letterSpacing: "-0.03em", margin: "16px 0" }}>
            AEO &amp; Agent Readiness <em>Analyzer.</em>
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: "var(--color-ink)" }}>
            Inspect structured data and crawler access signals on your website. Review Schema.org entity markup,
            robots.txt directives for search crawlers versus training crawlers, optional /llms.txt discovery, and
            direct-answer structure. These checks do not predict search rankings or AI citations.
          </p>
        </section>

        {/* Interactive Analyzer Component */}
        <section style={{ margin: "16px 0 64px" }}>
          <AeoAnalyzer />
        </section>

        {/* Explanatory Educational Framework */}
        <section className={s.section} style={{ borderTop: "1px solid var(--line)", paddingTop: 48, paddingBottom: 64 }}>
          <div className={s.sectionIntro}>
            <p className={s.eyebrow}>THE FOUR PILLARS</p>
            <h2>What makes a website ready for AI engines?</h2>
            <p>
              Clear, accessible source pages help people and retrieval systems interpret your content. Search indexing,
              answer selection, and model training are separate processes; a page-level check cannot verify their outcomes.
            </p>
          </div>

          <div className={s.process}>
            <article className={s.card}>
              <h3>1. Entity Resolution (@id)</h3>
              <p>
                A stable @id on your Organization schema can help connect markup about the same entity. Check that the
                identity and factual claims match what visitors can see; markup alone does not establish authority.
              </p>
            </article>

            <article className={s.card}>
              <h3>2. Search vs. Training Crawlers</h3>
              <p>
                Review robots.txt and edge rules for the specific search crawlers you want to reach. Training crawlers
                serve a different purpose; permitting either type does not guarantee indexing or inclusion in AI answers.
              </p>
            </article>

            <article className={s.card}>
              <h3>3. Optional Machine-Readable Context</h3>
              <p>
                An /llms.txt file can provide a concise map to useful pages for clients that choose to read it.
                It is optional, not a proven ranking factor or a guarantee of AI citations.
              </p>
            </article>

            <article className={s.card}>
              <h3>4. Schema-to-DOM Fidelity</h3>
              <p>
                Keep factual claims in JSON-LD, such as reviews or FAQ answers, consistent with visible page content.
                Validate markup and source pages separately; passing a markup check does not verify search eligibility.
              </p>
            </article>
          </div>

          <div style={{ marginTop: 40, textAlign: "center" }}>
            <Link className="button" href="/services/aeo">
              Discuss a comprehensive AEO audit &amp; implementation →
            </Link>
          </div>

          <div style={{ marginTop: 48 }}>
            <NewsletterCapture
              title="Receive AEO & AI Readiness Field Notes"
              subtitle="Get field notes on crawler directives, structured data, and ways to evaluate answer visibility. No ranking or citation outcomes promised."
              source="tool-aeo-checker"
            />
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
