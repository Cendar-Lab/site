import type { Metadata } from "next";
import Link from "next/link";
import { publicStyles as s } from "@/components/public-site";
import { PtHeader, PtFooter, PtInquiry } from "@/components/public-site-pt";
import { aiTestPath, aiTestQuestions, aiTestResults } from "@/lib/legal-benchmark-pt";
import { acertos, agentePath } from "@/lib/portfolio";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { ptMethod, ptSteps } from "@/lib/pt-offer";
import d from "../../../(en)/datasets/datasets.module.css";
import { socialImages } from "@/lib/root-metadata";

const title = "Agente de IA para Escritório de Advocacia";
const description = "Agente de IA que responde com o artigo, a cláusula ou o trecho de onde tirou a resposta. Para escritórios de 10 a 50 advogados. Diagnóstico de 2 semanas.";
const path = "/pt/agentes/juridico";

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { title: `${title} | Cendar Lab`, description, url: path, locale: "pt_BR", images: socialImages },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description },
};

const tasks = [
  "Responde dúvidas sobre os modelos, pareceres e contratos do escritório, com o trecho citado",
  "Confere as citações de lei numa minuta e marca artigo inexistente ou com redação alterada",
  "Resume contratos e processos longos, com a página de cada ponto",
  "Separa documentos recebidos por tipo e prazo, para alguém da equipe revisar",
];

const faq: [string, string][] = [
  ["A IA pode inventar jurisprudência?", "Pode, quando responde de memória. Aqui o agente só responde a partir dos documentos aprovados e mostra o trecho. Sem trecho, ele diz que não encontrou."],
  ["E a LGPD?", "Antes do piloto definimos com você onde os documentos ficam, quais modelos podem lê-los e o que é apagado no fim. Isso entra no contrato."],
  ["Quanto custa?", "O diagnóstico tem preço fechado, informado na proposta antes de qualquer trabalho. O piloto e a operação também."],
  ["Precisa trocar o sistema do escritório?", "Não. O agente trabalha com os documentos que vocês já têm; a integração com o sistema atual é avaliada no diagnóstico."],
];

export default function JuridicoPage() {
  const schema = [
    { "@type": "Service", "@id": `${siteUrl}${path}#service`, name: title, description, url: `${siteUrl}${path}`, inLanguage: "pt-BR",
      provider: { "@id": `${siteUrl}/#organization` }, serviceType: "Agente de IA jurídico", areaServed: "BR" },
    { "@type": "FAQPage", "@id": `${siteUrl}${path}#faq`, inLanguage: "pt-BR",
      mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    breadcrumbs([["Português", "/pt"], ["Jurídico", path]]),
  ];
  return <div className={s.shell}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <PtHeader />
    <main id="main">
      <header className={d.page}>
        <p className={s.eyebrow}>ESCRITÓRIOS DE ADVOCACIA</p>
        <h1>Agente de IA que cita a fonte em cada resposta.</h1>
        <p className={d.lede}>Para escritórios de 10 a 50 advogados. O agente responde com o artigo, a cláusula ou o trecho de onde tirou a resposta, e diz quando não sabe.</p>
        <div className={s.actions}>
          <a className="button" href="#project-inquiry" data-track="contact_open">Quero um diagnóstico <span aria-hidden="true">↗</span></a>
          <a className={s.secondary} href="#metodo">Como ele evita inventar</a>
        </div>
      </header>

      <section id="tarefas" className={s.section} aria-labelledby="tarefas-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>O QUE ELE FAZ</p><h2 id="tarefas-heading">Trabalho de pesquisa e conferência.</h2>
          <ul className={d.list}>{tasks.map(task => <li key={task}>{task}</li>)}</ul>
        </div>
      </section>

      <section id="metodo" className={s.section} aria-labelledby="metodo-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>COMO EVITA INVENTAR</p><h2 id="metodo-heading">Resposta sem fonte não sai.</h2></div>
        <ol className={s.process}>{ptMethod.map(([name, body], i) => <li key={name}><span className={s.processNumber}>0{i + 1}</span><div><h3>{name}</h3><p>{body}</p></div></li>)}</ol>
      </section>

      <section id="prova" className={s.section} aria-labelledby="prova-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>POR QUE MEDIR ANTES</p><h2 id="prova-heading">Sozinha, a IA erra o precedente.</h2>
          <p>Testamos quatro IAs em {aiTestQuestions} perguntas sobre a Constituição e o STJ. Nos temas do STJ, a melhor acertou {aiTestResults[0].precedents}. Por isso o agente responde com o trecho na mão, e o acerto é medido em casos do escritório antes de entrar em uso.</p>
          <p><Link className={d.inline} href={agentePath}>Ver o agente responder {acertos.total} perguntas</Link></p>
          <p><Link className={d.inline} href={aiTestPath}>Ver onde cada IA errou</Link></p>
          <p><Link className={d.inline} href="/pt/blog/como-impedir-ia-de-inventar-jurisprudencia">Como impedir a IA de inventar jurisprudência</Link></p>
        </div>
      </section>

      <section id="como-comeca" className={s.section} aria-labelledby="comeca-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>COMO COMEÇA</p><h2 id="comeca-heading">Três etapas, preço fechado em cada uma.</h2></div>
        <ol className={s.process}>{ptSteps.map(([name, body], i) => <li key={name}><span className={s.processNumber}>0{i + 1}</span><div><h3>{name}</h3><p>{body}</p></div></li>)}</ol>
      </section>

      <section id="perguntas" className={s.section} aria-labelledby="perguntas-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>PERGUNTAS</p><h2 id="perguntas-heading">O que os sócios perguntam.</h2>
          {faq.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
        </div>
      </section>

      <PtInquiry headline="Qual tarefa do escritório o agente faria?" intro="Conte a tarefa e o volume por mês. Respondemos com perguntas e uma proposta de diagnóstico." />
    </main>
    <PtFooter />
  </div>;
}
