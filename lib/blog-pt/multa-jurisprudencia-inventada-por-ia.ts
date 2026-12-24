import type { PtArticle } from "../blog-pt";

const accessedAt = "2026-12-24";
const tst = "https://www.tst.jus.br/noticias/-/asset_publisher/89Dk/content/empresa-e-advogado-sao-condenados-por-possivel-uso-de-ia-com-citacoes-falsas-de-jurisprudencia";
const stj = "https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2026/18102026-Quando-a-inteligencia-artificial-vira-questao-de-Justica-as-primeiras-decisoes-do-STJ-sobre-o-uso-de-IA.aspx";
const tse = "https://www.tse.jus.br/comunicacao/noticias/2025/Fevereiro/candidata-a-vereadora-em-munhoz-de-mello-pr-deve-pagar-multa-por-litigancia-de-ma-fe";
const tseTese = "https://temasselecionados.tse.jus.br/temas-selecionados/materia-processual/litigancia-de-ma-fe/generalidades";
const trt12 = "https://portal.trt12.jus.br/noticias/autora-de-processo-e-multada-apos-recurso-feito-com-ia-alterar-trecho-da-clt";
const tjpr = "https://www.tjpr.jus.br/destaques/-/asset_publisher/9jZB/content/tjpr-multa-advogado-por-litig%C3%A2ncia-de-m%C3%A1-f%C3%A9-pelo-uso-de-ia-sem-zelo-e-cautela-/18319";
const tjsc = "https://www.tjsc.jus.br/web/imprensa/-/tjsc-mantem-multa-por-uso-de-jurisprudencia-ficticia-gerada-com-o-auxilio-de-ia";
const tjdft = "https://jurisdf.tjdft.jus.br/api/v1/pesquisa/download/b44946fa-2e1e-41f0-a2e6-28b391b4f2ae";

