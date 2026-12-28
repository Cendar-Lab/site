/**
 * Monta public/agente/constituicao.json e public/agente/temas-stj.json a partir dos arquivos oficiais.
 *
 * Uso: bun scripts/agente/montar-base.ts <pasta> <data da captura, aaaa-mm-dd>
 * A pasta precisa ter:
 *   dispositivos.tsv        saída de `cf88_extrair` (Cendar-Lab/constituicao-1988-lean) sobre a página da Câmara
 *   temas.csv               "Temas" do conjunto Precedentes Qualificados, dos dados abertos do STJ
 *   ec103.html … ec143.html páginas das emendas que têm regra própria de prazo ou transição
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CONTAGEM, type ArquivoConstituicao, type ArquivoTemas, type Fonte } from "@/lib/agente/base";
import { deRomano } from "@/lib/agente/citacao";

const [pasta, capturada] = process.argv.slice(2);
if (!pasta || !/^\d{4}-\d\d-\d\d$/.test(capturada ?? "")) throw new Error("Uso: bun scripts/agente/montar-base.ts <pasta> <aaaa-mm-dd>");
const saida = join(import.meta.dir, "../../public/agente");

/** Emendas com regra própria de prazo ou transição, e o dia em que saíram no Diário Oficial. */
const EMENDAS: Record<number, string> = { 103: "2019-11-13", 111: "2021-09-29", 141: "2026-10-16", 142: "2026-12-03", 143: "2026-12-13" };
/** Prazo em meses ou anos contado no calendário, a partir da publicação. A lei não traz a data; a conta é nossa. */
const CONTAGENS: Record<string, string> = {
  "cf:art7_cpt_inc13": "o limite é de 42 horas por semana desde 16/12/2026 e de 40 horas a partir de 16/12/2027 (EC 141, art. 6º)",
  "cf:art7_cpt_inc15": "os 2 dias de descanso valem desde 16/12/2026 (EC 141, art. 10)",
  "cf:art37_par17": "vale a partir de 2027 (EC 132, art. 23, I)",
  "cf:art37_par18": "vale a partir de 2027 (EC 132, art. 23, I)",
  "cf:art195_cpt_inc1_ali2": "deixa de valer em 2027 (EC 132, art. 22, I)",
  "cf:art195_cpt_inc4": "deixa de valer em 2027 (EC 132, art. 22, I)",
  "cf:art195_par12": "deixa de valer em 2027 (EC 132, art. 22, I)",
  "ec141:art3_cpt": "os 2 meses terminaram em 16/12/2026",
  "ec141:art6_cpt_inc1": "42 horas desde 16/12/2026",
  "ec141:art6_cpt_inc2": "40 horas a partir de 16/12/2027",
  "ec141:art10_cpt_inc1": "em vigor desde 16/12/2026",
  "ec143:art3_cpt": "os 30 dias terminam em 12/01/2027",
  "ec143:art3_par1": "os 60 dias terminam em 11/02/2027",
};
/** Decisão do STF que a Câmara ainda não anotou. Fonte: Agência Brasil, 16/12/2026 (o prazo de 1 ano caiu para 6 meses). */
const NO_STF: Record<string, string> = { "ec141:art9_cpt": "Vide ADI nº 8.041 e ADI nº 8.042", "ec141:art9_par2": "Vide ADI nº 8.041 e ADI nº 8.042" };
/** Já aprovados, mas a Câmara ainda traz só a nota. Texto da EC 132/2023, art. 3º, no Planalto. */
const SEM_TEXTO: Record<string, string> = {
  "cf:art37_par17": "§ 17. Lei complementar estabelecerá normas gerais aplicáveis às administrações tributárias da União, dos Estados, do Distrito Federal e dos Municípios, dispondo sobre deveres, direitos e garantias dos servidores das carreiras de que trata o inciso XXII do caput.",
  "cf:art37_par18": "§ 18. Para os fins do disposto no inciso XI do caput deste artigo, os servidores de carreira das administrações tributárias dos Estados, do Distrito Federal e dos Municípios sujeitam-se ao limite aplicável aos servidores da União.",
};
/** A 141 vem da publicação original na Câmara, que não mistura o texto antigo com o novo. As outras, do Planalto. */
const pagina = (n: number) => n === 141 ? "https://www2.camara.leg.br/legin/fed/emecon/2026/emendaconstitucional-141-16-outubro-2026-800062-publicacaooriginal-181622-pl.html"
  : `https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc${n}.htm`;
