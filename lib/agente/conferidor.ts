import { acima, avisos, consultar, textoDe, type Base } from "./base";
import { citacoes, type Citacao } from "./citacao";

/**
 * Confere as citações de um texto qualquer (a resposta de outro chatbot, uma petição) contra a Constituição e os temas do STJ.
 * Só diz se o dispositivo existe e está em vigor. Não diz se a explicação está certa.
 * "Não existe" e "Revogado" só saem quando o texto liga o artigo à Constituição e a citação foi lida inteira.
 * Na dúvida sobre a lei, "sem_lei". Se sobrou inciso, parágrafo ou alínea sem ler na mesma frase, "nao_li".
 */
export type Achado = {
  id: string;
  inicio: number;
  fim: number;
  escrito: string;
  rotulo: string;
  estado: "vigente" | "revogado" | "nao_existe" | "outra_lei" | "sem_lei" | "nao_li";
  /** O que a consulta à Constituição deu quando não reconhecemos a lei. */
  naConstituicao?: "vigente" | "revogado" | "nao_existe";
  /** O texto não ligou o artigo a uma lei; pelo contexto, foi conferido na Constituição. */
  suposto?: boolean;
  nota?: string;
  texto?: string;
  avisos?: string[];
};

type Origem = "cf" | "adct" | "outra" | `ec${string}`;
type Mencao = { origem: Origem; inicio: number; fim: number };

/** Número de lei perto do nome: "Lei nº 8.112", "Lei n. 8.112", "Lei n.º 8.112", "Resolução CNJ n. 125". */
const COM_NUMERO = String.raw`(?=[^.;\n]{0,40}\d|[^.;\n]{0,30}\bn[ºo°]?\.\s?[ºo°]?\s*\d)`;

