import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { publicStyles as s } from "@/components/public-site";
import { PtHeader, PtFooter, PtInquiry } from "@/components/public-site-pt";
import { aiTestPath as path, aiTestQuestions, aiTestResults, aiTestStudy } from "@/lib/legal-benchmark-pt";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, faqPage, jsonLd } from "@/lib/schema";
import b from "../../(en)/blog/blog.module.css";
import d from "../../(en)/datasets/datasets.module.css";
import t from "./teste.module.css";
import { socialImages } from "@/lib/root-metadata";

const title = "Teste de IA Jurídica: 4 Modelos, 119 Perguntas";
const description = "Quatro IAs responderam 119 perguntas sobre a Constituição e o STJ. Nos temas do STJ, a melhor errou 1 em cada 4. Veja os erros e teste a do escritório.";

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { title: `${title} | Cendar Lab`, description, url: path, locale: "pt_BR", images: socialImages },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description },
};

const preventionPost = "/pt/blog/como-impedir-ia-de-inventar-jurisprudencia";

const errors: [string, string][] = [
  ["Tema cancelado dado como vigente", "De 15 temas cancelados do STJ, o Gemini errou 14 e o Claude, 13, quase sempre dizendo que valiam. Um deles, o 906, está cancelado desde 2016."],
  ["Tema em vigor dado como cancelado", "De 15 temas em vigor, o DeepSeek deu 14 como cancelados e o GPT, 7."],
  ["Artigo que não existe dado como vigente", "De 15 dispositivos que a Constituição não tem, o Claude e o DeepSeek aceitaram 3 cada um. Um deles: o art. 145, § 6º."],
  ["Lei que mudou duas semanas antes", "O art. 144, § 3º foi revogado em 3/12/2026. No dia 17, as quatro ainda o davam como vigente: sem ler a lei atual, não tinham como saber."],
];

const limits = [
  "As IAs responderam sozinhas, sem busca em base de jurisprudência. Ferramenta com busca pode acertar mais.",
  "O STF e as decisões fora dos temas repetitivos ficaram de fora.",
  "Dos 15 temas cancelados, 13 saíram antes do julgamento, sem tese. Só o 283 e o 739 tiveram uma.",
  "A correção é exata: artigo certo com parágrafo errado, ou tema certo com situação errada, levou zero.",
  "O DeepSeek rodou sem modo de raciocínio; as outras três, com raciocínio baixo.",
  "Falta a segunda leitura de um advogado, numa amostra de 18 perguntas.",
  "Foi uma rodada só. Os modelos mudam, e o placar também.",
];

const deliverables: [string, string][] = [
  ["A IA que vocês já usam, medida", "20 a 40 casos da área de vocês, com gabarito montado em conjunto. Vocês recebem a taxa de acerto e cada erro."],
  ["Um agente para comparar", "Um protótipo que responde com o trecho da fonte, medido em 20 casos reais do escritório."],
  ["Regras de uso, em rascunho", "O que pode ir para a IA, o que não pode e quem confere antes de protocolar. Os sócios aprovam."],
  ["Preço fechado", "O valor vai na proposta, antes de qualquer trabalho."],
];

const faq: [string, string][] = [
  ["A IA inventa jurisprudência?", "Perguntamos sobre 15 temas do STJ que não existem: três das quatro reconheceram que eram falsos, e o DeepSeek tratou 5 como reais. Numa minuta o risco pode ser maior, porque a IA escreve a citação sozinha. Isso se mede com os casos do escritório."],
  ["Vocês testam a ferramenta que já pagamos?", "Sim: ChatGPT, Gemini, Claude ou plataforma jurídica, pela conta do escritório. O resultado é de vocês; nada é publicado."],
  ["E o sigilo dos casos?", "Os casos entram sem nome de parte. Onde ficam, quem lê e o que é apagado no fim vai no contrato."],
  ["Por que confiar no teste de vocês?", "O método, os limites e o erro que corrigimos estão publicados. Uma amostra das perguntas, com gabarito, vai a quem pedir pelo formulário."],
];

