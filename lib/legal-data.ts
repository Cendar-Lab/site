// Dataset jurídico (EN e PT). Números medidos em 15/12/2026 no temas.csv do portal de dados abertos do STJ
// (precedentes qualificados, CC BY): 1.506 registros de tema, 1.200 com tese firmada, 41 com referência legislativa.
// Atualize as duas línguas juntas e só com nova medida.
export const legalDataMeasuredAt = "2026-12-15";
/** lastmod das duas páginas do dataset jurídico no sitemap: atualize quando o texto delas mudar. */
export const legalDataPageUpdatedAt = "2026-12-24";
export const stjThemeRecords = "1,506";
export const stjThemesWithThesis = "1,200";
export const stjThemesWithLegislation = "41";

type Layer = { name: string; body: string };
type Copy = {
  layers: Layer[]; fields: [string, string][]; sources: string[]; privacy: string[]; delivery: [string, string][]; faq: [string, string][];
};

export const legalDataEn: Copy = {
  layers: [
    { name: "Constitution", body: "The official text of each provision of the 1988 Constitution, versioned by amendment and linked to our Lean 4 formalization where it exists. Tasks: find the article, give the text in force on a date, formalize it." },
    { name: "Binding precedents", body: `STJ repetitive-appeal themes in v1 (STF general-repercussion themes planned for v1.1): number, question, thesis and status. On ${legalDataMeasuredAt}, the STJ file had ${stjThemeRecords} theme records, ${stjThemesWithThesis} with a settled thesis, and only ${stjThemesWithLegislation} with a structured reference to the law. We are building that link; it ships after a lawyer reviews it.` },
    { name: "Decisions", body: "In preparation: STJ decisions labelled with the outcome and the precedent applied, so a model can be graded on the result. They ship after a lawyer reviews the labels." },
  ],
  fields: [
    ["source_url", "The official page or file the record came from"],
    ["source_license", "Why the record can be used: official act, court decision or CC BY open data"],
    ["question", "What the model is asked"],
    ["answer", "The checkable answer: an article, a theme number and thesis, or an outcome"],
    ["answer_type", "article, theme or outcome, so each type gets its own checker"],
    ["valid_on", "The date the answer is true on; laws and theses change"],
  ],
  sources: [
    "Court decisions and official acts are not protected by copyright in Brazil (Law 9,610/1998, art. 8, IV).",
    "STJ open data is published under Creative Commons Attribution. Every record credits it.",
    "We do not sell data from the CNJ DataJud API: its terms of use rule out commercial use.",
    "We collect only through official downloads and pages the courts allow robots to read.",
  ],
  privacy: [
    "Names of parties, lawyers and witnesses are replaced by their role before release.",
    "Judges keep their names: they appear as public officials acting in office.",
    "Removal requests go through the form below and are answered by a person.",
  ],
  delivery: [
    ["Sample on request", "119 questions on the Constitution and STJ themes, with the answers and the checker, so you can test the format before buying."],
    ["Full set", "JSONL or Parquet files, or API access, under a commercial license. Priced per layer and volume, sent with the sample."],
    ["Custom slice", "A legal area, court or task you need, built from the same sources and schema."],
    ["Private evaluation", "New items, never published, run on your product and on GPT, Gemini, Claude and DeepSeek. You get accuracy by error type, side by side."],
  ],
  faq: [
    ["How is this different from existing Brazilian legal corpora?", "Large raw corpora already exist, mostly text without labels. This set adds the answer and its source, so you can train and grade against it. In our benchmark of 119 checks on the Constitution and STJ themes, four models scored between 42.0% and 86.6%. Asked whether 30 STJ themes were active or cancelled, Gemini and GPT gave opposite answers on 21."],
    ["Can I train a commercial model on it?", "Yes. The full set ships with a commercial license, and its sources are official acts, court decisions and STJ open data under CC BY."],
    ["Is there a case law API I can use in a product?", "The CNJ DataJud API returns case metadata, and its terms rule out commercial use. The STJ publishes open data files under CC BY. The Cendar set covers STJ themes, delivered as files or through an API. It is not a search engine for court rulings."],
    ["When is the sample ready?", "The Constitution layer is open now. The v0.2 sample, with 119 questions on the Constitution and STJ themes, goes to anyone who asks through the form."],
    ["What language is it in?", "The legal text is Brazilian Portuguese. Field names and documentation are in English."],
  ],
};