/** O resto do nome: "Constituição Federal de 1988", "da República Federativa do Brasil". */
const NOME_CF = String.raw`(?:\s+(?:Federal|FEDERAL|Brasileira|d[ao]\s+(?:Rep[úu]blica(?:\s+Federativa\s+do\s+Brasil)?|Brasil)))?(?:\s*(?:\/|de\s+)(?:19)?88)?\b`;
/** Nomes de lei que aparecem perto de um artigo. Menção dentro de outra maior não conta. */
const LEIS: [RegExp, Origem | ((m: RegExpMatchArray) => Origem)][] = [
  [/\bADCT\b|\bAto das Disposi[çc][õo]es Constitucionais Transit[óo]rias\b/gi, "adct"],
  [/\b(?:Emenda Constitucional|Emenda|EC)\s*(?:n[ºo°.]*\s*)?(\d{1,3})\b(?!\.\d)/gi, (m) => `ec${Number(m[1])}`],
  // De outro ente ou de outro tempo: "Constituição do Estado", "Paulista", "de 1967".
  [/\bConstitui[çc][ãa]o\s+(?:Estadual|Paulista|Mineira|Fluminense|Ga[úu]cha|Portuguesa|Americana|Alem[ãa]|Italiana|Francesa|Espanhola|Argentina|Uruguaia|Chilena|Colombiana|Mexicana|Imperial|Anterior\b|d[aeo]s?\s+(?!(?:19)?88\b|(?:noss[oa]\s+)?(?:Brasil|Rep[úu]blica|pa[íi]s|povo)\b|brasileiros\b|5 de outubro))[^\s,.;)]*|\bLei Fundamental\s+(?:alem[ãa]|de Bonn|da Alemanha)/gi, "outra"],
  // A Constituição de antes: "CF/67", "Constituição Federal de 1946", "Carta Política de 1969". "Anterior à EC 103" é a de hoje.
  [/\b(?:Constitui[çc][ãa]o|C\.?\s?F\.?|CRFB|Carta)(?:\s+(?:Federal|Brasileira|Magna|Maior|Pol[íi]tica|Constitucional|d[ao]\s+(?:Rep[úu]blica(?:\s+Federativa\s+do\s+Brasil)?|Brasil)))?(?:(?:\s?[/-]\s?|,?\s+de\s+|\s+\()(?:18(?:24|91)|(?:19)?(?:34|37|46|67|69))(?![\wÀ-ÿªº])|\s+(?:anterior|pret[ée]rita)\b(?!\s+(?:à|aos?\s|a\s)))/gi, "outra"],
  [new RegExp(String.raw`\b(?:Constitui[çc][ãa]o|CONSTITUI[ÇC][ÃA]O)${NOME_CF}|\bconstitui[çc][ãa]o(?=\s+(?:federal|brasileira|de (?:19)?88|da rep[úu]blica))|(?<=\b[dn]a )constitui[çc][ãa]o\b(?!\s+em\s+mora)`, "g"), "cf"],
  [/\bC\.?\s?F\.?(?:B|R)?(?:\s?[/-]?\s?(?:19)?88)?(?![\wÀ-ÿ])|\bCRFB(?:\s?[/-]?\s?(?:19)?88)?\b|\bCR\s?[/-]\s?(?:19)?88\b|(?<=\b[dn]a )cf\b/g, "cf"],
  [/\bCarta (?:Magna|Maior|Pol[íi]tica|Constitucional|Federal|Cidad[ãa]|da Rep[úu]blica|de (?:19)?88)\b|\bMagna Carta\b|\bLei (?:Maior|Fundamental)\b|\b(?:Texto|Diploma) (?:Constitucional|Magno|Maior)\b/gi, "cf"],
  [/\bc[óo]digos?(?:\s+(?:de\s+|do\s+|da\s+)?[A-ZÀ-Ýa-zà-ÿ]+)?|\bestatuto\b|\bMarco (?:Civil|Legal)\b|\bRegimento Interno\b|\bConsolida[çc][ãa]o das Leis\b|\b(?:cpc|cpp|cdc|clt|ctb|ctn|eca|lgpd)\b/gi, "outra"],
  [/\b(?:N?CPC|CPP|CPB?|CPM|CPPM|CCB?|C\.\s?C|C\.\s?P\.\s?C|CLT|CDC|CTB|CTN|LDB|LGPD|ECA|LINDB|LEP|LEF|LIA|LRF|LOAS|LACP|CADH|PIDCP|DUDH|CERJ|EOAB|RI[A-Z]{2,5})\b|(?<=\bdo )c[cp]\b/g, "outra"],
  [new RegExp(String.raw`\b(?:leis?|lc|dl|decretos?(?:-leis?)?|medida provis[óo]ria|mp|resolu[çc][ãa]o|portaria|instru[çc][ãa]o normativa|provimento|regulamento|regimento|conven[çc][ãa]o|pacto|tratado)\b${COM_NUMERO}`, "gi"), "outra"],
  [/\b(?:Lei|LEI|lei)\s+(?!(?:Maior|MAIOR|Fundamental|FUNDAMENTAL)\b)(?:d[oae]s?\s+)?[A-ZÀ-Ý][\wÀ-ÿ]+|\b(?:Conven[çc][ãa]o|Pacto|Tratado|Declara[çc][ãa]o|Protocolo)\s+(?:d[aeo]s?\s+|sobre\s+)?[A-ZÀ-Ý][\wÀ-ÿ]+/g, "outra"],
];

function mencoes(texto: string): Mencao[] {
  const lista = LEIS.flatMap(([regra, origem]) => [...texto.matchAll(regra)].map((m) => ({ origem: typeof origem === "string" ? origem : origem(m), inicio: m.index, fim: m.index + m[0].length })));
  return lista.filter((a) => !lista.some((b) => b !== a && b.inicio <= a.inicio && b.fim >= a.fim && b.fim - b.inicio > a.fim - a.inicio)).sort((a, b) => a.inicio - b.inicio);
}