const OFICIAL = "Ato oficial, sem direito autoral (Lei 9.610/1998, art. 8º, IV)";
const sha256 = (dados: Buffer) => createHash("sha256").update(dados).digest("hex");

/** Notas que a Câmara acrescenta no fim do dispositivo. Não são texto da lei e saem do que se mostra e se confere. */
const NOTA = /\s*\(((?:Vide|Prazo prorrogado|Revogad|Parágrafo|Inciso|Alínea|Artigo|Item|[“"]Caput[”"]|Primitiv|Antig|Expressão|Transformad|Renumerad|Acrescid|Retificad)(?:[^()]|\([^()]*\))*)\)\s*$/;

export function separarNotas(texto: string): { texto: string; notas: string[] } {
  const notas: string[] = [];
  let resto = texto.trim();
  for (let m = resto.match(NOTA); m; m = resto.match(NOTA)) { notas.unshift(m[1]!.trim()); resto = resto.slice(0, m.index).trim(); }
  return { texto: resto, notas };
}

function lerConstituicao(tsv: string): ArquivoConstituicao["dispositivos"] {
  return tsv.split("\n").filter((l) => /^(permanente|adct)\t/.test(l)).map((linha) => {
    const [parte, , dispositivo, , , vigente, bruto = ""] = linha.split("\t");
    const { texto, notas } = separarNotas(bruto);
    // Dispositivo que só tem a nota ("§ 17. (Vide Emenda…)") não tem regra para citar.
    const vale = vigente === "1" && texto.replace(/^(?:Art\.|§|[IVXLC]+(?:-[A-Z])?|[a-z]\))[\s\dº.-]*/, "").length > 3;
    const id = `${parte === "adct" ? "adct" : "cf"}:${dispositivo}`;
    return notas.length ? [id, texto, vale ? 1 : 0, notas] : [id, texto, vale ? 1 : 0];
  });
}

