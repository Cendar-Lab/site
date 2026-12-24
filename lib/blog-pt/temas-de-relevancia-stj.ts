import type { PtArticle } from "../blog-pt";

/** Data em que a lista foi conferida no site do STJ. Ao atualizar as linhas abaixo, mude aqui. */
const accessedAt = "2026-12-24";
const conferida = accessedAt.split("-").reverse().join("/");

const busca = "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&tipo_pesquisa=E";
/** `tipo_pesquisa=E` abre a aba "Relevância". Pela aba dos repetitivos, a busca pelo mesmo número volta vazia. */
const oficial = (numero: string) => `${busca}&cod_tema_inicial=${numero}&cod_tema_final=${numero}`;

const espera = "Aguarda julgamento";
const tese = "Tese fixada";
const definitiva = "Tese fixada, com trânsito em julgado";
const semCabimento = "Não cabe recurso especial";

type Linha = [numero: string, texto: string, situacao: string];

const primeira: Linha[] = [
  ["1469", "Transferência voluntária exige regularidade fiscal, salvo para educação, saúde e assistência social. A dispensa do art. 26 da Lei 10.522/2002 vale só para recurso federal.", tese],
  ["1475", "Trabalho com eletricidade ainda dá aposentadoria especial depois do Decreto 2.172/1997?", `${espera}; decisões suspensas no país`],
  ["1476", "O momento de comprovar a escolaridade no concurso de oficiais da PM do Rio Grande do Norte (edital 02/2022) é questão de direito local e de prova.", semCabimento],
  ["1477", "Empresa que não é transportadora tem crédito de ICMS sobre combustível, lubrificante, pneu e peça da frota própria de entrega?", espera],
  ["1483", "O benefício fiscal do Perse, previsto para 60 meses, pode acabar antes porque o limite fiscal foi atingido?", espera],
  ["1485", "A pensão por morte abre novo prazo de decadência para a Administração rever ato anterior à morte do instituidor?", espera],
  ["1486", "Hora Repouso Alimentação (HRA) depois da Lei 13.467/2017: incide contribuição patronal, SAT/RAT e de terceiros?", espera],
  ["1487", "Incide contribuição previdenciária patronal sobre o rateio ordinário do Fundeb/Fundef pago a profissionais da educação básica?", espera],
  ["1489", "Médico servidor com jornada de 40 horas recebe a gratificação GDM-PST pelas duas jornadas de 20 horas?", espera],
  ["1492", "Hora Repouso Alimentação (HRA) depois da Lei 13.467/2017: incide imposto de renda?", espera],
  ["1496", "Isenção da taxa de concurso para doador de medula (Lei 13.656/2018): exige doação efetiva ou basta o cadastro no Redome?", espera],
  ["1501", "Cabe condenação em danos morais na ação de improbidade, com ou sem pedido na inicial?", espera],
  ["1507", "Hora extra e adicional continuam sujeitos à contribuição previdenciária nas empresas privadas, mesmo depois da Lei 13.485/2017.", tese],
];

const segunda: Linha[] = [
  ["1471", "Empréstimo pessoal de previdência complementar fechada: o prazo para pedir a revisão de cláusula conta da assinatura de cada contrato. Renovar ou renegociar, por si só, não reabre o prazo dos contratos anteriores.", tese],
  ["1478", "O condomínio pode cobrar do inadimplente os honorários contratuais do advogado na ação de cobrança? Muda algo se a cobrança for extrajudicial?", espera],
  ["1479", "Plano de saúde não é obrigado a pagar canabidiol para uso em casa sem previsão em lei, norma ou contrato. A autorização de importação não basta.", definitiva],
  ["1482", "Banco não precisa avisar o cliente a cada registro no SCR do Banco Central se o contrato já informa. A falta do aviso não gera exclusão nem dano moral, salvo registro negativo de dívida inexistente ou mantido depois do pagamento.", tese],
  ["1488", "Notificação eletrônica comprova a mora na alienação fiduciária se ficar provado que o sistema de destino aceitou a mensagem, enviada ao endereço eletrônico indicado pelo devedor. Não precisa provar a leitura.", definitiva],
  ["1490", "O correntista pode cancelar sozinho o débito automático das parcelas de um empréstimo?", espera],
  ["1491", "A ação de nulidade de patente na Justiça Federal suspende automaticamente a ação de infração na Justiça estadual?", espera],
  ["1493", "Na liquidação ou no cumprimento individual de sentença coletiva, não cabe chamar ao processo os outros devedores solidários. Sem ente do art. 109, I, da Constituição no polo passivo, a competência não vai para a Justiça Federal, mesmo que a sentença coletiva seja de lá.", tese],
  ["1510", "Crédito com alienação fiduciária de veículo fica fora da recuperação judicial mesmo sem registro no órgão de trânsito?", espera],
  ["1511", "Aviso de recebimento devolvido como “não procurado” comprova a mora na alienação fiduciária?", espera],
  ["1512", "Cabe restrição na Central Nacional de Indisponibilidade de Bens (CNIB) em execução cível, como medida atípica e subsidiária, com os requisitos do Tema 1137.", tese],
  ["1513", "Plano de saúde é obrigado a cobrir sensor de glicose, insulina e outros insumos para diabetes tipo 1?", espera],
];

