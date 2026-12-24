import { siteUrl, profile } from "@/lib/profile";
import { Interaction } from "@/components/interaction";
import sitemap from "@/app/sitemap";
import "@/app/globals.css";
import "@/app/inquiry.css";

/** Document shell shared by the two root layouts; `lang` is the only thing that differs. */
export function SiteShell({ lang, children }: Readonly<{ lang: "en" | "pt-BR"; children: React.ReactNode }>) {
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "Cendar Lab", url: siteUrl,
      description: "Cendar Lab builds domain-specialist AI agents and the verified datasets behind them, for pre-training, post-training, RL, RAG and API delivery.",
      // Verifiable public profiles only. No review count, award, headcount or founding date is claimed.
      sameAs: ["https://github.com/Cendar-Lab", "https://www.linkedin.com/company/cendar-lab", "https://huggingface.co/Cendar-Lab"],
      knowsAbout: ["Brazilian law", "Legal AI", "Training datasets", "Post-training data", "Reinforcement learning with verifiable rewards", "Retrieval-augmented generation", "Lean 4", "Formal verification", "AI agents"],
      employee: { "@id": `${siteUrl}/resume#person` },
      knowsLanguage: ["en", "pt-BR"] },
    { "@type": "Person", "@id": `${siteUrl}/resume#person`, name: profile.name, url: `${siteUrl}/resume`,
      jobTitle: "Marketing Director", sameAs: [profile.linkedin, profile.github], worksFor: { "@id": `${siteUrl}/#organization` } },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: "Cendar Lab", alternateName: "Cendar", inLanguage: "en",
      publisher: { "@id": `${siteUrl}/#organization` } },
  ] };
  return <html lang={lang} data-scroll-behavior="smooth"><body>
    <a className="skip-link" href="#main">{lang === "pt-BR" ? "Ir para o conteúdo" : "Skip to content"}</a>
    {children}
    <Interaction paths={sitemap().map(page => new URL(page.url).pathname)} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
  </body></html>;
}
