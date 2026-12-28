/**
 * Endereço de um dispositivo. O id segue a URN LexML usada em Cendar-Lab/constituicao-1988-lean:
 * "cf:art7_cpt_inc13" é o art. 7º, XIII; "cf:art103-2_par4" é o art. 103-B, § 4º; "adct:" e "ec141:" são outros textos.
 */
const VALOR: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

export function deRomano(romano: string): number {
  let total = 0;
  for (let i = 0; i < romano.length; i++) {
    const atual = VALOR[romano[i]!] ?? NaN, proximo = VALOR[romano[i + 1] ?? ""] ?? 0;
    total += atual < proximo ? -atual : atual;
  }
  return total;
}

export function paraRomano(numero: number): string {
  const pares: [number, string][] = [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let resto = numero, saida = "";
  for (const [valor, letra] of pares) while (resto >= valor) { saida += letra; resto -= valor; }
  return saida;
}

const letra = (n: number) => String.fromCharCode(64 + n);
const ordinal = (n: number) => (n < 10 ? `${n}º` : String(n));
const comLetra = (base: string, sufixo?: string) => (sufixo ? `${base}-${letra(Number(sufixo))}` : base);

/** "cf:art60_par4_inc4" vira "art. 60, § 4º, IV". */
export function rotulo(id: string): string {
  const [texto = "", caminho = ""] = id.split(":");
  if (texto === "stj") return `Tema ${caminho} do STJ`;
  const partes = caminho.split("_").flatMap((parte) => {
    const m = parte.match(/^(art|par|inc|ali|ite)(\d+)(u)?(?:-(\d+))?$/);
    if (!m) return [];
    const n = Number(m[2]);
    if (m[1] === "art") return `art. ${comLetra(ordinal(n), m[4])}`;
    if (m[1] === "par") return m[3] ? "parágrafo único" : `§ ${comLetra(ordinal(n), m[4])}`;
    if (m[1] === "inc") return comLetra(paraRomano(n), m[4]);
    if (m[1] === "ali") return `“${letra(n).toLowerCase()}”`;
    return `item ${n}`;
  });
  const origem = texto === "adct" ? "ADCT, " : texto.startsWith("ec") ? `EC ${texto.slice(2)}, ` : "";
  return origem + partes.join(", ");
}

const FIM = "(?![A-Za-zÀ-ÿ])";
/** "103-B": a letra vem colada no hífen. Em "Art. 196 - A saúde", o "A" já é o texto do artigo. */
const LETRA = String.raw`(?:[-‐‑–]([A-Z])${FIM})?`;
/** "1.240" é um artigo só, do Código Civil. O "o" de "5o" vem colado: em "arts. 10 ou 11" ele é outra palavra. */
const numero = (extenso = "") => String.raw`(\d{1,2}\.\d{3}|\d{1,4}${extenso})(?!\d|%)(?:\s?\.?[º°]|\.?[oO]${FIM})?${LETRA}`;
const NUMERO = numero();
/** "artigo quinto", "parágrafo segundo". Só colados à palavra: em "e segundo o STF", "segundo" é outra coisa. */
const ORDINAIS = ["primeiro", "segundo", "terceiro", "quarto", "quinto", "sexto", "s[ée]timo", "oitavo", "nono", "d[ée]cimo"].map((o) => `[${o[0]!.toUpperCase()}${o[0]}]${o.slice(1)}`);
const COM_EXTENSO = numero(`|(?:${ORDINAIS.join("|")})${FIM}(?!\\s+(?:${ORDINAIS.join("|")})${FIM})`);
/** Sem a opção "i": inciso é romano maiúsculo e alínea é letra minúscula. Romano sem C solto: "do CC" é o Código Civil. */
const ROMANO = "(?:XC[IVX]*|[IVXL]+)";
/** Negrito do Markdown e um parêntese curto podem ficar no meio: "art. 5º, XI (casa) e XII". */
const PULA = String.raw`[\s*_]{0,9}(?:\([^()]{0,160}\)[\s*_]{0,9})?`;
/** O grupo é a ligação com o item anterior: vírgula, "e", "a", "ou". */
const LIGA = String.raw`${PULA}(,?[\s*_]{0,9}(?:(?:e\/ou|E\/OU|e|E|ou|OU|ao?|at[ée]|AT[ÉE])\s+)?)(?:d[oa]s?\s+|D[OA]S?\s+|seus?\s+|os?\s+)?`;
/** "e 10 dias", "a 2ª Turma" e "2 de março" não são artigo nem parágrafo. */
const NAO_CONTA = String.raw`(?!\s?ª|[.,/]\d|\s*(?:anos?|dias?|m[êe]s|horas?|minutos|vezes|reais|testemunhas?|parcelas?|por cento|de (?:jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)|ANOS?|DIAS?|M[ÊE]S|HORAS?|VEZES|DE (?:JAN|FEV|MAR|ABR|MAI|JUN|JUL|AGO|SET|OUT|NOV|DEZ)))`;

const ART = new RegExp(String.raw`(?<![#/\wÀ-ÿ])(?:[Aa]rt(?:igo)?|ART(?:IGO)?)([sS]?)\.?\s*${COM_EXTENSO}`, "g");
const CAPUT = new RegExp(String.raw`${LIGA}["“]?(?:caput|Caput|CAPUT)["”]?[*_]*`, "y");
const PAR = new RegExp(String.raw`${LIGA}(§{1,2}|[Pp]ar[áa]grafos?|PAR[ÁA]GRAFOS?|[Pp](?:ar)?\.(?=\s*[úu]nico))\s*(?:${COM_EXTENSO}|([Úúu]nico|[ÚU]NICO))`, "y");
const INC = new RegExp(String.raw`${LIGA}(?:(?:[Ii]nc(?:iso)?s?|INC(?:ISO)?S?)\.?\s*(${ROMANO}|[ivxl]+|\d{1,2}(?![\d.]))|(${ROMANO}|[ivxl]{2,}(?=\s*(?:[,;).]|$|d[ao]\s))))${LETRA}${FIM}`, "y");
const ALI = new RegExp(String.raw`${PULA}(,?\s*(?:(?:e|ou)\s+)?)([Aa]l[íi]neas?\s*|AL[ÍI]NEAS?\s*|al\.\s*|letras?\s*)?(?:["“”'‘’]([A-Za-z])["“”'‘’]|([a-z]))\)?${FIM}(?!\/|\.[A-Z])`, "y");
/** Soltos, "a", "e" e "o" quase sempre são artigo ou conjunção (", e do art. 93", ", e, ainda,"). Valem no fim, antes de ", da CF" e antes de outra alínea. */
const FECHA_ALINEA = /^\s*(?:[;:)(]|\.(?:\s|$)|$|,?\s*(?:(?:e|ou)\s+)?["“']?[b-df-np-z]["”']?(?![A-Za-zÀ-ÿ])|,\s*(?:d[aeo]s?\s+(?!arts?\b|mesm)|c\/c))/;
const FECHA_A = /^\s*(?:,|d[oa]s?\s+(?!art|inc|al|§|par))/;
const MAIS = new RegExp(String.raw`${LIGA}${NUMERO}${NAO_CONTA}`, "y");

const MAIS_PV = new RegExp(String.raw`${PULA}(;\s*(?:e\s+)?)${NUMERO}${NAO_CONTA}(?=\s*(?:[,;]|d[ao]s?\s|e\s|c\/c|\)))`, "y");

const emLista = (item: string) => String.raw`${item}(?:(?:\s*,\s*|\s*,?\s+(?:e|a|ou|E|A|OU)\s+)${item})*`;
/** Ordem invertida: "§ 3º do art. 144", "incisos XI e XII do art. 5º", "alínea a do inciso III do art. 102". */
const ANTES = new RegExp(String.raw`(?:(?:[Aa]l[íi]nea|[Ll]etra)s?\s+(${emLista(String.raw`["“'‘]?[a-z]["”'’]?`)})\s*,?\s+(?:(?:[dn][oa]s?|[DN][OA]S?)\s+)?)?`
  + String.raw`(?:(?:[Ii]nc(?:iso|\.)s?|INC(?:ISOS?|\.))\s+(${emLista(String.raw`${ROMANO}(?:-[A-Z])?`)})\s*,?\s+(?:[dn][oa]s?|aos?|[DN][OA]S?|AOS?)\s+)?`
  + String.raw`(?:(?:(?:§{1,2}|(?:[Pp]ar[áa]grafos?|PAR[ÁA]GRAFOS?))\s*(?:(${emLista(String.raw`\d{1,3}\s?[ºo°]?(?:-[A-Z])?`)})|([úu]nico))|caput)\s*,?\s+(?:[dn][oa]s?|aos?|[DN][OA]S?|AOS?)\s+)?(?:(?:mesmo|pr[óo]prio)\s+)?$`);

/** Ordem que desce antes do artigo: "§ 4º, inciso IV, do art. 60", "inciso III, alínea a, do art. 102". */
const DESCE = new RegExp(String.raw`(?:(?:(?:§{1,2}|(?:[Pp]ar[áa]grafos?|PAR[ÁA]GRAFOS?))\s*(?:(${emLista(String.raw`\d{1,3}\s?[ºo°]?(?:-[A-Z])?`)})|([úu]nico))|caput)\s*,\s*(?:(?:[Ii]nc(?:iso|\.)s?|INC(?:ISOS?|\.))\s*)?|(?:[Ii]nc(?:iso|\.)s?|INC(?:ISOS?|\.))\s*)`
  + String.raw`(${emLista(String.raw`${ROMANO}(?:-[A-Z])?`)})(?:\s*,\s*(?:(?:[Aa]l[íi]nea|[Ll]etra)s?\s+|(?=["“'‘]))(${emLista(String.raw`["“'‘]?[a-z]["”'’]?`)}))?\s*,?\s+(?:d[oa]|D[OA])\s+(?:(?:mesmo|pr[óo]prio)\s+)?$`);

const sufixo = (l?: string) => (l ? `-${l.toUpperCase().charCodeAt(0) - 64}` : "");
const inteiro = (n: string) => (/^\d/.test(n) ? Number(n.replace(".", "")) : ORDINAIS.findIndex((o) => new RegExp(`^${o}$`).test(n)) + 1);
const romano = (r = "") => { const n = r.toUpperCase(); return /^\d/.test(n) ? Number(n) : n && paraRomano(deRomano(n)) === n ? deRomano(n) : 0; };
const alinea = (l: string) => `_ali${l.toLowerCase().charCodeAt(0) - 96}`;

/** Ids do que vem antes do artigo, já no formato "_par3_inc6_ali3". */
function invertidos(m: (string | undefined)[] | null): string[] {
  const [, ali = "", inc = "", par = "", unico] = m ?? [];
  const pars = unico ? ["_par1u"] : [...par.matchAll(/(\d{1,3})\s?[ºo°]?(?:-([A-Z]))?/g)].map((p) => `_par${Number(p[1])}${sufixo(p[2])}`);
  const incs = [...inc.matchAll(/([IVXLC]+)(?:-([A-Z]))?/g)].filter((p) => romano(p[1])).map((p) => `_inc${romano(p[1])}${sufixo(p[2])}`);
  const alis = ali.split(/\s*,\s*(?:e\s+)?|\s+(?:e|ou|a)\s+/).map((l) => l.replace(/[^a-z]/g, "")).filter(Boolean).map(alinea);
  if (!pars.length && !incs.length && !alis.length) return [];
  const cada = (de: string[], por: string[]) => (por.length ? de.flatMap((d) => por.map((x) => d + x)) : de);
  return cada(cada(pars.length ? pars : ["_cpt"], incs), alis);
}

export type Citacao = { id: string; inicio: number; fim: number; escrito: string };

/** Acha as citações de artigo num texto corrido, uma por dispositivo. Não decide de que lei elas são: quem chama olha o contexto. */
export function citacoes(texto: string): Citacao[] {
  const saida: Citacao[] = [];
  const ler = (regra: RegExp, onde: number) => { regra.lastIndex = onde; return regra.exec(texto); };
  for (const m of texto.matchAll(ART)) {
    const anterior = saida.at(-1)?.fim ?? 0;
    if (m.index < anterior) continue;
    const varios = m[1] !== "", daqui = Math.max(anterior, m.index - 120), antes = texto.slice(daqui, m.index).match(ANTES);
    let artigo = `art${inteiro(m[2]!)}${sufixo(m[3])}`, fim = m.index + m[0].length;
    const desce = texto.slice(daqui, m.index).match(DESCE), usa = desce && desce.index! < (antes?.index ?? Infinity) ? desce : antes, [, par, unico, incs, alis] = desce ?? [];
    const deTras = usa === desce && desce ? invertidos(["", alis, incs, par, unico]) : invertidos(antes);
    if (deTras.length) { const inicio = daqui + usa!.index!; for (const id of deTras) saida.push({ id: artigo + id, inicio, fim, escrito: texto.slice(inicio, fim) }); continue; }

    let dono = `${artigo}_cpt`, inciso = "", ultimo: "art" | "caput" | "par" | "inc" | "ali" = "art", paragrafos = false;
    saida.push({ id: dono, inicio: m.index, fim, escrito: m[0] });
    /** O que detalha o anterior ("art. 5º" e ", XI") toma o lugar dele; o que é novo na lista ("e XII") entra depois. */
    const entrar = (id: string, lido: RegExpExecArray, detalha: boolean) => {
      fim = lido.index + lido[0].length;
      const liga = lido[1]!, inicio = detalha ? saida.pop()!.inicio : lido.index + lido[0].indexOf(liga) + liga.length + (liga ? 0 : lido[0].search(/\S/));
      saida.push({ id, inicio, fim, escrito: texto.slice(inicio, fim) });
    };
    for (;;) {
      let lido = ultimo === "art" ? ler(CAPUT, fim) : null;
      if (lido) { entrar(dono, lido, true); ultimo = "caput"; continue; }
      // Em "art. 5º, § 2º, e inciso XI do art. 7º", o inciso é do artigo seguinte.
      const doSeguinte = (l: RegExpExecArray) => separado(l) && /^\s*,?\s+d[oa]s?\s+(?:arts?\b|artigos?\b|§|par[áa]grafo|inciso)/i.test(texto.slice(l.index + l[0].length, l.index + l[0].length + 24));
      const outro = (l: RegExpExecArray) => /[a-zéEOU]/.test(l[1]!), separado = (l: RegExpExecArray) => l[1]!.trim() !== "";
      lido = ler(PAR, fim);
      if (lido && doSeguinte(lido)) break;
      if (lido && (separado(lido) || ultimo === "art" || ultimo === "caput")) {
        dono = artigo + (lido[5] ? "_par1u" : `_par${inteiro(lido[3]!)}${sufixo(lido[4])}`); inciso = ""; paragrafos = /§§|s$/i.test(lido[2]!);
        entrar(dono, lido, ultimo === "art" || (ultimo === "caput" && !outro(lido))); ultimo = "par"; continue;
      }
      lido = ler(INC, fim);
      const nInc = lido ? romano(lido[2] ?? lido[3]) : 0;
      if (lido && nInc && doSeguinte(lido)) break;
      if (lido && nInc && (separado(lido) || ultimo !== "inc")) {
        inciso = `_inc${nInc}${sufixo(lido[4])}`;
        entrar(dono + inciso, lido, ultimo === "art" || ultimo === "par" || (ultimo === "caput" && !outro(lido))); ultimo = "inc"; continue;
      }
      lido = ultimo === "art" || ultimo === "caput" ? null : ler(ALI, fim);
      if (lido && (separado(lido) || lido[2])) {
        const solta = lido[4], depois = texto.slice(lido.index + lido[0].length, lido.index + lido[0].length + 24);
        if (!solta || lido[2] || !/[aeo]/.test(solta) || FECHA_ALINEA.test(depois) || (solta === "a" && FECHA_A.test(depois))) {
          entrar(dono + inciso + alinea(lido[3] ?? solta!), lido, ultimo !== "ali"); ultimo = "ali"; continue;
        }
      }
      lido = ler(MAIS, fim) ?? (varios ? ler(MAIS_PV, fim) : null);
      if (!lido || !separado(lido)) break;
      const n = `${inteiro(lido[2]!)}${sufixo(lido[3])}`;
      // "§§ 2º, 3º e 11" são parágrafos; em "§§ 2º e 3º, e 194", depois do "e" o próximo número já é artigo.
      if (ultimo === "par" && (paragrafos || (!varios && !lido[1]!.includes(",")))) {
        dono = `${artigo}_par${n}`; entrar(dono, lido, false); paragrafos = !/e|ou/i.test(lido[1]!); continue;
      }
      // "art. 319 e 320 do CPC", no singular: só quando o que vem depois confirma que é artigo.
      if (!varios && !(/\be\s/i.test(lido[1]!) && /^\s*(?:,|e\s+\d|d[aeo]s?\s|c\/c|\))/i.test(texto.slice(lido.index + lido[0].length, lido.index + lido[0].length + 12)))) break;
      artigo = `art${n}`; dono = `${artigo}_cpt`; inciso = ""; paragrafos = false; entrar(dono, lido, false); ultimo = "art";
    }
  }
  return saida;
}
