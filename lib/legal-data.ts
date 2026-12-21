// Dataset jurídico (EN e PT). Números medidos em 15/12/2026 no temas.csv do portal de dados abertos do STJ
// (precedentes qualificados, CC BY): 1.506 registros de tema, 1.200 com tese firmada, 41 com referência legislativa.
// Atualize as duas línguas juntas e só com nova medida.
export const legalDataMeasuredAt = "2026-12-15";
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
    { name: "Binding precedents", body: `STJ repetitive-appeal themes in v1 (STF general-repercussion themes planned for v1.1): number, question, thesis, status and the article the thesis applies. The STJ publishes ${stjThemeRecords} theme records, ${stjThemesWithThesis} with a settled thesis, and only ${stjThemesWithLegislation} with a structured reference to the law. That link is what we add.` },
    { name: "Decisions", body: "STJ decisions labelled with the outcome and the precedent applied, so a model can be graded on the result, not only on the text." },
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
    ["Open sample", "A slice of each layer on Hugging Face, so you can test the format and the checkers before buying."],
    ["Full set", "JSONL or Parquet files, or API access, under a commercial license. Priced per layer and volume, sent with the sample."],
    ["Custom slice", "A legal area, court or task you need, built from the same sources and schema."],
    ["Private evaluation", "New items, never published, run on your product and on four frontier models. You get accuracy by error type, side by side."],
  ],
  faq: [
    ["How is this different from existing Brazilian legal corpora?", "Large raw corpora already exist, mostly text without labels. This set adds the answer and its source, so you can train and grade against it. In our v0.1 benchmark of 240 verifiable checks across CF/88 and STJ CC BY data, four frontier models scored between 32.1% and 64.6% overall accuracy and missed up to 93.3% of active or cancelled STJ precedent status checks."],
    ["Can I train a commercial model on it?", "Yes. The full set ships with a commercial license, and its sources are official acts, court decisions and STJ open data under CC BY."],
    ["When is the sample ready?", "The Constitution layer is open now. The v0.1 sample (1988 Constitution plus STJ precedents and decisions under CC BY) is ready for sample requests via the form."],
    ["What language is it in?", "The legal text is Brazilian Portuguese. Field names and documentation are in English."],
  ],
};

export const legalDataPt: Copy = {
  layers: [
    { name: "Constituição", body: "O texto oficial de cada dispositivo da Constituição de 1988, por emenda, ligado à nossa formalização em Lean 4 onde ela existe. Tarefas: achar o artigo, dar o texto vigente numa data, formalizar." },
    { name: "Precedentes", body: `Temas repetitivos do STJ na v1 (repercussão geral do STF prevista para a v1.1): número, questão, tese, situação e o artigo a que a tese se aplica. O STJ publica ${stjThemeRecords.replace(",", ".")} registros de tema, ${stjThemesWithThesis.replace(",", ".")} com tese firmada, e só ${stjThemesWithLegislation} com a referência à lei estruturada. Essa ligação é o que acrescentamos.` },
    { name: "Decisões", body: "Decisões do STJ com o resultado e o precedente aplicado como rótulo, para avaliar o modelo pelo resultado, não só pelo texto." },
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
    ["Amostra aberta", "Um recorte de cada camada no Hugging Face, para testar o formato e os conferidores antes de comprar."],
    ["Base completa", "Arquivos JSONL ou Parquet, ou acesso por API, com licença comercial. Preço por camada e volume, enviado com a amostra."],
    ["Recorte sob medida", "A área, o tribunal ou a tarefa que você precisa, com as mesmas fontes e o mesmo esquema."],
    ["Avaliação privada", "Itens novos, nunca publicados, rodados no seu produto e em quatro modelos de ponta. Você recebe o acerto por tipo de erro, lado a lado."],
  ],
  faq: [
    ["O que muda em relação aos corpora jurídicos que já existem?", "Já existem corpora grandes de texto, quase sempre sem rótulo. Esta base traz a resposta e a fonte dela, para treinar e avaliar contra elas. No benchmark v0.1 com 240 checagens verificáveis na CF/88 e no STJ (CC BY), quatro modelos de fronteira acertaram entre 32,1% e 64,6% no geral e erraram até 93,3% na situação vigente ou cancelada de temas do STJ."],
    ["Posso treinar um modelo comercial com ela?", "Sim. A base completa vem com licença comercial, e as fontes são atos oficiais, decisões judiciais e dados abertos do STJ com licença CC BY."],
    ["Quando sai a amostra?", "A camada da Constituição já está aberta. A amostra v0.1 (Constituição de 1988 mais precedentes e decisões do STJ sob licença CC BY) é enviada mediante pedido no formulário."],
    ["Em que língua está?", "O texto jurídico está em português do Brasil. Os nomes de campo e a documentação, em inglês."],
  ],
};
