import type { BlogArticle } from "./blog";
import { comandoOculto } from "./blog-pt/comando-oculto-em-peticao";
import { multaIa } from "./blog-pt/multa-jurisprudencia-inventada-por-ia";
import { temasCancelados } from "./blog-pt/temas-repetitivos-cancelados-stj";
import { temasRelevancia } from "./blog-pt/temas-de-relevancia-stj";
import { aiTestPath, aiTestQuestions, aiTestStudy } from "./legal-benchmark-pt";

const accessedAt = "2026-12-22";

/** `rowLinks` põe o link oficial na 1ª célula de cada linha da tabela; `links` leva a outras páginas do site. */
type PtSection = BlogArticle["sections"][number] & { links?: { href: string; label: string }[]; rowLinks?: Record<string, string> };
export type PtArticle = Omit<BlogArticle, "takeaways" | "publishedAt" | "sections"> & { publishedAt: string; sections: PtSection[] };

/** Artigos em português. O título e o resumo já cabem no resultado de busca (60 e 158 caracteres, com a marca). */
export const ptArticles: PtArticle[] = [
  temasRelevancia, temasCancelados, multaIa, comandoOculto,
  {
    slug: "como-impedir-ia-de-inventar-jurisprudencia",
    title: "IA inventa jurisprudência? Como impedir",
    summary: "A IA cita processo que não existe e tema cancelado. Veja o que STJ e TST decidiram e as 5 conferências antes de protocolar a peça.",
    category: "IA no escritório", publishedAt: "2026-12-22", updatedAt: "2026-12-24",
    relatedSlugs: ["multa-jurisprudencia-inventada-por-ia", "temas-repetitivos-cancelados-stj", "comando-oculto-em-peticao"],
    sources: [
      { id: "tst", title: "TST: empresa e advogado condenados por citações falsas", url: "https://www.tst.jus.br/en/-/empresa-e-advogado-sao-condenados-por-possivel-uso-de-ia-com-citacoes-falsas-de-jurisprudencia", accessedAt, note: "Notícia de 10/03/2026, processo RR-0000284-92.2024.5.06.0351." },
      { id: "stj-hc", title: "STJ: habeas corpus com alucinações de IA", url: "https://www.stj.jus.br/sites/portalp/paginas/comunicacao/noticias/2026/19052026-relator-identifica-habeas-corpus-com-erros-e-alucinacoes-criadas-por-ia.aspx", accessedAt, note: "Notícia de 19/05/2026, HC 1.094.270." },
      { id: "stj-decisoes", title: "STJ: as primeiras decisões sobre o uso de IA", url: "https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2026/18102026-Quando-a-inteligencia-artificial-vira-questao-de-Justica-as-primeiras-decisoes-do-STJ-sobre-o-uso-de-IA.aspx", accessedAt: "2026-12-24", note: "Reportagem de 18/10/2026, com vários processos." },
      { id: "stj-consulta", title: "STJ: como evitar citações falsas geradas por IA", url: "https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2026/03112026-Consulta-a-pagina-de-jurisprudencia-do-STJ-ajuda-a-evitar-citacoes-falsas-geradas-por-IA.aspx", accessedAt, note: "Orientação de 03/11/2026." },
      { id: "stj-busca", title: "STJ: pesquisa de jurisprudência", url: "https://scon.stj.jus.br/SCON/", accessedAt, note: "Para achar o processo e abrir o inteiro teor." },
      { id: "stj-temas", title: "STJ: temas repetitivos", url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/", accessedAt, note: "Busca por número do tema, com filtro de situação." },
      { id: "cpc", title: "Código de Processo Civil, no Planalto", url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm", accessedAt, note: "Arts. 80 e 81, sobre litigância de má-fé." },
      { id: "estatuto", title: "Estatuto da Advocacia, no Planalto", url: "https://www.planalto.gov.br/ccivil_03/leis/l8906.htm", accessedAt, note: "Arts. 32 e 34, XIV." },
      { id: "oab", title: "OAB: recomendação sobre IA na prática jurídica (PDF)", url: "https://www.migalhas.com.br/arquivos/2024/11/94F37C9909D4B0_49.0000.2024.007325-9-Relator-.pdf", accessedAt, note: "Voto do relator com o texto da recomendação, de 11/11/2024, em cópia do Migalhas." },
      { id: "tjsc", title: "TJSC: multa mantida por jurisprudência fictícia", url: "https://www.tjsc.jus.br/web/imprensa/-/tjsc-mantem-multa-por-uso-de-jurisprudencia-ficticia-gerada-com-o-auxilio-de-ia", accessedAt, note: "Notícia de 21/09/2026, ação rescisória 5009417-38.2026.8.24.0000." },
      { id: "openai", title: "OpenAI: por que modelos de linguagem alucinam (em inglês)", url: "https://openai.com/index/why-language-models-hallucinate/", accessedAt, note: "Publicado em 05/09/2025." },
      { id: "stanford", title: "Stanford: teste de ferramentas jurídicas com IA (em inglês)", url: "https://arxiv.org/abs/2405.20362", accessedAt, note: "Estudo de 30/05/2024." },
      { id: "opendetector", title: "Congresso em Foco: OAB lança o OpenDetector", url: "https://www.congressoemfoco.com.br/noticia/120451/oab-lanca-ferramenta-para-verificar-uso-de-ia-em-documentos-juridicos", accessedAt, note: "Notícia de 13/07/2026." },
      { id: "teste", title: "Cendar Lab: teste de 4 IAs na lei brasileira", url: `https://cendarlab.com${aiTestPath}`, accessedAt, note: "Rodada de 17/12/2026, corrigida em 20/12/2026." },
    ],
    sections: [
      {
        id: "resposta", heading: "Peça a fonte e abra a fonte",
        paragraphs: [
          "Sim, a IA inventa jurisprudência, e nenhum comando garante que não invente. O que evita a citação falsa é o processo: a IA trabalha sobre decisões que você entregou a ela, e uma pessoa abre cada citação no site do tribunal antes do protocolo.",
        ],
      },
      {
        id: "por-que", heading: "Por que a IA inventa",
        paragraphs: [
          "Um modelo de linguagem escreve o texto mais provável. Ele sabe como é uma ementa: classe, número, relator, data. Por isso monta uma que parece verdadeira mesmo sem ter a decisão.",
          "A própria OpenAI explica que o treino e as provas dos modelos premiam o chute. Quem responde “não sei” fica com zero; quem arrisca às vezes acerta.",
        ],
        sourceIds: ["openai"],
      },
      {
        id: "tipos", heading: "Quatro formas de citação falsa",
        paragraphs: ["Só a primeira aparece numa busca pelo número. As outras exigem abrir a fonte e ler."],
        items: [
          "Processo que não existe. Num agravo julgado pela 4ª Turma do STJ, a peça citava o “AREsp 1.234.567/XX”.",
          "Processo real, dados errados. No HC 1.094.270, os 16 julgados citados tinham erro de relator, de órgão julgador ou de tipo de decisão.",
          "Processo real, trecho inventado. No caso do TJSC, a frase entre aspas, atribuída a um voto do STJ, não estava no julgado.",
          "Precedente que caiu. O Tema 906 do STJ foi cancelado em 2016. No nosso teste, três de quatro IAs disseram que ele valia.",
        ],
        sourceIds: ["stj-decisoes", "stj-hc", "tjsc", "teste"],
      },
      {
        id: "decisoes", heading: "O que os tribunais já decidiram",
        paragraphs: [],
        items: [
          "TST, 6ª Turma, março de 2026: multa de 1% do valor da causa para a empresa e outra de 1% para o advogado, com ofício à OAB.",
          "STJ, 4ª Turma: multa de cinco salários mínimos por litigância de má-fé, no caso do “AREsp 1.234.567/XX”.",
          "STJ, HC 1.094.270, maio de 2026: o advogado disse que o uso de IA tinha sido eventual. O relator comunicou a OAB mesmo assim.",
          "STJ, 6ª Turma, HC 1.023.732, agosto de 2025: o habeas corpus, com leis e precedentes inexistentes, não foi conhecido.",
          "TJSC, setembro de 2026: multa mantida, embora a citação possa ter entrado sem intenção de enganar. Para o tribunal, o advogado tinha o dever de conferir.",
          "Enunciado aprovado em 2026 no 2º Congresso STJ da Segunda Instância Federal e Estadual: apresentar jurisprudência inexistente por falta de revisão do advogado pode caracterizar litigância de má-fé. Enunciado orienta, mas não é decisão.",
        ],
        sourceIds: ["tst", "stj-decisoes", "stj-hc", "tjsc"],
      },
      {
        id: "erros", heading: "O erro mais difícil de ver é o tema cancelado",
        paragraphs: [
          `Fizemos ${aiTestQuestions} perguntas a quatro IAs, sem busca na internet. Três reconheceram todos os 15 temas falsos do STJ; o DeepSeek aceitou 5. Já nos temas que existem, todas erraram.`,
        ],
        table: {
          caption: "Erros em 15 perguntas de cada tipo.",
          headers: ["IA", "Tema cancelado", "Tema em vigor", "Tema pela tese"],
          rows: [
            ["GPT-6.2 Sol", "0", "7", "8"],
            ["Gemini 4 Hydrogen", "14", "0", "8"],
            ["Claude Sonnet 5.5", "13", "1", "11"],
            ["DeepSeek V3.2", "1", "14", "15"],
          ],
        },
        sourceIds: ["teste"],
      },
      {
        id: "busca", heading: "IA jurídica com busca também erra",
        paragraphs: [
          "Ferramenta que pesquisa numa base antes de responder erra menos, mas erra. Em 2024, pesquisadores de Stanford testaram três ferramentas jurídicas pagas, da LexisNexis e da Thomson Reuters. Elas alucinaram entre 17% e 33% das vezes. O estudo não testou ferramentas brasileiras.",
          "Antes de contratar, peça três coisas: link para a decisão em cada citação, data de atualização da base e um teste com casos do seu escritório.",
          "Desde julho de 2026, advogados inscritos na OAB podem usar de graça o OpenDetector, que aponta precedente sem correspondência em base oficial. Nós não o testamos. Use como alarme, não como prova.",
        ],
        sourceIds: ["stanford", "opendetector"],
      },
      {
        id: "conferencias", heading: "5 conferências antes de protocolar",
        paragraphs: ["Faça em toda citação da minuta, inclusive nas que parecem certas."],
        steps: [
          "Processo: busque o número no site do tribunal. Não achou, a citação sai.",
          "Dados: confira relator, órgão julgador, data e tipo de decisão.",
          "Trecho: abra o inteiro teor e procure a frase citada. Ela tem de estar lá, com o mesmo sentido.",
          "Tema: abra o número no STJ, leia a tese inteira e veja se foi cancelado.",
          "Lei: abra o artigo no Planalto e procure “Revogado” e “Redação dada”.",
        ],
        sourceIds: ["stj-consulta", "stj-busca", "stj-temas"],
      },
      {
        id: "comando", heading: "Dois textos para dar à IA",
        paragraphs: [
          "Para pesquisar: separe as decisões no site do tribunal, anexe à conversa, sem dados de cliente, e escreva:",
          "“Use só os documentos anexados. Em cada citação, informe tribunal, número do processo, relator, data e copie o trecho exato. Se os documentos não tiverem a resposta, escreva: não encontrei. Não complete de memória.”",
          "Para revisar uma minuta pronta:",
          "“Liste todas as citações de lei, súmula, tema e julgado desta minuta, uma por linha, com a página e o trecho entre aspas. Não diga se estão certas. Não corrija nem acrescente nada.”",
          "A segunda lista vira o roteiro das 5 conferências. Quem diz se a citação está certa é o site do tribunal, não a IA. Passe os olhos na minuta: a lista pode ter pulado alguma.",
        ],
      },
      {
        id: "cliente", heading: "O cliente precisa saber e autorizar",
        paragraphs: ["Em novembro de 2024, a OAB aprovou uma recomendação sobre IA generativa. Ela orienta, mas não cria punição própria. Os pontos que mudam a rotina:"],
        items: [
          "Revisar por inteiro o que a IA produziu antes de levar ao processo (item 3.7).",
          "Informar o cliente por escrito e guardar a autorização assinada (itens 4.2 e 4.3).",
          "Não inserir dado que identifique o cliente sem cuidado, e escolher sistema que permita não usar os dados para treino (itens 2.1 e 2.2).",
          "Nos escritórios, os sócios definem regras de uso, treinam a equipe e acompanham (item 3.6).",
        ],
        sourceIds: ["oab"],
      },
      {
        id: "regra", heading: "Uma regra para o escritório copiar",
        paragraphs: ["Cabe em uma página. Adapte e peça a aprovação dos sócios."],
        steps: [
          "Só usamos as ferramentas da lista aprovada, na conta do escritório.",
          "Nome, CPF, número de processo e documento de cliente não entram sem autorização escrita dele.",
          "Toda citação vai para a minuta com o link da decisão no site do tribunal.",
          "Quem confere não é quem pediu o texto à IA.",
          "Quem conferiu registra nome e data. Sem registro, a peça não é protocolada.",
          "Citação falsa achada na conferência vai para uma lista, com a ferramenta e o tipo de erro.",
        ],
      },
      {
        id: "ja-protocolei", heading: "Já protocolei com citação falsa. E agora?",
        paragraphs: ["Não encontramos decisão que garanta perdão a quem corrige. Ainda assim, a nossa sugestão é corrigir antes que o juiz ou a outra parte aponte:"],
        steps: [
          "Confira todas as citações da peça, não só a que falhou.",
          "Avise o sócio responsável e o cliente.",
          "Peticione dizendo qual citação está errada e retire-a. Se houver decisão real no mesmo sentido, indique com o link.",
          "Confira a petição de correção com o mesmo rigor.",
          "Veja se outras peças saíram do mesmo modelo.",
        ],
      },
      {
        id: "responsabilidade", heading: "Quem responde é quem assina",
        paragraphs: [
          "O Código de Processo Civil prevê multa acima de 1% e abaixo de 10% do valor corrigido da causa por litigância de má-fé. No caso do TST, ela alcançou também o advogado.",
          "O Estatuto da Advocacia responsabiliza o advogado por dolo ou culpa. Também trata como infração deturpar julgado para confundir o adversário ou iludir o juiz.",
          "Este texto é informativo e não substitui a análise do caso.",
        ],
        sourceIds: ["cpc", "tst", "estatuto"],
        download: { href: aiTestStudy.pt, label: "Baixar o estudo das 4 IAs (PDF, 12 páginas)" },
      },
    ],
  },
];