function textoDaPagina(dados: Buffer): string {
  const utf8 = dados.toString("utf8"), html = utf8.includes(String.fromCharCode(0xfffd)) ? new TextDecoder("windows-1252").decode(dados) : utf8;
  const nomes: Record<string, string> = { nbsp: " ", ordm: "º", ordf: "ª", sect: "§", quot: '"', amp: "&", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", deg: "º", lt: "<", gt: ">" };
  const acentos: Record<string, string> = { acute: "́", grave: "̀", circ: "̂", tilde: "̃", uml: "̈", cedil: "̧" };
  return html
    .replace(/<(script|style|strike|del)[\s\S]*?<\/\1>/gi, " ")
    .replace(/\s+/g, " ")
    .replace(/<\/?(p|br|div|li|h\d|td|tr|blockquote)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&([a-zA-Z])(acute|grave|circ|tilde|uml|cedil);/g, (_, l: string, a: string) => (l + acentos[a]!).normalize("NFC"))
    .replace(/&([a-zA-Z]+);/g, (tudo, n: string) => nomes[n] ?? tudo)
    .replace(/[\u0096\u0097–—]/g, "-")
    .split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
}

/** Artigos que só existem na emenda (prazos, transição, vigência). Os que reescrevem a Constituição já estão na base dela. */
function lerEmenda(numero: number, dados: Buffer): ArquivoConstituicao["dispositivos"] {
  const texto = textoDaPagina(dados);
  const linhas = texto.split("\n");
  const itens: ArquivoConstituicao["dispositivos"] = [];
  let artigo = 0, altera = false, caminho: { par: string; inc: string } = { par: "_cpt", inc: "" }, id = "";
  for (const linha of linhas) {
    if (/^Brasília, /.test(linha)) break;
    const art = linha.match(/^Art\. ?(\d+)[ºo°]?\.? ?/);
    if (art && Number(art[1]) === artigo + 1) {
      artigo += 1; caminho = { par: "_cpt", inc: "" }; id = `ec${numero}:art${artigo}_cpt`;
      altera = /passa(?:m)? a vigorar|fica acrescid|ficam? revogad|Revogam-se/i.test(linha);
      if (!altera) itens.push([id, linha, 1]);
      continue;
    }
    if (!artigo || altera) continue;
    const par = linha.match(/^(?:§ ?(\d+)[ºo°]?(?:-([A-Z]))?|(Parágrafo único))\.? ?/);
    const inc = linha.match(/^([IVXLC]+)(?:-([A-Z]))? ?-/);
    const ali = linha.match(/^([a-z])\) /);
    const letra = (l?: string) => (l ? `-${l.charCodeAt(0) - 64}` : "");
    if (par) { caminho = { par: par[3] ? "_par1u" : `_par${Number(par[1])}${letra(par[2])}`, inc: "" }; id = `ec${numero}:art${artigo}${caminho.par}`; }
    else if (inc && deRomano(inc[1]!) > 0) { caminho.inc = `_inc${deRomano(inc[1]!)}${letra(inc[2])}`; id = `ec${numero}:art${artigo}${caminho.par}${caminho.inc}`; }
    else if (ali) id = `ec${numero}:art${artigo}${caminho.par}${caminho.inc}_ali${ali[1]!.charCodeAt(0) - 96}`;
    else { const ultimo = itens.at(-1); if (ultimo) ultimo[1] = `${ultimo[1]} ${linha}`; continue; }
    itens.push([id, linha, 1]);
  }
  return itens;
}

function lerCsv(texto: string): Record<string, string>[] {
  const linhas: string[][] = [];
  let campo = "", linha: string[] = [], aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i]!;
    if (aspas) { if (c !== '"') campo += c; else if (texto[i + 1] === '"') { campo += '"'; i++; } else aspas = false; }
    else if (c === '"') aspas = true;
    else if (c === ",") { linha.push(campo); campo = ""; }
    else if (c === "\n") { linha.push(campo); linhas.push(linha); linha = []; campo = ""; }
    else if (c !== "\r") campo += c;
  }
  if (campo || linha.length) linhas.push([...linha, campo]);
  const cabecalho = linhas.shift()!.map((c) => c.replace(String.fromCharCode(0xfeff), ""));
  return linhas.filter((l) => l.length === cabecalho.length).map((l) => Object.fromEntries(cabecalho.map((c, i) => [c, l[i]!.replace(/\s+/g, " ").trim()])));
}

/** Um número pode ter mais de uma linha (questões desdobradas). Junta o que difere; só é cancelado se todas forem. */
function lerTemas(csv: string): ArquivoTemas["temas"] {
  const porNumero = new Map<number, Record<string, string>[]>();
  for (const r of lerCsv(csv)) {
    // Sem tipo no arquivo do STJ: são os números que completam a sequência dos temas (1270, 1403…).
    if (r.tipoPrecedente !== "Tema" && r.tipoPrecedente !== "") continue;
    const n = Number(r.numeroPrecedente);
    if (Number.isInteger(n) && n > 0) porNumero.set(n, [...(porNumero.get(n) ?? []), r]);
  }
  const unicos = (linhas: Record<string, string>[], campo: string) => [...new Set(linhas.map((l) => l[campo]!).filter(Boolean))];
  return [...porNumero].sort((a, b) => a[0] - b[0]).map(([n, linhas]) => {
    const vivas = linhas.filter((l) => !/^cancelad/i.test(l.situacao!));
    const valem = vivas.length ? vivas : linhas;
    return [n, unicos(valem, "situacao").join(" / "), unicos(valem, "questaoSubmetidaAJulgamento").join(" "), unicos(valem, "teseFirmada").join(" "), unicos(valem, "orgaoJulgador").join(", ")];
  });
}

