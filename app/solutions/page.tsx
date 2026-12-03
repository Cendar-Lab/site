import type { Metadata } from "next";
import Link from "next/link";
import { cendar } from "@/lib/cendar";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { PublicHeader, PublicFooter, publicStyles } from "@/components/public-site";
import s from "../blog/blog.module.css";

export const metadata: Metadata = {
  title: "AI, Cloud & Software Scoping Guides",
  description: "Questions to resolve before building AI systems, choosing cloud infrastructure or connecting software and operational workflows.",
  alternates: { canonical: "/solutions" },
  openGraph: {
    title: "AI, Cloud & Software Scoping Guides | Cendar Lab",
    description: "Questions to resolve before building AI systems, choosing cloud infrastructure or connecting software and operational workflows.",
    url: "/solutions",
  },
  twitter: { card: "summary_large_image" },
};

export default function SolutionsIndexPage() {
  const schema = [
    {
      "@type": "ItemList",
      "@id": `${siteUrl}/solutions#list`,
      name: "AI, Cloud & Software Scoping Guides",
      description: "Questions to resolve before building AI systems, choosing cloud infrastructure or connecting software and operational workflows.",
      itemListOrder: "https://schema.org/ItemListUnordered",
      numberOfItems: cendar.solutions.length,
      itemListElement: cendar.solutions.map((solution, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${siteUrl}/solutions/${solution.id}`,
        name: solution.name,
        description: solution.description,
      })),
    },
    breadcrumbs([["Scoping guides", "/solutions"]]),
  ];

  return <div className={publicStyles.shell}><PublicHeader inquiry="/#project-inquiry" /><main id="main">
    <header className={s.hero}><p className={s.eyebrow}>SCOPING GUIDES</p><h1>Define the system.<br />Then choose the stack.</h1><p>Explore architecture, agents, knowledge tools and integrations. These are starting questions for a scoped project, not a prebuilt agent subscription or an available managed GPU service.</p></header>
    <section className={s.articleGrid} aria-label="Scoping guides">{cendar.solutions.map(solution => <article key={solution.id} className={s.card}><h2><Link href={`/solutions/${solution.id}`}>{solution.name}</Link></h2><p>{solution.description}</p><Link className={s.readLink} href={`/solutions/${solution.id}`}>Review the questions →</Link></article>)}</section>
    <aside className={s.callout}><h2>What do you need to decide?</h2><p>Describe the system, constraints and outcome you are working toward. We start with the requirements.</p><Link className="button" href="/#project-inquiry">Discuss your project →</Link></aside>
  </main><PublicFooter /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} /></div>;
}