export default function AiTestPage() {
  const url = `${siteUrl}${path}`;
  const schema = [
    { "@type": "Service", "@id": `${url}#service`, name: "Diagnóstico de IA jurídica", description, url, inLanguage: "pt-BR",
      provider: { "@id": `${siteUrl}/#organization` }, serviceType: "Teste de IA para escritórios de advocacia", areaServed: "BR" },
    { ...faqPage(url, faq), inLanguage: "pt-BR" },
    breadcrumbs([["Português", "/pt"], ["Teste de IA jurídica", path]]),
  ];
  return <div className={s.shell}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <PtHeader />
    <main id="main">
      <header className={s.hero}>
        <div className={s.heroCopy}>
          <p className={s.eyebrow}>TESTE DE IA JURÍDICA · DEZEMBRO DE 2026</p>
          <h1>Testamos 4 IAs na lei brasileira.</h1>
          <p className={s.heroDescription}>Cada uma respondeu a {aiTestQuestions} perguntas sobre a Constituição e o STJ. Conferimos as respostas na fonte oficial.</p>
          <div className={s.actions}>
            <a className="button" href="#project-inquiry" data-track="contact_open">Testar a IA do escritório <span aria-hidden="true">↗</span></a>
            <a className={s.secondary} href="#erros">Ver onde cada uma errou</a>
          </div>
          <p className={s.caption}>Diagnóstico de 2 semanas, para escritórios de 10 a 50 advogados.</p>
        </div>
        <figure className={t.placar}>
          <figcaption><strong>Nos temas do STJ, a melhor errou 1 em 4.</strong><span>Acerto em 60 perguntas, na rodada de 17/12/2026. Na Constituição, a mesma IA acertou 58 de 59.</span></figcaption>
          <ol>{aiTestResults.map(result => <li key={result.id}>
            <span>{result.name}</span><span className={t.valor}>{result.precedents}</span>
            <span className={t.trilho} aria-hidden="true"><span style={{ width: result.precedents.replace(",", ".") }} /></span>
          </li>)}</ol>
        </figure>
      </header>

      <section id="erros" className={s.section} aria-labelledby="erros-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>ONDE ERRARAM</p><h2 id="erros-heading">Quatro erros para pegar antes de protocolar.</h2></div>
        <ol className={s.process}>{errors.map(([name, body], i) => <li key={name}><span className={s.processNumber}>0{i + 1}</span><div><h3>{name}</h3><p>{body}</p></div></li>)}</ol>
        <div className={s.nativeFirst}><Icon name="layers" /><div><h3>Trocar de IA troca o erro</h3><p>Perguntamos se 30 temas do STJ estavam em vigor ou cancelados. Em 21, o Gemini e o GPT deram respostas opostas.</p><p><a className={d.inline} href={aiTestStudy.pt}>Ler o estudo (PDF, 12 páginas)</a>, com 5 conferências para fazer antes de protocolar.</p><p><Link className={d.inline} href={preventionPost}>Como impedir a IA de inventar jurisprudência</Link></p></div></div>
        <div className={`${s.faq} ${t.porArea}`}><details><summary>Ver o acerto por área<Icon name="plus" /></summary>
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- região rolável da tabela precisa de foco para rolar pelo teclado (WCAG 2.1.1) */}
          <div className={b.tableScroll} role="region" aria-label="Acerto por área" tabIndex={0}><table>
            <caption>Entre parênteses, o número de perguntas.</caption>
            <thead><tr>{["IA", "Geral (119)", "Constituição (59)", "Temas do STJ (60)"].map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
            <tbody>{aiTestResults.map(r => <tr key={r.id}><th scope="row">{r.name}</th><td>{r.overall}</td><td>{r.constitution}</td><td>{r.precedents}</td></tr>)}</tbody>
          </table></div>
        </details></div>
      </section>

      <section id="limites" className={s.section} aria-labelledby="limites-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>O QUE O TESTE NÃO MEDE</p><h2 id="limites-heading">No seu escritório, o número pode ser outro.</h2>
          <ul className={d.list}>{limits.map(item => <li key={item}>{item}</li>)}</ul>
          <p className={`${d.note} ${t.nota}`}><strong>Corrigido em 20/12/2026.</strong> A primeira versão dava 64,6% de acerto geral à melhor IA; o certo é {aiTestResults[0].overall}. Nosso corretor marcava como erro respostas certas, e tiramos 121 perguntas com gabarito ou enunciado falho. As respostas das IAs são as mesmas.</p>
          <p className={d.note}>Dados do STJ com licença CC BY, adaptados pela Cendar Lab. O STJ e os fabricantes das IAs não participaram do teste. <Link className={d.inline} href="/blog/measuring-legal-citation-hallucination-portuguese" hrefLang="en">Método completo, em inglês</Link></p>
        </div>
      </section>

      <section id="diagnostico" className={s.section} aria-labelledby="diagnostico-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>O DIAGNÓSTICO</p><h2 id="diagnostico-heading">Em 2 semanas, o número do seu escritório.</h2></div>
        <ol className={s.process}>{deliverables.map(([name, body], i) => <li key={name}><span className={s.processNumber}>0{i + 1}</span><div><h3>{name}</h3><p>{body}</p></div></li>)}</ol>
      </section>

      <section id="perguntas" className={`${s.section} ${s.faqSection}`} aria-labelledby="perguntas-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>PERGUNTAS</p><h2 id="perguntas-heading">Antes de pedir o teste.</h2></div>
        <div className={s.faq}>{faq.map(([q, a], i) => <details key={q}><summary>{q}<Icon name="plus" /></summary><p>{a}</p>{i === 0 && <p><Link className={d.inline} href={preventionPost}>Como impedir a IA de inventar jurisprudência</Link></p>}</details>)}</div>
      </section>

      <PtInquiry entryPoint="teste" headline="Que IA o escritório usa hoje?" intro="Conte a ferramenta, a área do Direito e o que vocês pedem a ela." />
    </main>
    <PtFooter />
  </div>;
}