const ler = (nome: string) => readFileSync(join(pasta, nome));
const tsv = ler("dispositivos.tsv"), csv = ler("temas.csv");
const fontes: Record<string, Fonte> = {
  cf: { nome: "Constituição Federal, texto em vigor (Câmara dos Deputados)", url: "https://www2.camara.leg.br/legin/fed/consti/1988/constituicao-1988-5-outubro-1988-322142-normaatualizada-pl.html", capturada: capturada!, licenca: OFICIAL, sha256: tsv.toString("utf8").match(/sha256=([0-9a-f]{64})/)![1]! },
};
const dispositivos = lerConstituicao(tsv.toString("utf8"));
for (const [id, texto] of Object.entries(SEM_TEXTO)) {
  const d = dispositivos.find((x) => x[0] === id);
  if (!d || d[2]) throw new Error(`A Câmara já publicou ${id}: tire de SEM_TEXTO`);
  d[1] = texto; d[2] = 1;
}
for (const [n, publicada] of Object.entries(EMENDAS).map(([k, dia]) => [Number(k), dia] as const)) {
  const dados = ler(`ec${n}.html`), itens = lerEmenda(n, dados);
  // A página do Planalto às vezes deixa um "(Vide)" solto no fim: não é texto da lei.
  dispositivos.push(...itens.map(([id, texto, vigente]): ArquivoConstituicao["dispositivos"][number] => [id, separarNotas(texto).texto, vigente]));
  fontes[`ec${n}`] = { nome: `Emenda Constitucional ${n}, regras próprias`, url: pagina(n), publicada, capturada: capturada!, licenca: OFICIAL, sha256: sha256(dados) };
}
for (const [id, nota] of [...Object.entries(CONTAGENS).map(([k, conta]) => [k, CONTAGEM + conta] as const), ...Object.entries(NO_STF)]) {
  const d = dispositivos.find((x) => x[0] === id);
  if (!d) throw new Error(`Nota de um dispositivo que não está na base: ${id}`);
  d[3] = [nota, ...(d[3] ?? [])];
}
const constituicao: ArquivoConstituicao = { fontes, dispositivos };
const temas: ArquivoTemas = {
  fonte: { nome: "Precedentes Qualificados, temas (dados abertos do STJ)", url: "https://dadosabertos.web.stj.jus.br/dataset/precedentes-qualificados", capturada: capturada!, licenca: "CC BY, Superior Tribunal de Justiça", sha256: sha256(csv) },
  temas: lerTemas(csv.toString("utf8")),
};

const ids = dispositivos.map((d) => d[0]);
if (new Set(ids).size !== ids.length) throw new Error(`Ids repetidos: ${ids.filter((id, i) => ids.indexOf(id) !== i).slice(0, 10).join(", ")}`);
// Uma linha por dispositivo: o arquivo continua legível e o diff do Git mostra o que mudou na lei.
const emLinhas = (cabeca: object, nome: string, linhas: unknown[]) => `${JSON.stringify(cabeca).slice(0, -1)},"${nome}":[\n${linhas.map((l) => JSON.stringify(l)).join(",\n")}\n]}\n`;
mkdirSync(saida, { recursive: true });
writeFileSync(join(saida, "constituicao.json"), emLinhas({ fontes }, "dispositivos", dispositivos));
writeFileSync(join(saida, "temas-stj.json"), emLinhas({ fonte: temas.fonte }, "temas", temas.temas));
const conta = (parte: string) => dispositivos.filter((d) => d[0].startsWith(`${parte}:`)).length;
console.log(`dispositivos ${dispositivos.length} (em vigor ${dispositivos.filter((d) => d[2]).length}) | cf ${conta("cf")} | adct ${conta("adct")} | ${Object.keys(EMENDAS).map((n) => `ec${n} ${conta(`ec${n}`)}`).join(" | ")}`);
console.log(`temas ${constituicao && temas.temas.length} | com tese ${temas.temas.filter((t) => t[3]).length} | cancelados ${temas.temas.filter((t) => /^cancelad/i.test(t[1])).length}`);
