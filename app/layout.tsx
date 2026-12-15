import type { Metadata } from "next";
import { siteUrl, profile } from "@/lib/profile";
import { Interaction } from "@/components/interaction";
import sitemap from "./sitemap";
import "./globals.css";
import "./inquiry.css";

const index = process.env.LOCAL_PREVIEW !== "true" && siteUrl.startsWith("https://");
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Domain AI Agents & Training Datasets | Cendar Lab", template: "%s | Cendar Lab" },
  description: "Verified domain datasets for pre-training, post-training, RL and RAG, plus the AI agents built on them. Legal, electoral and math data in Lean 4.",
  // Pages with their own artwork override these; this is the fallback card for every other route.
  openGraph: { type: "website", locale: "en_US", siteName: "Cendar Lab", images: [{ url: "/social-card.png", width: 1200, height: 630, alt: "Cendar Lab: domain AI agents and verified training datasets." }] },
  twitter: { card: "summary_large_image", images: ["/social-card.png"] },
  robots: { index, follow: index, googleBot: { index, follow: index } },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "Cendar Lab", url: siteUrl,
      description: "Cendar Lab builds domain-specialist AI agents and the verified datasets behind them, for pre-training, post-training, RL, RAG and API delivery.",
      // Verifiable public profiles only. No review count, award, headcount or founding date is claimed.
      sameAs: ["https://github.com/Cendar-Lab", "https://www.linkedin.com/company/cendar-lab"],
      knowsAbout: ["Training datasets", "Post-training data", "Reinforcement learning with verifiable rewards", "Retrieval-augmented generation", "Lean 4", "Formal verification", "AI agents"],
      founder: { "@id": `${siteUrl}/resume#person` },
      knowsLanguage: ["en", "pt-BR"] },
    { "@type": "Person", "@id": `${siteUrl}/resume#person`, name: profile.name, url: `${siteUrl}/resume`,
      jobTitle: profile.title, sameAs: [profile.linkedin, profile.github], worksFor: { "@id": `${siteUrl}/#organization` } },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: "Cendar Lab", inLanguage: "en",
      publisher: { "@id": `${siteUrl}/#organization` } },
  ] };
  return <html lang="en" data-scroll-behavior="smooth"><body>
    <a className="skip-link" href="#main">Skip to content</a>
    {children}
    <Interaction paths={sitemap().map(page => new URL(page.url).pathname)} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
  </body></html>;
}