/** O que cabe entre o artigo e o nome da lei: "caput", "e seguintes", "ambos", um parêntese, negrito. */
const RESTO = String.raw`^[\s*_,"”]*(?:(?:["“]?caput|(?:(?:al[íi]neas?|letras?)\s+)?["“'‘]?[a-z]["”'’]?(?![\wÀ-ÿ])(?=\s*,|\s+d[ao]\s)|\([^()]{0,160}\)|e\s+(?:seus\s+|suas\s+)?(?:seguintes|ss\b\.?|par[áa]grafos?|incisos?|al[íi]neas?|§§?)|ambos|todos|todas)[\s*_,]*)*`;
const LIGACAO = new RegExp(String.raw`${RESTO}(?:[(\[/–-]\s*)?(?:(?:d[aeo]s?|n[ao]s?)\s+)?(?:(?:pr[óo]pri[oa]|atual|noss[oa]|vigente|nov[oa]|velh[oa]|antig[oa]|revogad[oa]|referid[oa]|citad[oa])\s+)*[*_"“\[]*$`, "i");
/** "do mesmo diploma", "da mesma lei", "do referido Código": é a última lei citada antes, mesmo em outra frase. */
const DE_NOVO = new RegExp(String.raw`${RESTO}d[aeo]s?\s+(?:mesm|referid|citad|aludid|mencionad|supracitad)[oa]\s+(?:diploma|lei|c[óo]digo|norma|texto|estatuto|carta|constitui)`, "i");
/** "da mesma lei", "do mesmo código": ninguém chama a Constituição assim. É de uma lei que o leitor não reconheceu. */
const DE_OUTRA = new RegExp(String.raw`${RESTO}d[aeo]s?\s+(?:mesm|referid|citad|aludid|mencionad|supracitad)[oa]\s+(?:lei(?!\s+(?:maior|fundamental))|c[óo]digo|estatuto)`, "i");
/** "da LEP", "do contrato social": vem o nome de uma norma que não está na lista. Não é a Constituição. */
const OUTRO_NOME = new RegExp(String.raw`${RESTO}(?:[(/–-]\s*)?d[aeo]s?\s+[*_"“]*(?:[A-Z]{2,}|(?:[Ll]ei|[Dd]ecreto|[Rr]egimento|[Rr]egulamento|[Cc]onven[çc][ãa]o|[Cc]ontrato|[Ee]dital|[Pp]ortaria|[Rr]esolu[çc][ãa]o|[Dd]iploma)(?![\wÀ-ÿ]))`);
/** O que cabe entre dois artigos da mesma lista: "c/c", "e no", "combinado com o", "na forma do". */
const ENTRE = new RegExp(String.raw`${RESTO}(?:(?:e|ou|c\/c|combinad[oa]s?\s+com|conjugad[oa]s?\s+com|bem\s+como|assim\s+como|n[ao]\s+forma|nos\s+termos)[\s,]*(?:(?:ainda|tamb[ée]m)[\s,]*)?)?(?:(?:com|d[aeo]s?|n[ao]s?|pel[ao]s?|aos?|[aà]s?|os?)\s+)*[*_\[]*$`, "i");
/** Estilo "CPC, art. 300, CF, art. 5º": a sigla vem antes do artigo dela. */
const SIGLA_ANTES = /^(?:\/\d{2,4})?[\s,:*_(–-]*(?:(?:em\s+seus?|n[oa]s?|vide|veja|ver)\s+)?(?:arts?\b|artigos?\b|§|inciso)/i;
/** "A Constituição garante, no art. 5º": até quatro palavras entre a lei e o "no". */
const NO_ARTIGO = /^(?:\s+(?!(?:e|mas|ao)\s)[\wÀ-ÿ/]+){0,4},?\s+(?:em\s+seus?|n[oa]s?)\s+["“*_]*$/i;
/** "Segundo a Constituição, o art. 5º". Em "Embora a Constituição garanta X, o art. 1.228", não dá para saber. */
const INTRODUZ = /(?:\b(?:segundo|conforme|consoante|acordo com)(?:\s+a)?|\b(?:termos da|luz da|pela|na))\s+["“*_]*$/i, O_ARTIGO = /^,?\s+os?\s+["“*_]*$/;
/** "O Código Civil e a Constituição, nos arts. 1.228 e 5º": com duas leis juntas, não dá para saber de qual é cada um. */
const DUAS_LEIS = /^\s*(?:,|,?\s*(?:e|ou)\s)\s*(?:(?:[oa]s?|[dn][oa]s?|pel[oa]s?)\s+)?["“*_]*$/i;

/** Inciso, parágrafo ou alínea solto na frase: pedaço de uma citação numa ordem que o leitor não conhece. */
const SOLTO = /(?<![\wÀ-ÿ])(?:§{1,2}\s*\d|(?:par[áa]grafos?|incisos?|incs?\.)\s*(?:\d|[ivxlc]+(?![\wÀ-ÿ])|[úu]nico|primeiro|segundo|terceiro|quarto|quinto|sexto|s[ée]timo|oitavo|nono|d[ée]cimo|vig[ée]simo)|al[íi]neas?\s+(?!e\s+(?:os\s+|seus\s+)?(?:incisos|par[áa]grafos))["“'‘]?[a-z]["”'’]?(?![\wÀ-ÿ]))/gi;
/** Solto sem a palavra "inciso", só conta colado: "art. 5º da CF, LXXXV", "Art. 5º — LXXXV" e a letra de "art. 103 - B da Constituição". */
const COLOU = /^\s*[–-]\s*[A-H](?=\s*,|\s+d[ao]\s)|^[\s*_]*[,(:–—-][\s*_]*(?:XC[IVX]*|[IVXL]+)(?![\wÀ-ÿ]|\.\s)/;
/** Onde a frase acaba. Linha nova só conta quando a de baixo abre outra frase, item ou parágrafo de lei; senão, é quebra de PDF. */
const CORTE = /[.!?]["”)\]*_]*\s+(?=[A-ZÀ-Ý"“(*_§[])|;["”)\]*_]*\s+(?=[A-ZÀ-Ý"“(*_[])|(?:\.\.\.|…)[)\]]?\s|\n\s*(?=\n|[-*•–—|#>A-ZÀ-Ý"“([]|\d{1,2}[.)]\s|(?<![,(–—-]\s*)§)/;
const ABREVIA = /\b(arts?|incs?|al|n|fls?|p)\.(?=\s)/gi;
/** "§ 4º, além do art. 5º", "o § 3º e o art. 144": são duas citações. Em ", e 489, § 1º", o parágrafo é do 489, que ficou sem ler. */
const SOMA = /(?:\balém\s+d[oa]s?|(?:^|[\s,])(?:e|ou|nem|com|c\/c)(?:\s+(?:[dnp][oa]s?|pel[oa]s?|[oa]s?|aos?))?)\s+["“*_]*$/i, DE_OUTRO_NUMERO = /(?:,|\be)\s+\d{1,4}[º°o]?\s*,?\s*$/i;

/** O texto da lei copiado entre aspas depois da citação: "§ 1º As normas…". */
const ABRE_ASPAS = /[\s:(*_]["“]([^"“”]*)$/;
/** O rótulo do próprio parágrafo citado, no começo do texto copiado. */
const REPETE = (id: string) => { const [, n, unico] = id.match(/_par(\d+)(u)?/) ?? []; return new RegExp(unico ? "^par[áa]grafo\\s+[úu]nico" : `^§\\s*${n ?? "x"}(?!\\d)`, "i"); };
const ALHEIO = /^\d*[º°o]?\s*,?\s+(?:d[oa]s?\s+§\s*\d+[º°o]?\s+)?d[oa]s?\s+(?:mesm[oa]\s+lei|cl[áa]usula|s[úu]mula|contrato|edital|item|conven[çc][ãa]o|resolu[çc][ãa]o|portaria|regimento|regulamento|estatuto)(?![\wÀ-ÿ])/i;
const NA_CLAUSULA = /\b(?:cl[áa]usula|item|s[úu]mula(?:\s+vinculante)?)\s+(?:n[ºo°.]*\s*)?\d[\d.]*[ªº°a]?(?:\s+d[oa]\s+[A-Z]{2,4})?\s*[,(]?\s*$/i;
/** As citações com sobra. Cada pedaço solto é da seguinte, se vier "do" ("o § 3º do referido art. 144"); senão, da anterior na mesma frase; senão, da seguinte. */
function sobras(texto: string, lista: Citacao[]): Set<number> {
  const quais = new Set<number>(), mesmaFrase = (de: number, ate: number) => ate - de < 300 && !CORTE.test(texto.slice(de, ate + 1).replace(ABREVIA, "$1 "));
  let i = 0;
  for (const m of texto.matchAll(SOLTO)) {
    while (i < lista.length && lista[i]!.fim <= m.index) i++;
    const seguinte = lista[i], anterior = lista[i - 1], fim = m.index + m[0].length;
    if (seguinte && seguinte.inicio <= m.index) continue;
    const aspas = anterior && m.index - anterior.fim < 2000 ? texto.slice(anterior.fim, m.index).match(ABRE_ASPAS) : null;
    if (aspas && (aspas[1]!.trim() || REPETE(anterior!.id).test(texto.slice(m.index, fim + 8)))) continue;
    if (ALHEIO.test(texto.slice(fim, fim + 40)) || NA_CLAUSULA.test(texto.slice(Math.max(0, m.index - 40), m.index))) continue;
    const vai = !!seguinte && mesmaFrase(fim, seguinte.inicio), volta = !!anterior && mesmaFrase(anterior.fim, m.index);
    const ate = vai ? texto.slice(fim, seguinte.inicio) : "", soma = vai && /^art/i.test(seguinte.escrito) && SOMA.test(ate);
    if (vai && !soma && (!volta || /\s(?:d[oa]s?|aos?)\s+(?:[\wÀ-ÿ]+\s+)?["“*_]*$/i.test(ate))) quais.add(i);
    else if (volta && !DE_OUTRO_NUMERO.test(texto.slice(anterior.fim, m.index))) quais.add(i - 1);
  }
  return quais;
}

/** Item de lista que abre pelo artigo: "- **Art. 300**", "2. Art. 311", "| Art. 5º". */
const ITEM = String.raw`^\s*(?:(?:[-*•–|_]|\d{1,2}[.)])[\s*_]*)?`, ITEM_VAZIO = new RegExp(`${ITEM}$`), ITEM_DE_ARTIGO = new RegExp(`${ITEM}(?:arts?\\b|artigos?\\b|§|inc)`, "i");

/** `lei`: onde acaba o nome da lei, quando ele vem depois do artigo. */
type Fonte = { origem: Origem; como: "ligado" | "frase" | "contexto" | "nada"; lei?: number };

/** De que lei é cada artigo. Vai do fim para o começo, porque "art. 186 c/c art. 927 do CC" herda a lei do seguinte. */
function origens(texto: string, lista: Citacao[], leis: Mencao[]): Fonte[] {
  const saida: Fonte[] = [];
  for (let i = lista.length - 1; i >= 0; i--) {
    const { id, inicio, fim } = lista[i]!, seguinte = lista[i + 1];
    const depois = leis.find((l) => l.inicio >= fim), antes = leis.findLast((l) => l.fim <= inicio);
    const resto = texto.slice(fim, fim + 260), ateLei = depois && depois.inicio - fim < 260 ? texto.slice(fim, depois.inicio) : ".";
    // Em "art. 5º, X, da CF, art. 6º, VI, art. 14 do CDC", a CF já é do artigo anterior.
    const entrada = antes ? texto.slice(Math.max(0, antes.inicio - 24), antes.inicio) : "", entre = antes ? texto.slice(antes.fim, inicio) : "", introduz = INTRODUZ.test(entrada);
    const outra = antes && leis.findLast((l) => l.fim <= antes.inicio), duas = !!outra && outra.origem !== antes.origem && DUAS_LEIS.test(texto.slice(outra.fim, antes.inicio));
    const encostada = antes && entre.length < 24 && !/:\s*\n|\n\s*(?:\n|[-*•–|]|\d{1,2}[.)])/.test(entre) && SIGLA_ANTES.test(texto.slice(antes.fim, antes.fim + 24));
    const colada = antes && !duas && (introduz || !/\bd[aeo]s?\s+["“*_]*$/i.test(entrada)) && (encostada || NO_ARTIGO.test(entre) || (introduz && O_ARTIGO.test(entre)));
    // A Constituição acaba no art. 250: em "À luz da Constituição, o art. 1.723" e "protege a propriedade regulada no art. 1.228", o artigo é do Código Civil.
    const alem = Number(id.match(/^art(\d+)/)?.[1]) > 250, paragrafo = antes ? texto.lastIndexOf("\n", antes.inicio) : 0;
    /** Lei citada antes, sem encostar no artigo, é palpite se o número passa de 250 ou se outra lei veio antes dela no mesmo parágrafo. */
    const palpite = !!antes && !encostada && ((alem && !/^,?(?:\s+[\wÀ-ÿ]+)?,?\s+(?:em\s+seu|n[oa])s?\s+$/i.test(entre)) || (!NO_ARTIGO.test(entre) && leis.some((l) => l.origem === "outra" && l.inicio > paragrafo && l.fim <= antes.inicio)));
    const siglaDepois = depois && /^[\s,–-]*$/.test(ateLei) && SIGLA_ANTES.test(texto.slice(depois.fim, depois.fim + 24));
    const fraseDe = (a: Mencao) => inicio - a.fim < 2000 && !/[.!?]["”)]?\s+(?=[A-ZÀ-Ý"“(*§])|\n/.test(texto.slice(a.fim, inicio + 1).replace(/\b(?:arts?|inc|al|n)\.\s/gi, " "));
    /** "Código de Processo Civil:" numa linha e os artigos nas seguintes: o título dá a lei da lista. */
    const doTitulo = (a: Mencao) => {
      if (inicio - a.fim > 4000) return false;
      const comeco = texto.lastIndexOf("\n", a.inicio) + 1, linhas = texto.slice(comeco, inicio).split("\n"), titulo = linhas[0]!;
      return linhas.length > 1 && ITEM_VAZIO.test(linhas.at(-1)!) && linhas.slice(1, -1).every((l) => !l.trim() || ITEM_DE_ARTIGO.test(l))
        && (a.origem === "outra" || !/\.[\s*_]*$/.test(titulo)) && ![...lista, ...leis.filter((l) => l.origem !== a.origem)].some((c) => c.inicio >= comeco && c.inicio < comeco + titulo.length);
    };
    /** O seguinte tem "art." próprio ("art. 300 e no art. 5º da CF"): a lei dele é só um palpite. Em "arts. 251 e 252 da CF", não. */
    const outroArt = !!seguinte && seguinte.inicio > fim && /art/i.test(texto.slice(seguinte.inicio, seguinte.fim));
    // Em outra linha, só liga com preposição ("art. 5º, LV,\nda Constituição"). Sem ela, é o título da seção seguinte.
    const outraLinha = ateLei.includes("\n") && !/\bd[aeo]s?\s+[*_"“]*$/i.test(ateLei);
    const itemDeOutra = !!depois && !!antes && depois.origem !== antes.origem && !/\n/.test(ateLei) && /\(\s*$/.test(ateLei) && /^(?:(?!art)[^()\n]){0,40}\)/i.test(texto.slice(depois.fim, depois.fim + 42));
    if (depois && !outraLinha && LIGACAO.test(ateLei) && !(colada && siglaDepois)) saida[i] = { origem: depois.origem, como: "ligado", lei: depois.fim };
    else if (antes && DE_NOVO.test(resto)) saida[i] = { origem: DE_OUTRA.test(resto) ? "outra" : antes.origem, como: "ligado" };
    else if (OUTRO_NOME.test(resto)) saida[i] = { origem: "outra", como: "ligado" };
    else if (seguinte && (!colada || (!outroArt && saida[i + 1]!.como === "ligado" && saida[i + 1]!.origem !== antes.origem)) && saida[i + 1]!.como !== "nada" && saida[i + 1]!.como !== "contexto" && (seguinte.inicio <= fim || (seguinte.inicio - fim < 260 && ENTRE.test(texto.slice(fim, seguinte.inicio).replace(outroArt ? "" : /^\s*;/, ""))))) saida[i] = { origem: saida[i + 1]!.origem, como: outroArt && saida[i + 1]!.origem !== "outra" ? "frase" : saida[i + 1]!.como };
    // Das emendas a base só traz as regras próprias: "Pela EC 132, o art. 156-A" fala da Constituição.
    else if (antes && !antes.origem.startsWith("ec") && (colada ? !palpite : !itemDeOutra && doTitulo(antes) && (!alem || antes.origem === "outra"))) saida[i] = { origem: antes.origem, como: "ligado" };
    else if (antes && (colada || fraseDe(antes) || doTitulo(antes))) saida[i] = { origem: antes.origem, como: "frase" };
    else saida[i] = { origem: "cf", como: antes?.origem === "cf" || !leis.some((l) => l.origem === "outra") ? "contexto" : "nada" };
  }
  return saida;
}

const NUM_TEMA = String.raw`(?:\d{1,2}\.\d{3}|\d{1,4})(?![\dº]|\.\d)`;
const TEMAS = new RegExp(String.raw`\btemas?\s+(?:repetitivos?\s+)?(?:n[ºo°.]*\s*)?(${NUM_TEMA}(?:\s*(?:,|,?\s+e)\s*${NUM_TEMA})*)`, "gi");
const DO_STJ = String.raw`STJ\b|Superior Tribunal de Justi[çc]a|repetitivos?\b|(?:E|A|Ag)*REsp\b`;
const DE_OUTRO = String.raw`STF\b|Supremo\b|repercuss[ãa]o geral|(?:A?RE|ADI|ADPF)\s*(?:n[ºo°.]*\s*)?\d|TST\b|Tribunal Superior do Trabalho|TNU\b|TSE\b|TJ[A-Z]{2}\b|TRF|IRDR\b|IAC\b`;

/** "Repetitivo" sozinho é do STJ, menos quando o último tribunal citado até o fim da frase é o TST, que também julga repetitivos. */
const doTst = (texto: string, inicio: number, fim: number) => [...(texto.slice(Math.max(0, inicio - 1500), fim) + texto.slice(fim, fim + 60).split(/[;\n]|\.\s/)[0]!).matchAll(/\b(?:STJ|Superior Tribunal de Justi[çc]a|REsp|TST|Tribunal Superior do Trabalho)\b/g)].at(-1)?.[0].startsWith("T") ?? false;

/** De que tribunal é o tema: o nome logo depois; senão, o último nome antes, na mesma frase. */
function tribunalDoTema(texto: string, inicio: number, fim: number): "stj" | "outro" | undefined {
  const de = (m: RegExpMatchArray) => (m[1] && !(/^repetitivo/i.test(m[1]) && doTst(texto, inicio, fim)) ? "stj" : "outro");
  const perto = texto.slice(fim, fim + 60).match(new RegExp(String.raw`^\s*(?:[/(,–-]\s*)?(?:d[oae]\s+|(?:fixad|firmad|julgad|decidid|definid|estabelecid|apreciad)[oa]\s+(?:pel[oa]|n[oa]|em)\s+)?(?:(${DO_STJ})|(${DE_OUTRO}))`, "i"));
  if (perto) return de(perto);
  const frase = texto.slice(Math.max(0, inicio - 160), inicio).split(/[!?;\n]|\.\s+(?=[A-ZÀ-Ý])/).at(-1)!;
  const ultimo = [...`${frase} ${/^tema\w*\s+repetitivo/i.test(texto.slice(inicio, fim)) ? "repetitivo" : ""}`.matchAll(new RegExp(String.raw`\b(?:(${DO_STJ})|(${DE_OUTRO}))`, "gi"))].at(-1);
  if (ultimo) return de(ultimo);
  const adiante = texto.slice(fim, fim + 60).split(/[;\n]|\.\s/)[0]!.match(new RegExp(String.raw`\b(?:(${DO_STJ})|(${DE_OUTRO}))`, "i"));
  return adiante ? de(adiante) : undefined;
}

/** Julgado, súmula ou número de processo: é o que mais se inventa, e não está na nossa base. */
const JULGADO = [
  /(?<![\wÀ-ÿ])(?:(?:E|A|Ag)*REsp|A?RE|R?HC|RMS|ADI|ADC|ADO|ADPF|Rcl)s?\s+(?:[nN][ºo°.s]*\s*)?\d/,
  /(?<![\wÀ-ÿ])(?:s[úu]mulas?(?:\s+vinculantes?)?|enunciados?|informativos?|ac[óo]rd[ãa]os?|recursos? (?:especia(?:l|is)|extraordin[áa]rios?)|habeas corpus|mandados? de seguran[çc]a|agravos?(?: de instrumento| interno| regimental)?|apela[çc][ãa]o(?: c[íi]vel| criminal)?)\s+(?:n[ºo°.s]*\s*)?\d/i,
  /\b\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}\b/,
];
export const citaJulgado = (texto: string) => JULGADO.some((regra) => regra.test(texto));

export function conferirTexto(colado: string, base: Base): Achado[] {
  const texto = colado
    .replace(/(?<=[\dIVXLC])-\r?\n[ \t]*(?=[A-H]\b)/g, "-")
    .replace(/(?<=\p{Ll})(?<![Dd]ecreto)-\r?\n[ \t]*(?=\p{Ll})|(?<=\p{Lu})-\r?\n[ \t]*(?=\p{Lu})/gu, "")
    .replace(/(?<=\d[º°o]?[\s*_]{0,4})\((?=\s*(?:(?:incisos?\s|inc\.)\s*[IVXL]|§+\s*\d|[Pp]ar[áa]grafos?\s+(?:\d|[úu]nico)|[IVXL]+\s*\)))((?:(?!\bart)[^()]){1,40})\)/g, ", $1 ");
  const leis = mencoes(texto), lista = citacoes(texto), fontes = origens(texto, lista, leis), comSobra = sobras(texto, lista), ano = Number(Object.values(base.fontes)[0]?.capturada.slice(0, 4) ?? 0);
  const conferir = (citado: string) => {
    const { id, rotulo, resultado, nota } = consultar(base, citado), virou = id === citado ? [] : ["Era o parágrafo único. Hoje é o § 1º."];
    // Súmula Vinculante 33: o "art. 40, § 4º, inciso III" existiu até uma emenda reescrever o parágrafo. Não é invenção.
    const mudou = resultado === "nao_existe" && (base.dispositivos.get(acima(id).at(-1) ?? "")?.notas ?? []).some((n) => /^(?:Inciso|Parágrafo) .*com redação dada/.test(n));
    return { id, rotulo, resultado, nota: mudou ? `${nota}. Uma emenda mudou esse trecho: a citação pode ser da redação antiga` : nota, texto: textoDe(base, id) || undefined, avisos: resultado === "vigente" ? [...virou, ...avisos(base, [id], ano).filter((a) => a.tipo !== "mudou" && a.tipo !== "lei").map((a) => a.texto)] : [] };
  };
  const artigos = lista.map((c, i): Achado => {
    const { inicio, fim, escrito } = c, { origem, como, lei } = fontes[i]!, seguinte = lista[i + 1]?.inicio ?? texto.length;
    const deFora = { id: "", inicio, fim, escrito, rotulo: escrito, estado: "outra_lei" as const };
    if (origem === "outra") return deFora;
    if (comSobra.has(i) || [fim, lei ?? fim].some((onde) => onde < seguinte && COLOU.test(texto.slice(onde, Math.min(seguinte, onde + 40))))) return { ...deFora, estado: "nao_li" };
    let r = conferir(`${origem}:${c.id}`), certeza = como === "ligado" || como === "frase";
    // "art. 60, IV, § 4º": o inciso é do parágrafo, mas veio antes dele.
    const paragrafo = lista[i + 1]?.id.match(/^(art[\d-]+)_par[^_]+$/);
    if (r.resultado !== "vigente" && paragrafo && c.id.startsWith(`${paragrafo[1]}_cpt_`) && base.dispositivos.has(`${origem}:${c.id.replace(`${paragrafo[1]}_cpt`, paragrafo[0])}`)) return { ...deFora, estado: "nao_li" };
    if (origem.startsWith("ec") && r.resultado === "nao_existe") {
      // Das emendas a base só traz as regras próprias. "Com a EC 103/2019, o art. 201, § 7º" fala da Constituição.
      if (como === "ligado") return deFora;
      r = conferir(`cf:${c.id}`); certeza = false;
      if (r.resultado !== "vigente") return deFora;
    }
    // Só a mesma frase não basta: "a Constituição protege o consumidor, que tem direito à inversão da prova (art. 6º, VIII)" é o CDC.
    if (como === "frase" && r.resultado !== "vigente") certeza = false;
    const { resultado, ...resto } = r, comum = { inicio, fim, escrito, ...resto };
    if (certeza) return { ...comum, estado: resultado, ...(como === "frase" && { suposto: true }) };
    return resultado === "vigente" && como !== "nada" ? { ...comum, estado: resultado, suposto: true } : { ...comum, estado: "sem_lei", naConstituicao: resultado, suposto: true };
  });
  const temas = [...texto.matchAll(TEMAS)].flatMap((m) => {
    const inicioDaLista = m.index + m[0].length - m[1]!.length, tribunal = tribunalDoTema(texto, m.index, m.index + m[0].length);
    if (!tribunal) return [];
    return [...m[1]!.matchAll(/\d[\d.]*/g)].map((n, i): Achado => {
      const inicio = i ? inicioDaLista + n.index : m.index, fim = inicioDaLista + n.index + n[0].length, escrito = texto.slice(inicio, fim);
      if (tribunal === "outro") return { id: "", inicio, fim, escrito, rotulo: escrito, estado: "outra_lei" };
      const { resultado, ...resto } = conferir(`stj:${Number(n[0].replaceAll(".", ""))}`);
      return { inicio, fim, escrito, ...resto, estado: resultado };
    });
  });
  return [...artigos, ...temas].sort((a, b) => a.inicio - b.inicio);
}
