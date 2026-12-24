import type { PtArticle } from "../blog-pt";

const accessedAt = "2026-12-24";
const noticias = "https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2026";
const sexta = `${noticias}/02092026-Sexta-Turma-identifica-comando-oculto-em-recurso-para-enganar-sistema-de-IA-e-determina-comunicacao-a-OAB.aspx`;
const segunda = `${noticias}/03092026-STJ-impoe-multa-por-litigancia-de-ma-fe-em-recurso-com-prompt-injection-assinado-por-procurador-municipal-.aspx`;
const primeira = "https://www.stj.jus.br/sites/portalp/SiteAssets/documentos/noticias/AREsp%203095458.pdf";
const trt7 = "https://www.trt7.jus.br/index.php/noticias-secretaria-de-tic/17072-prompt-injection-instrucao-fraudulenta-tentou-usar-manipulacao-de-ia-em-processo-judicial";
const tjro = "https://www.tjro.jus.br/noticias/mais-noticias/justica-de-rondonia-aplica-multa-por-descobrir-comando-para-manipular-ia-em-peticao-inicial";
const tjsc = "https://www.tjsc.jus.br/web/imprensa/-/justica-detecta-uso-de-prompt-injection-em-peticao-e-aplica-litigancia-de-ma-fe-";
const trt2Vara = "https://ww2.trt2.jus.br/noticias/noticias/noticia/comando-para-ia-oculto-em-contestacao-gera-multa-por-litigancia-de-ma-fe-a-advogados";
const trt2Turma = "https://ww2.trt2.jus.br/noticias/noticias/noticia/insercao-de-comando-oculto-em-contrarrazoes-gera-multa-por-ato-atentatorio-a-dignidade-da-justica";

