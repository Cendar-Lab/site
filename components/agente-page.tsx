import Link from "next/link";
import type { Nota } from "@/lib/agente/respostas";
import { acertos, agentePath, jornada, portfolioCopy, portfolioPaths, respostas, rodada } from "@/lib/portfolio";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { AgenteConferidor } from "./agente-conferidor";
import { AgentePerguntas, type Item } from "./agente-perguntas";
import { Icon } from "./icon";
import { PortfolioTop } from "./portfolio-page";
import { publicStyles as s } from "./public-site";
import { PtFooter } from "./public-site-pt";
import a from "./agente.module.css";
import p from "./portfolio.module.css";

export const agenteCopy = {
  title: "Agente Jurídico com o Trecho da Lei",
  description: `Escolha uma de ${acertos.total} perguntas sobre a Constituição e o STJ. Cada frase da IA vem com o trecho oficial, e os erros também estão na página.`,
};

const falhou = respostas.perguntas.filter((q) => q.nota !== "certa");
const lista: Item[] = respostas.perguntas.map(({ id, pergunta, filtros, nota, memoria }) => ({ id, pergunta, filtros, nota, memoria: memoria.nota }));
const textos = Object.fromEntries(jornada.frases.flatMap((f) => f.fontes).map(({ id }) => [id, respostas.textos[id]!]));
const comLei = (nota: Nota) => respostas.perguntas.filter((q) => q.nota === nota).length;
const deMemoria = (nota: Nota) => respostas.perguntas.filter((q) => q.memoria.nota === nota).length;
const refeitas = respostas.perguntas.filter((q) => q.barradas.length).length;
/** Certas de memória em que os dois corretores marcaram uma frase falsa: a08 a17 b16 b18 c02 c08 c09 d01 d03. */
const COM_DETALHE_FALSO = 9;

export function AgentePage() {
  const schema = [
    { "@type": "WebPage", "@id": `${siteUrl}${agentePath}#page`, name: agenteCopy.title, description: agenteCopy.description, url: `${siteUrl}${agentePath}`, inLanguage: "pt-BR", dateModified: respostas.data,
      publisher: { "@id": `${siteUrl}/#organization` } },
    breadcrumbs([["Português", "/pt"], ["Portfólio", portfolioPaths.pt], ["Agente jurídico", agentePath]]),
  ];
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <PortfolioTop lang="pt" />
    <main id="main" className={`${p.pagina} ${p.faixa}`}>
      <header className={a.topo}>
        <Link className={p.link} href={portfolioPaths.pt}>Portfólio</Link>
        <h1 className={p.titulo}><em>A IA responde.</em> <strong>O código mostra a lei.</strong></h1>
        <p>Nosso agente jurídico respondeu {acertos.total} perguntas sobre a Constituição e os temas do STJ.</p>
      </header>
      <AgentePerguntas primeira={jornada} textosDaPrimeira={textos} lista={lista} aviso={portfolioCopy.pt.prova.aviso} />

      <section className={a.bloco} aria-labelledby="conferidor-heading">
        <div><h2 id="conferidor-heading">Cole a resposta do seu chatbot</h2><p>Veja quais artigos da Constituição existem, quais foram revogados e quais foram inventados. Julgado e súmula, não confere.</p></div>
        <AgenteConferidor />
      </section>

      <section className={a.bloco} aria-labelledby="falhas-heading">
        <div><h2 id="falhas-heading">Onde o agente falhou</h2>
          <p>Com a lei aberta: {acertos.comLei} certas, {comLei("errada")} erradas e {comLei("incompleta")} incompletas.</p>
          <p>De memória, a mesma IA: {acertos.memoria} certas, {deMemoria("errada")} erradas, {deMemoria("incompleta")} incompletas e {deMemoria("nao_respondeu")} sem resposta.</p>
        </div>
        <ul className={a.erros}>{falhou.map((q) => <li key={q.id}>
          <a className={p.link} href={`#${q.id}`}>{q.pergunta}</a>
          {q.frases[0] && <p><strong>O agente disse:</strong> {q.frases[0].texto}</p>}
          <p><strong>O certo:</strong> {q.certo}</p>
          <p><strong>Por que falhou:</strong> {q.porque}</p>
        </li>)}</ul>
      </section>

      <section className={a.bloco} aria-labelledby="notas-heading">
        <div><h2 id="notas-heading">Como demos as notas</h2></div>
        <ul className={a.limites}>
          <li>Uma IA escreveu as perguntas e o gabarito com o texto oficial aberto, e outra conferiu às cegas.</li>
          <li>Dois corretores, também de IA, deram as notas sem saber qual resposta era de quem. Depois mudamos {respostas.mudadas} notas à mão, todas contra o agente. Nenhum advogado revisou ainda.</li>
          <li>“Certa” quer dizer que a conclusão bate com o texto oficial. Em {COM_DETALHE_FALSO} das {acertos.memoria} certas de memória, os dois corretores acharam um detalhe falso.</li>
          <li>Respostas gravadas em {rodada.data} com o {rodada.modelo}, uma por pergunta. Os avisos em azul são do código atual, mais novo que a rodada. A memória do modelo vai até junho de 2026, e as regras de “Mudou em 2026” são de depois.</li>
          <li>Textos oficiais da Câmara e do Planalto. Temas: <a className={p.link} href="https://dadosabertos.web.stj.jus.br/dataset/precedentes-qualificados">dados abertos do STJ</a>, CC BY, adaptados.</li>
        </ul>
      </section>

      <section className={a.bloco} aria-labelledby="limites-heading">
        <div><h2 id="limites-heading">O que o agente não faz</h2></div>
        <ul className={a.limites}>
          <li>O código confere se o trecho e os números estão na lei: barrou {refeitas} das {acertos.total} respostas, e a IA refez. Ele não confere se a IA entendeu a lei: as {falhou.length} falhas passaram por ele.</li>
          <li>Só conhece a Constituição em vigor e os temas repetitivos do STJ.</li>
          <li>Não analisa casos: explica a regra geral e diz quando não encontrou.</li>
          <li>As perguntas são prontas. Ainda não dá para escrever a sua.</li>
        </ul>
      </section>

      <section className={p.convite} aria-labelledby="convite-heading">
        <h2 id="convite-heading" className={p.titulo}><strong>E um agente com os documentos do seu escritório?</strong></h2>
        <Link className="button" href="/pt/agentes/juridico">Ver como funciona<Icon /></Link>
      </section>
    </main>
    <div className={s.shell}><PtFooter /></div>
  </>;
}
