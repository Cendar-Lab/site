/** Funções de texto usadas pela busca e pela conferência. Rodam no servidor, no navegador e nos testes. */

const semAcento = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "");

/** Forma usada para conferir se um trecho é literal: ignora caixa, acento, tipo de aspas e de traço, e espaço repetido. */
export function comparavel(texto: string): string {
  return semAcento(texto)
    .toLowerCase()
    .replace(/[“”„«»‘’'"]/g, "")
    .replace(/[‐‑‒–—]/g, "-")
    .replace(/[ºª°]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:)])/g, "$1")
    .trim();
}

/** Onde o trecho está dentro do texto oficial, em posições do original e com a mesma tolerância de `comparavel`. */
export function posicao(oficial: string, trecho: string): [inicio: number, fim: number] | undefined {
  const alvo = comparavel(trecho).replace(/[.;,:]+$/, ""), onde: number[] = [];
  let limpo = "";
  for (let i = 0; i < oficial.length; i++) {
    const c = /\s/.test(oficial[i]!) ? " " : comparavel(oficial[i]!);
    if (c === " " && limpo.endsWith(" ")) continue;
    if (/^[,.;:)]$/.test(c) && limpo.endsWith(" ")) { limpo = limpo.slice(0, -1); onde.pop(); }
    limpo += c;
    for (let k = 0; k < c.length; k++) onde.push(i);
  }
  const em = alvo ? limpo.indexOf(alvo) : -1;
  return em < 0 ? undefined : [onde[em]!, onde[em + alvo.length - 1]! + 1];
}

const VAZIAS = new Set(
  "a ao aos as com como da das de do dos e em entre essa esse esta este eu foi ha isso isto ja la lhe mais mas me meu minha muito na nao nas no nos num numa o os ou para pela pelas pelo pelos por pra qual quais quando que quem se sem ser seu sua seus suas sao so sob sobre tem ter um uma umas uns voce".split(" "),
);

/** Radical simples: junta plural, gênero e terminações comuns do português. */
function radical(palavra: string): string {
  let p = palavra;
  if (p.length > 4) {
    p = p
      .replace(/(c|s|t)oes$/, "$1ao").replace(/(oes|aes|aos)$/, "ao").replace(/ais$/, "al").replace(/eis$/, "el").replace(/ois$/, "ol")
      .replace(/ns$/, "m").replace(/(r|z)es$/, "$1").replace(/s$/, "");
  }
  return p.length > 3 ? p.replace(/[aoe]$/, "") : p;
}

export function palavras(texto: string): string[] {
  return (semAcento(texto).toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((p) => p.length > 1 && !VAZIAS.has(p)).map(radical);
}

const UNIDADES: Record<string, number> = {
  zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13,
  catorze: 14, quatorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50,
  cinqüenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, trezentas: 300,
  quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900,
};
const PARTES: Record<string, number> = { metade: 2, terco: 3, tercos: 3, quarto: 4, quartos: 4, quinto: 5, quintos: 5, decimo: 10, decimos: 10 };
const ESCALAS: Record<string, number> = { mil: 1e3, milhao: 1e6, milhoes: 1e6, bilhao: 1e9, bilhoes: 1e9 };

/** Todos os números de um texto, em algarismo ou por extenso: "2 (dois) dias", "três quintos", "trinta e cinco anos". */
export function numeros(texto: string): Set<number> {
  const achados = new Set<number>();
  const limpo = semAcento(texto).toLowerCase();
  for (const m of limpo.matchAll(/(\d{1,3}(?:\.\d{3})+(?!\d)|\d+(?:,\d+)?)(?:\s+(mil|milhao|milhoes|bilhao|bilhoes)\b)?/g)) {
    const n = Number(m[1]!.includes(",") ? m[1]!.replace(",", ".") : m[1]!.replaceAll(".", ""));
    achados.add(m[2] ? n * ESCALAS[m[2]]! : n);
  }
  let soma = 0, parcial = 0, aberto = false;
  const fechar = () => { if (aberto) achados.add(soma + parcial); soma = 0; parcial = 0; aberto = false; };
  for (const p of limpo.replace(/\d[\d.,]*\s+(?:mil|milhao|milhoes|bilhao|bilhoes)\b/g, ";").match(/[a-z]+|[^a-z\s]/g) ?? []) {
    if (p in PARTES) { fechar(); achados.add(PARTES[p]!); continue; }
    if (p in UNIDADES) {
      const n = UNIDADES[p]!;
      // "vinte dois" sem "e" não é número composto: fecha o anterior e começa outro.
      if (aberto && n >= (parcial % 100 || (parcial ? 100 : Infinity))) fechar();
      parcial += n; aberto = true; continue;
    }
    if (p in ESCALAS) { soma += (parcial || 1) * ESCALAS[p]!; parcial = 0; aberto = true; continue; }
    if (p === "e" && aberto) continue;
    fechar();
  }
  fechar();
  return achados;
}