export const legalDataPt: Copy = {
  layers: [
    { name: "Constituição", body: "O texto oficial de cada dispositivo da Constituição de 1988, por emenda, ligado à nossa formalização em Lean 4 onde ela existe. Tarefas: achar o artigo, dar o texto vigente numa data, formalizar." },
    { name: "Precedentes", body: `Temas repetitivos do STJ na v1 (repercussão geral do STF prevista para a v1.1): número, questão, tese e situação. Em ${legalDataMeasuredAt.split("-").reverse().join("/")}, o arquivo do STJ tinha ${stjThemeRecords.replace(",", ".")} registros de tema, ${stjThemesWithThesis.replace(",", ".")} com tese firmada, e só ${stjThemesWithLegislation} com a referência à lei estruturada. Estamos construindo essa ligação; ela sai depois da revisão de um advogado.` },
    { name: "Decisões", body: "Em preparação: decisões do STJ com o resultado e o precedente aplicado como rótulo, para avaliar o modelo pelo resultado. Saem depois que um advogado revisar os rótulos." },
  ],
  fields: [
    ["source_url", "A página ou o arquivo oficial de onde o registro saiu"],
    ["source_license", "Por que o registro pode ser usado: ato oficial, decisão judicial ou dado aberto CC BY"],
    ["question", "O que se pergunta ao modelo"],
    ["answer", "A resposta conferível: artigo, número do tema e tese, ou resultado"],
    ["answer_type", "artigo, tema ou resultado, cada um com seu conferidor"],
    ["valid_on", "A data em que a resposta vale; lei e tese mudam"],
  ],
  sources: [
    "Decisões judiciais e atos oficiais não têm direito autoral no Brasil (Lei 9.610/1998, art. 8º, IV).",
    "Os dados abertos do STJ saem com licença Creative Commons Atribuição. Cada registro dá o crédito.",
    "Não vendemos dado da API DataJud do CNJ: o termo de uso dela proíbe uso comercial.",
    "Coletamos só por download oficial e por páginas que os tribunais liberam para robôs.",
  ],
  privacy: [
    "Nomes de partes, advogados e testemunhas viram o papel de cada um antes da entrega.",
    "Ministros e juízes mantêm o nome: aparecem como agentes públicos no exercício da função.",
    "Pedido de remoção chega pelo formulário abaixo e é respondido por uma pessoa.",
  ],
  delivery: [
    ["Amostra sob pedido", "119 perguntas sobre a Constituição e os temas do STJ, com as respostas e o corretor, para testar o formato antes de comprar."],
    ["Base completa", "Arquivos JSONL ou Parquet, ou acesso por API, com licença comercial. Preço por camada e volume, enviado com a amostra."],
    ["Recorte sob medida", "A área, o tribunal ou a tarefa que você precisa, com as mesmas fontes e o mesmo esquema."],
    ["Avaliação privada", "Itens novos, nunca publicados, rodados no seu produto, no GPT, no Gemini, no Claude e no DeepSeek. Você recebe o acerto por tipo de erro, lado a lado."],
  ],
  faq: [
    ["O que muda em relação aos corpora jurídicos que já existem?", "Já existem corpora grandes de texto, quase sempre sem rótulo. Esta base traz a resposta e a fonte dela, para treinar e avaliar contra elas. No nosso teste de 119 perguntas sobre a Constituição e os temas do STJ, quatro IAs acertaram de 42,0% a 86,6%. Perguntadas se 30 temas estavam em vigor ou cancelados, o Gemini e o GPT deram respostas opostas em 21."],
    ["Posso treinar um modelo comercial com ela?", "Sim. A base completa vem com licença comercial, e as fontes são atos oficiais, decisões judiciais e dados abertos do STJ com licença CC BY."],
    ["Existe API de jurisprudência para usar em produto?", "A API Datajud do CNJ entrega metadados e o termo veda uso comercial. O STJ publica arquivos abertos, com licença CC BY. A base da Cendar traz temas do STJ, por arquivo ou API. Não é uma busca de acórdãos."],
    ["Quando sai a amostra?", "A camada da Constituição já está aberta. A amostra v0.2, com 119 perguntas sobre a Constituição e os temas do STJ, vai a quem pedir pelo formulário."],
    ["Em que língua está?", "O texto jurídico está em português do Brasil. Os nomes de campo e a documentação, em inglês."],
  ],
};