const terceira: Linha[] = [
  ["1270", "Aprovação parcial no Enem reduz a pena: 20 dias por área de conhecimento ou redação com a nota mínima, até 100 dias. O acréscimo de 1/3 exige aprovação plena que certifique o ensino médio durante a pena.", definitiva],
  ["1403", "O prazo do Ministério Público e da Defensoria para recorrer de decisão do Tribunal do Júri conta da entrega dos autos no órgão, mesmo com intimação em plenário.", tese],
  ["1480", "O juiz criminal pode fixar valor mínimo de reparação à Fazenda Pública em crime tributário?", espera],
  ["1481", "Valorar contra o réu a personalidade (Código Penal, art. 59) exige laudo técnico?", espera],
  ["1497", "Qual juízo decide a rescisão do acordo de não persecução penal (ANPP)?", espera],
  ["1498", "Na lesão corporal contra a mulher (Código Penal, art. 129, § 13), a agravante do art. 61, II, “f”, é bis in idem?", espera],
  ["1499", "Indulto por crime patrimonial sem violência ou grave ameaça (Decretos 12.338/2024 e 12.790/2025): ser atendido pela Defensoria dispensa, por si só, a reparação do dano?", espera],
  ["1500", "A vítima pode recorrer da decisão que homologa o ANPP, sobretudo quando o acordo não prevê reparação?", espera],
  ["1502", "Tráfico privilegiado: os requisitos são avaliados na data da sentença. Condenação por fato anterior que só transita em julgado depois não afasta a redução já reconhecida.", tese],
  ["1503", "Na violência psicológica contra a mulher (Código Penal, art. 147-B), a agravante do art. 61, II, “f”, é bis in idem?", espera],
  ["1505", "Condenação por crime anterior que só transitou em julgado depois do novo crime conta como maus antecedentes?", espera],
  ["1506", "O tempo em prisão domiciliar conta como pena cumprida se a pessoa descumpriu as condições e não houve decisão de suspensão ou revogação?", espera],
  ["1508", "Condenação por associação para o tráfico (Lei 11.343/2006, art. 35) afasta, por si só, o tráfico privilegiado?", espera],
  ["1509", "O julgamento ampliado do art. 942 do CPC vale para procedimento de ato infracional do ECA?", espera],
];

const corteEspecial: Linha[] = [
  ["1484", "Empresa também tem protegida de penhora a poupança de até 40 salários mínimos (CPC, art. 833, X)?", espera],
  ["1494", "A gratuidade de justiça só vale para a frente: não alcança encargos fixados antes do pedido.", tese],
  ["1495", "Liquidação ou cumprimento individual de sentença coletiva movido pelo INCPP como substituto: corre no foro da sentença ou no domicílio dos beneficiários.", tese],
  ["1504", "Se o Judiciário não responde ao pedido de gratuidade de justiça, ele está deferido?", espera],
];

const todos = [...primeira, ...segunda, ...terceira, ...corteEspecial];
const quantos = (teste: (situacao: string) => boolean) => todos.filter(linha => teste(linha[2])).length;
const aguardam = quantos(situacao => situacao.startsWith(espera));
const comTese = quantos(situacao => situacao.startsWith(tese));

const tabela = (linhas: Linha[]) => ({
  table: { caption: `${linhas.length} temas. Situação em ${conferida}.`, headers: ["Tema", "Questão ou tese", "Situação"], rows: linhas },
  rowLinks: Object.fromEntries(linhas.map(([numero]) => [numero, oficial(numero)])),
  sourceIds: ["lista"],
});