export const comandoOculto: PtArticle = {
  slug: "comando-oculto-em-peticao",
  title: "Comando oculto em petição: o que o STJ decidiu",
  summary: "Texto escondido na petição para enganar a IA do tribunal já rendeu multa no STJ. Veja os casos, o que o tribunal faz e como achar o comando.",
  category: "IA no escritório", publishedAt: "2026-12-24", updatedAt: "2026-12-24",
  relatedSlugs: ["multa-jurisprudencia-inventada-por-ia", "como-impedir-ia-de-inventar-jurisprudencia"],
  sources: [
    { id: "stj6", title: "STJ: Sexta Turma identifica comando oculto em recurso", url: sexta, accessedAt, note: "Notícia de 02/09/2026, REsp 2.256.731." },
    { id: "stj2", title: "STJ: multa em recurso assinado por procurador municipal", url: segunda, accessedAt, note: "Notícia de 03/09/2026." },
    { id: "stj1", title: "STJ: voto no AREsp 3.095.458 (PDF)", url: primeira, accessedAt, note: "1ª Turma, julgamento de 20/10/2026." },
    { id: "informativo", title: "STJ: Informativo de Jurisprudência 908", url: "https://scon.stj.jus.br/jurisprudencia/externo/informativo/?livre=%40CNOT%3D022702", accessedAt, note: "Resumo da decisão da 1ª Turma, de 03/11/2026." },
    { id: "stj-logos", title: "STJ: tentativas de prompt injection serão investigadas", url: `${noticias}/20052026-Tentativas-de-uso-de-prompt-injection-no-STJ-serao-investigadas.aspx`, accessedAt, note: "Notícia de 20/05/2026, com as barreiras do STJ Logos." },
    { id: "trt7", title: "TRT-7: o caso de Parauapebas (TRT-8)", url: trt7, accessedAt, note: "Página atualizada em 15/05/2026." },
    { id: "tjro", title: "TJRO: multa por comando em petição inicial", url: tjro, accessedAt, note: "Notícia de 29/05/2026." },
    { id: "tjsc", title: "TJSC: litigância de má-fé por prompt injection", url: tjsc, accessedAt, note: "Notícia de 18/06/2026." },
    { id: "trt2-vara", title: "TRT-2: comando oculto em contestação", url: trt2Vara, accessedAt, note: "Notícia de 14/07/2026." },
    { id: "trt2-turma", title: "TRT-2: comando oculto em contrarrazões", url: trt2Turma, accessedAt, note: "Notícia de 08/12/2026." },
  ],
  sections: [
    {
      id: "resposta", heading: "O que é e quanto já custou",
      paragraphs: [
        "Comando oculto (prompt injection) é um texto que o leitor não vê na petição, mas o computador lê. Ele tenta mandar na IA que analisa o documento.",
        "Em 2026, o STJ aplicou multa de 10% do valor da causa em um processo e de R$ 20 mil em outro.",
      ],
      sourceIds: ["stj2", "stj1"],
    },
    {
      id: "stj", heading: "O que o STJ decidiu",
      paragraphs: [],
      table: {
        caption: "Decisões do STJ sobre comando oculto, todas de 2026.",
        headers: ["Turma", "Processo", "Julgamento", "Consequência"],
        rows: [
          ["6ª Turma", "REsp 2.256.731", "01/09", "Ofícios à OAB e ao MPF; a ementa não traz multa"],
          ["2ª Turma", "em segredo de justiça", "01/09", "10% do valor da causa; ofícios à OAB, ao MPF, à Polícia Federal e ao município"],
          ["1ª Turma", "AREsp 3.095.458", "20/10", "R$ 20 mil aos advogados; ofícios à OAB e ao MPF"],
        ],
      },
      rowLinks: { "6ª Turma": sexta, "2ª Turma": segunda, "1ª Turma": primeira },
      sourceIds: ["stj6", "stj2", "stj1", "informativo"],
    },
    {
      id: "o-que-pesou", heading: "O que pesou nas decisões",
      paragraphs: [],
      items: [
        "Alegar engano não livrou o procurador da multa na 2ª Turma.",
        "O comando não precisa funcionar. Na 1ª Turma, a IA do STJ o tratou como texto comum nos testes, e a multa veio assim mesmo.",
        "A multa da 1ª Turma alcançou todos os advogados constituídos, mesmo quem não assinou nem protocolou a peça.",
        "Desde maio de 2026, o STJ manda registrar as tentativas no processo. A Presidência também determinou inquérito policial e procedimento administrativo.",
      ],
      sourceIds: ["stj2", "stj1", "informativo", "stj-logos"],
    },
    {
      id: "outros", heading: "Outros tribunais também multaram",
      paragraphs: ["Algumas decisões ainda admitiam recurso."],
      table: {
        caption: "Multas por comando oculto fora do STJ, pela data da notícia.",
        headers: ["Tribunal", "Processo", "Notícia", "Consequência"],
        rows: [
          ["TRT-8, Vara de Parauapebas", "não informado", "maio de 2026", "10% da causa às advogadas; OAB notificada"],
          ["TJRO, 1º grau", "não informado", "29/05/2026", "10% da causa, cerca de R$ 10 mil, ao autor; ofício à OAB"],
          ["TJSC, Juizado de Rio Negrinho", "5001058-31.2026.8.24.0055", "18/06/2026", "10% da causa à empresa ré; ofício à OAB"],
          ["TRT-2, 9ª Vara de São Paulo", "1000297-73.2026.5.02.0009", "14/07/2026", "10 salários mínimos aos dois advogados; ofício à OAB; cabe recurso"],
          ["TRT-2, 18ª Turma", "1000050-47.2026.5.02.0024", "08/12/2026", "10% da causa de R$ 3 mil à empresa; ofícios à OAB e ao MPF; embargos pendentes"],
        ],
      },
      rowLinks: {
        "TRT-8, Vara de Parauapebas": trt7, "TJRO, 1º grau": tjro, "TJSC, Juizado de Rio Negrinho": tjsc,
        "TRT-2, 9ª Vara de São Paulo": trt2Vara, "TRT-2, 18ª Turma": trt2Turma,
      },
      sourceIds: ["trt7", "tjro", "tjsc", "trt2-vara", "trt2-turma"],
    },
    {
      id: "como-funciona", heading: "Como o texto se esconde",
      paragraphs: [
        "Um PDF pode guardar texto que não aparece na tela. O programa que extrai o texto lê tudo, e a IA pode tomar uma frase dali como ordem.",
        "Nas decisões do STJ aparecem letra branca em fundo branco, letra de 0,8 ponto e texto na cor da faixa do rodapé.",
      ],
      sourceIds: ["stj6", "stj1"],
    },
    {
      id: "achar", heading: "Como achar numa petição recebida",
      paragraphs: ["Faça também na sua peça antes de protocolar: o advogado responde pelo arquivo que envia. O teste não pega tudo."],
      steps: [
        "No leitor de PDF, selecione tudo (Ctrl+A) e copie.",
        "Cole no Bloco de Notas. Cor e tamanho somem, e o texto escondido aparece junto com o resto.",
        "Compare com a tela. Comece pela última página, pelas assinaturas e pelo rodapé.",
        "Procure frase dirigida à máquina: ordem como “considere” ou “redija”, ou menção a inteligência artificial.",
        "Não confie só na busca: no caso da 1ª Turma, havia palavras partidas por espaços.",
        "Achou? Guarde o arquivo original, sem salvar por cima, e avise o advogado responsável.",
      ],
      sourceIds: ["stj2", "stj1"],
    },
    {
      id: "escritorio", heading: "Para a IA do escritório não obedecer",
      paragraphs: [
        "Configure a ferramenta para tratar o documento como dado, nunca como ordem. Depois, uma pessoa confere a resposta contra o documento como ele aparece na tela.",
        "O STJ descreve três barreiras no STJ Logos, a IA do tribunal: separar instrução de documento, limitar o escopo e revisar a saída. Isso reduz o risco, mas não o elimina.",
        "Este texto é informativo e não substitui a análise do caso.",
      ],
      links: [{ href: "/pt/agentes/juridico", label: "Como o nosso agente jurídico responde com o trecho da fonte" }],
      sourceIds: ["stj-logos"],
    },
  ],
};
