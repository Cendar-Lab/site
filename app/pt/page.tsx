import type { Metadata } from "next";
import Link from "next/link";
import { publicStyles as s } from "@/components/public-site";
import { PtHeader, PtFooter, PtInquiry } from "@/components/public-site-pt";
import { aiTestPath } from "@/lib/legal-benchmark-pt";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import d from "../(en)/datasets/datasets.module.css";
import { socialImages } from "@/lib/root-metadata";

const title = "Dados Jurídicos e Agentes de IA com Fonte";
const description = "A Cendar Lab transforma a Constituição e os precedentes do STJ em dados que se conferem e constrói agentes de IA que citam a fonte.";

export const metadata: Metadata = {
  title: { absolute: `${title} | Cendar Lab` }, description,
  alternates: { canonical: "/pt", languages: { en: "/", "pt-BR": "/pt", "x-default": "/" } },
  openGraph: { title: `${title} | Cendar Lab`, description, url: "/pt", locale: "pt_BR", images: socialImages },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description },
};

const offers: { href: string; name: string; body: string; lang?: string }[] = [
  { href: "/pt/agentes/juridico", name: "Escritórios de advocacia", body: "Agente que responde sobre os documentos do escritório com o trecho citado e confere citações de lei." },
  { href: "/pt/agentes/setor-publico", name: "Licitações", body: "Análise de edital com cada exigência, prazo e documento ligado ao item de onde saiu." },
  { href: "/datasets", name: "Dados de treino (em inglês)", body: "Datasets em português conferidos pelo Lean 4, para laboratórios que treinam modelos.", lang: "en" },
];

const proof: [string, string][] = [
  ["Constituição de 1988", "393 teoremas conferidos pelo computador, ligados ao texto oficial"],
  ["Eleição de 2026", "128 teoremas sobre a apuração em 27 estados, com dados abertos do TSE"],
];

export default function PtHome() {
  const schema = [
    { "@type": "WebPage", "@id": `${siteUrl}/pt#webpage`, url: `${siteUrl}/pt`, name: title, description, inLanguage: "pt-BR",
      isPartOf: { "@id": `${siteUrl}/#website` }, about: { "@id": `${siteUrl}/#organization` } },
    breadcrumbs([["Português", "/pt"]]),
  ];
  return <div className={s.shell}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <PtHeader />
    <main id="main">
      <header className={d.page}>
        <p className={s.eyebrow}>DIREITO BRASILEIRO · RIO DE JANEIRO</p>
        <h1>Dado jurídico que se confere, agente que cita a fonte.</h1>
        <p className={d.lede}>Transformamos a Constituição e os precedentes do STJ em dados com resposta conferível. Sobre eles, construímos agentes de IA que respondem com o artigo, a tese ou o julgado de onde tiraram a resposta, e dizem quando não sabem.</p>
        <div className={s.actions}>
          <a className="button" href="#project-inquiry" data-track="contact_open">Pedir um diagnóstico <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <section id="ofertas" className={s.section} aria-labelledby="ofertas-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>PARA QUEM</p><h2 id="ofertas-heading">Onde o agente trabalha.</h2>
          <ul className={d.list}>{offers.map(o => <li key={o.href}><Link className={d.inline} href={o.href} hrefLang={o.lang ?? "pt-BR"}>{o.name}</Link>: {o.body}</li>)}</ul>
        </div>
      </section>

      <section id="prova" className={s.section} aria-labelledby="prova-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>O QUE JÁ FIZEMOS</p><h2 id="prova-heading">Lei brasileira em código conferido.</h2>
          <ul className={d.list}>{proof.map(([name, body]) => <li key={name}><strong>{name}:</strong> {body}</li>)}</ul>
          <p>Os dois conjuntos são abertos, com licença MIT, no <a className={d.inline} href="https://github.com/Cendar-Lab">GitHub da Cendar Lab</a>.</p>
          <p><Link className={d.inline} href={aiTestPath}>Também testamos 4 IAs na lei brasileira</Link>: nos temas do STJ, a melhor errou 1 em cada 4.</p>
          <p><Link className={d.inline} href="/pt/blog/como-impedir-ia-de-inventar-jurisprudencia">Como impedir a IA de inventar jurisprudência</Link></p>
        </div>
      </section>

      <PtInquiry headline="O que o agente faria por você?" intro="Conte a tarefa, o volume por mês e onde estão os documentos. Respondemos com perguntas e uma proposta de diagnóstico." />
    </main>
    <PtFooter />
  </div>;
}