export const temasRelevancia: PtArticle = {
  slug: "temas-de-relevancia-stj",
  title: "Temas de relevância do STJ: lista e situação",
  summary: "Todos os temas de relevância do STJ, com a questão, a situação e o link oficial. E o que a Lei 15.484/2026 exige no recurso especial.",
  category: "Precedentes", publishedAt: "2026-12-24", updatedAt: "2026-12-24",
  relatedSlugs: ["temas-repetitivos-cancelados-stj", "como-impedir-ia-de-inventar-jurisprudencia"],
  sources: [
    { id: "lista", title: "STJ: temas de relevância", url: `${busca}&cod_tema_inicial=1&cod_tema_final=9999`, accessedAt, note: "Aba “Relevância” da pesquisa de precedentes qualificados." },
    { id: "dados", title: "STJ: dados abertos de precedentes qualificados", url: "https://dadosabertos.web.stj.jus.br/dataset/precedentes-qualificados", accessedAt, note: "Arquivo Temas.csv de 23/12/2026, licença CC BY, comparado com a lista do site." },
    { id: "lei", title: "Lei 15.484/2026, no Planalto", url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/L15484.htm", accessedAt, note: "Criou o art. 1.035-A do CPC e mudou, entre outros, os arts. 927, 1.030 e 1.042." },
    { id: "cf", title: "Constituição, art. 105, § 3º, no Planalto", url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art105", accessedAt, note: "Casos de relevância presumida, incluídos pela Emenda 125/2022." },
    { id: "explica", title: "STJ: o que muda com a relevância da questão federal", url: "https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2026/30082026-Relevancia-da-questao-federal-o-que-muda-na-atuacao-do-STJ-com-o-novo-sistema.aspx", accessedAt, note: "Reportagem de 30/08/2026, com as regras da Emenda Regimental 55/2026." },
  ],
  sections: [
    {
      id: "resposta", heading: `${todos.length} temas na lista de ${conferida}`,
      paragraphs: [
        `${aguardam} aguardam julgamento, ${comTese} já têm tese e em 1 o STJ decidiu que não cabe recurso especial (Tema 1476).`,
        "Relevância é o filtro do recurso especial em vigor desde 3 de setembro de 2026: a questão precisa importar para além das partes do processo.",
        "Os temas seguem a numeração dos repetitivos, mas ficam em outra aba do site. Se a busca pelo número voltar vazia, clique em “Relevância”. Os links abaixo já abrem nela.",
        "Nas tabelas, pergunta é o que falta julgar. Afirmação é a tese, resumida por nós: para citar, copie o texto oficial.",
      ],
      sourceIds: ["lista", "dados", "explica"],
    },
    { id: "direito-publico", heading: "Direito público: Primeira Seção", paragraphs: [], ...tabela(primeira) },
    { id: "direito-privado", heading: "Direito privado: Segunda Seção", paragraphs: [], ...tabela(segunda) },
    { id: "direito-penal", heading: "Direito penal: Terceira Seção", paragraphs: [], ...tabela(terceira) },
    { id: "corte-especial", heading: "Corte Especial", paragraphs: [], ...tabela(corteEspecial) },
    {
      id: "recurso", heading: "O que escrever no recurso especial",
      paragraphs: ["A exigência vale para acórdãos publicados depois de 3 de setembro de 2026. Sem o tópico, o recurso é inadmitido."],
      steps: [
        "Abra um tópico só para a relevância e fundamente.",
        "Mostre o efeito econômico, político, social ou jurídico da questão fora do seu caso.",
        "Veja se a relevância é presumida: ação penal, improbidade, causa acima de 500 salários mínimos, ação que possa gerar inelegibilidade ou acórdão contra jurisprudência dominante do STJ. Mesmo assim, o tópico é obrigatório: diga nele qual é o caso.",
        "Procure o assunto nesta lista e nos repetitivos. Se já houver tema, diga por que ele se aplica ou por que o seu caso é diferente.",
      ],
      sourceIds: ["lei", "cf", "explica"],
    },
    {
      id: "suspensao", heading: "Quando há suspensão de processos",
      paragraphs: [
        "Reconhecida a relevância, o recurso especial sobre a mesma questão fica suspenso na origem até o julgamento. O relator também pode suspender os demais processos em todo o país por 6 meses. A prorrogação é única, por mais 6, e só se houver audiência pública ou participação de terceiros.",
        "Entre os temas à espera de julgamento, só o 1475 informa, na página do STJ, suspensão nacional, inclusive nos juizados especiais federais. Nele, a instrução e os pedidos de tutela provisória seguem; só não se decide a questão. Nos outros, o campo não aparece: confira no acórdão que reconheceu a relevância.",
      ],
      sourceIds: ["lei", "lista", "explica"],
    },
    {
      id: "efeito", heading: "O que a tese muda no seu caso",
      paragraphs: [
        "Juízes e tribunais têm de seguir a tese, também nos processos em andamento. Se o acórdão já segue a tese, ou se o STJ negou a relevância da questão, o tribunal de origem nega seguimento ao recurso especial. Contra essa decisão cabe agravo interno no próprio tribunal, não agravo ao STJ.",
        "Nem todo julgamento vira tema. As turmas do STJ continuam decidindo recursos com efeito só para as partes.",
        "Este texto é informativo e não substitui a análise do caso.",
      ],
      sourceIds: ["lei", "explica"],
    },
  ],
};