export const multaIa: PtArticle = {
  slug: "multa-jurisprudencia-inventada-por-ia",
  title: "Multa por jurisprudência inventada por IA",
  summary: "Já houve multa de 1% do valor da causa e de cinco salários mínimos. Veja o tribunal, o processo, a data e a fonte oficial de cada caso.",
  category: "IA no escritório", publishedAt: "2026-12-24", updatedAt: "2026-12-24",
  relatedSlugs: ["como-impedir-ia-de-inventar-jurisprudencia", "comando-oculto-em-peticao"],
  sources: [
    { id: "tst", title: "TST: empresa e advogado condenados por citações falsas", url: tst, accessedAt, note: "Notícia de 10/03/2026." },
    { id: "stj", title: "STJ: as primeiras decisões sobre o uso de IA", url: stj, accessedAt, note: "Reportagem de 18/10/2026, com o caso da 4ª Turma e os enunciados." },
    { id: "tse", title: "TSE: multa por julgados inexistentes", url: tse, accessedAt, note: "Notícia de 13/02/2025." },
    { id: "tse-tese", title: "TSE: temas selecionados sobre litigância de má-fé", url: tseTese, accessedAt, note: "Página atualizada em 09/09/2026, com o número dos processos." },
    { id: "trt12", title: "TRT-12: multa após recurso feito com IA", url: trt12, accessedAt, note: "Notícia de 15/04/2026." },
    { id: "tjpr", title: "TJPR: multa a advogado pelo uso de IA", url: tjpr, accessedAt, note: "Notícia de 30/06/2026." },
    { id: "tjsc", title: "TJSC: multa mantida por jurisprudência fictícia", url: tjsc, accessedAt, note: "Notícia de 21/09/2026." },
    { id: "tjdft", title: "TJDFT: acórdão 2193625 (PDF)", url: tjdft, accessedAt, note: "Apelação julgada em 29/10/2026." },
    { id: "cpc", title: "Código de Processo Civil, no Planalto", url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm", accessedAt, note: "Arts. 80 e 81." },
    { id: "estatuto", title: "Estatuto da Advocacia, no Planalto", url: "https://www.planalto.gov.br/ccivil_03/leis/l8906.htm", accessedAt, note: "Arts. 32 e 34, XIV." },
  ],
  sections: [
    {
      id: "resposta", heading: "Sim, já houve multa",
      paragraphs: [
        "Em 2026, o TST multou uma empresa em 1% do valor da causa e o advogado dela em outro 1%. A 4ª Turma do STJ aplicou cinco salários mínimos.",
        "O motivo é citar decisão que não existe ou trecho que não está no julgado. No TJSC, a multa foi mantida mesmo que não tenha havido intenção de enganar.",
      ],
      sourceIds: ["tst", "stj", "tjsc"],
    },
    {
      id: "casos", heading: "7 casos, com o link de cada tribunal",
      paragraphs: ["Algumas decisões ainda admitiam recurso. Veja o andamento antes de citar."],
      table: {
        caption: "Citação falsa em processo, com uso de IA confirmado ou suspeito.",
        headers: ["Tribunal", "Processo", "Data", "Consequência"],
        rows: [
          ["TSE", "REspEl 060035943", "13/02/2025", "R$ 2 mil à candidata, que advogava em causa própria; OAB e Ministério Público Eleitoral avisados"],
          ["TST, 6ª Turma", "RR-0000284-92.2024.5.06.0351", "notícia de 10/03/2026", "1% da causa à empresa e 1% ao advogado; ofícios à OAB e ao MPF"],
          ["TRT-12, 2ª Turma", "0000827-67.2025.5.12.0004", "notícia de 15/04/2026", "2% da causa, cerca de R$ 1,6 mil, à autora; OAB-SC avisada; houve recurso"],
          ["STJ, 4ª Turma", "agravo em segredo de justiça", "junho de 2026", "5 salários mínimos; a notícia não diz quem paga"],
          ["TJPR, 9ª Câmara Cível", "0025387-22.2025.8.16.0001", "notícia de 30/06/2026", "Multa ao advogado; caso enviado à OAB/PR"],
          ["TJSC, Grupo de Câmaras de Direito Civil", "AR 5009417-38.2026.8.24.0000", "notícia de 21/09/2026", "Multa à parte mantida; a notícia não informa o valor"],
          ["TJDFT, 5ª Turma Cível", "0714843-80.2025.8.07.0001", "29/10/2026", "3% da causa: saiu dos advogados e passou à cliente; ofício à OAB/DF"],
        ],
      },
      rowLinks: {
        "TSE": tse, "TST, 6ª Turma": tst, "TRT-12, 2ª Turma": trt12, "STJ, 4ª Turma": stj,
        "TJPR, 9ª Câmara Cível": tjpr, "TJSC, Grupo de Câmaras de Direito Civil": tjsc, "TJDFT, 5ª Turma Cível": tjdft,
      },
      sourceIds: ["tse", "tse-tese", "tst", "trt12", "stj", "tjpr", "tjsc", "tjdft"],
    },
    {
      id: "quem-paga", heading: "Quem paga: o advogado ou o cliente?",
      paragraphs: ["Depende do tribunal."],
      items: [
        "TST, 6ª Turma: multou a empresa e também o advogado, no próprio processo. TJPR, 9ª Câmara: multou o advogado.",
        "TSE: só as partes respondem por litigância de má-fé. O dano causado pelo advogado é apurado em ação própria ou na OAB.",
        "TJDFT, 5ª Turma Cível: tirou a multa dos advogados e passou para a cliente.",
      ],
      sourceIds: ["tst", "tjpr", "tse-tese", "tjdft"],
    },
    {
      id: "lei", heading: "O que a lei prevê",
      paragraphs: [],
      items: [
        "CPC, art. 80: é litigante de má-fé quem altera a verdade dos fatos (inciso II) ou age de modo temerário (inciso V), entre outras hipóteses.",
        "CPC, art. 81: multa acima de 1% e abaixo de 10% do valor corrigido da causa, mais indenização, honorários e despesas. Se o valor da causa for irrisório ou inestimável, até 10 salários mínimos.",
        "Estatuto da Advocacia, art. 32: o advogado responde por dolo ou culpa. Em lide temerária, responde com o cliente se agiu em conluio, o que se apura em ação própria.",
        "Art. 34, XIV: é infração disciplinar deturpar julgado para confundir o adversário ou iludir o juiz.",
      ],
      sourceIds: ["cpc", "estatuto"],
    },
    {
      id: "enunciados", heading: "Os enunciados dos congressos do STJ são orientação",
      paragraphs: ["Em 2026, congressos da 1ª e da 2ª instância promovidos pelo STJ aprovaram 11 enunciados sobre IA. Dois tratam da citação falsa:"],
      items: [
        "2ª instância: usar IA sem revisão e apresentar jurisprudência inexistente pode caracterizar litigância de má-fé.",
        "1ª instância: citar jurisprudência inexistente é ato atentatório à dignidade da justiça, passível de multa de ofício.",
      ],
      sourceIds: ["stj"],
    },
    {
      id: "antes", heading: "Antes de protocolar",
      paragraphs: [
        "Abra cada citação no site do tribunal e procure nela o trecho citado.",
        "Este texto é informativo e não substitui a análise do caso.",
      ],
      links: [
        { href: "/pt/blog/como-impedir-ia-de-inventar-jurisprudencia", label: "As 5 conferências para não protocolar citação falsa" },
        { href: "/pt/teste-ia-juridica", label: "Quanto 4 IAs erram na lei brasileira" },
      ],
    },
  ],
};
