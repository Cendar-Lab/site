import type { Metadata } from "next";
import { publicStyles as s } from "@/components/public-site";
import { PtHeader, PtFooter, PtInquiry } from "@/components/public-site-pt";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { ptMethod, ptSteps } from "@/lib/pt-offer";
import d from "../../../(en)/datasets/datasets.module.css";
import { socialImages } from "@/lib/root-metadata";

const title = "Análise de Edital com IA para Licitações";
const description = "O agente lê o edital e o termo de referência e devolve cada exigência ligada ao item de onde saiu. Para empresas que disputam licitações e equipes de compras.";
const path = "/pt/agentes/setor-publico";

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { title: `${title} | Cendar Lab`, description, url: path, locale: "pt_BR", images: socialImages },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description },
};

const outputs = [
  "Lista de documentos de habilitação, cada um com o item do edital",
  "Prazos e datas: impugnação, esclarecimento, sessão, entrega",
  "Garantias, atestados e qualificação técnica exigidos",
  "Cláusulas que podem restringir a disputa, marcadas para revisão",
  "Comparação entre o que o edital pede e os documentos que sua empresa já tem",
];

const faq: [string, string][] = [
  ["A IA acerta o que o edital pede?", "Cada exigência vem com o número do item e o trecho. Quem confere em segundos é você; o que o agente não achou no texto aparece como não encontrado, não como resposta."],
  ["Quem responde por um erro?", "A decisão de participar, impugnar ou enviar documento é sempre de uma pessoa da sua equipe. O agente entrega a análise com a fonte; não envia nada sozinho."],
  ["Órgão público pode contratar?", "Pode. O diagnóstico e o piloto têm valor fechado e escopo definido, o que permite avaliar a contratação direta pela Lei 14.133 com o seu setor jurídico."],
  ["Funciona com qualquer portal?", "O agente trabalha com o PDF do edital e dos anexos. Ler direto do portal é avaliado no diagnóstico."],
];

export default function SetorPublicoPage() {
  const schema = [
    { "@type": "Service", "@id": `${siteUrl}${path}#service`, name: title, description, url: `${siteUrl}${path}`, inLanguage: "pt-BR",
      provider: { "@id": `${siteUrl}/#organization` }, serviceType: "Análise de edital com IA", areaServed: "BR" },
    { "@type": "FAQPage", "@id": `${siteUrl}${path}#faq`, inLanguage: "pt-BR",
      mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    breadcrumbs([["Português", "/pt"], ["Licitações", path]]),
  ];
  return <div className={s.shell}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <PtHeader />
    <main id="main">
      <header className={d.page}>
        <p className={s.eyebrow}>LICITAÇÕES E COMPRAS PÚBLICAS</p>
        <h1>Análise de edital com cada exigência ligada ao item.</h1>
        <p className={d.lede}>Para empresas que disputam licitações e para equipes de compras. O agente lê o edital e o termo de referência e devolve o que é exigido, com o número do item de onde saiu.</p>
        <div className={s.actions}>
          <a className="button" href="#project-inquiry" data-track="contact_open">Quero testar com um edital <span aria-hidden="true">↗</span></a>
          <a className={s.secondary} href="#entrega">Ver o que ele entrega</a>
        </div>
      </header>

      <section id="entrega" className={s.section} aria-labelledby="entrega-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>O QUE ELE ENTREGA</p><h2 id="entrega-heading">Uma lista que você confere em minutos.</h2>
          <ul className={d.list}>{outputs.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section id="metodo" className={s.section} aria-labelledby="metodo-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>COMO EVITA ERRO</p><h2 id="metodo-heading">Sem item do edital, não é exigência.</h2></div>
        <ol className={s.process}>{ptMethod.map(([name, body], i) => <li key={name}><span className={s.processNumber}>0{i + 1}</span><div><h3>{name}</h3><p>{body}</p></div></li>)}</ol>
      </section>

      <section id="como-comeca" className={s.section} aria-labelledby="comeca-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>COMO COMEÇA</p><h2 id="comeca-heading">Três etapas, preço fechado em cada uma.</h2></div>
        <ol className={s.process}>{ptSteps.map(([name, body], i) => <li key={name}><span className={s.processNumber}>0{i + 1}</span><div><h3>{name}</h3><p>{body}</p></div></li>)}</ol>
      </section>

      <section id="perguntas" className={s.section} aria-labelledby="perguntas-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>PERGUNTAS</p><h2 id="perguntas-heading">O que perguntam antes de testar.</h2>
          {faq.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
        </div>
      </section>

      <PtInquiry headline="Qual edital você quer analisar?" intro="Conte o tipo de licitação que sua empresa disputa e quantos editais lê por mês. Respondemos com perguntas e uma proposta de diagnóstico." />
    </main>
    <PtFooter />
  </div>;
}
