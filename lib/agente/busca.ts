import { acima, artigoDe, remissoes, textoDe, type Base } from "./base";
import { palavras } from "./texto";

type Indice = { documentos: { id: string; tamanho: number }[]; termos: Map<string, [doc: number, peso: number][]>; media: number };

const K = 1.2, B = 0.6;

function indexar(entradas: { id: string; campos: [texto: string, peso: number][] }[]): Indice {
  const termos: Indice["termos"] = new Map();
  const documentos = entradas.map(({ id, campos }, doc) => {
    const pesos = new Map<string, number>();
    let tamanho = 0;
    for (const [texto, peso] of campos) for (const p of palavras(texto)) { pesos.set(p, (pesos.get(p) ?? 0) + peso); tamanho += peso; }
    for (const [p, peso] of pesos) { const lista = termos.get(p); if (lista) lista.push([doc, peso]); else termos.set(p, [[doc, peso]]); }
    return { id, tamanho };
  });
  return { documentos, termos, media: documentos.reduce((s, d) => s + d.tamanho, 0) / Math.max(1, documentos.length) };
}

function pesquisar(indice: Indice, consulta: string, limite: number): string[] {
  const notas = new Map<number, number>(), total = indice.documentos.length;
  for (const p of new Set(palavras(consulta))) {
    const lista = indice.termos.get(p);
    if (!lista) continue;
    const raridade = Math.log(1 + (total - lista.length + 0.5) / (lista.length + 0.5));
    for (const [doc, peso] of lista) {
      const norma = K * (1 - B + (B * indice.documentos[doc]!.tamanho) / indice.media);
      notas.set(doc, (notas.get(doc) ?? 0) + (raridade * peso * (K + 1)) / (peso + norma));
    }
  }
  return [...notas].sort((a, b) => b[1] - a[1]).slice(0, limite).map(([doc]) => indice.documentos[doc]!.id);
}

export type Busca = { lei: (consulta: string, limite?: number) => string[]; temas: (consulta: string, limite?: number) => string[] };

/** Busca por palavras (BM25). O inciso é achado também pelas palavras do artigo a que pertence. */
export function criarBusca(base: Base): Busca {
  const lei = indexar([...base.dispositivos.values()].filter((d) => d.vigente).map((d) => ({
    id: d.id,
    campos: [[d.texto, 2], ...acima(d.id).map((pai): [string, number] => [textoDe(base, pai), 0.7])],
  })));
  const temas = indexar([...base.temas.values()].map((t) => ({ id: `stj:${t.numero}`, campos: [[t.questao, 1], [t.tese, 1.5]] })));
  return {
    lei: (consulta, limite = 8) => pesquisar(lei, consulta, limite),
    temas: (consulta, limite = 4) => pesquisar(temas, consulta, limite),
  };
}

/** Artigo curto entra inteiro; artigo longo entra só com o que foi achado, mais o que está acima e abaixo. */
const ARTIGO_CURTO = 2600;

/**
 * Junta o texto oficial que a IA vai ler. Entra por ordem de achado, artigo por artigo, até o limite de caracteres.
 * Devolve os ids na ordem em que aparecem na lei.
 */
export function montarMaterial(base: Base, achados: string[], limite = 15_000): string[] {
  const ordem = [...base.dispositivos.keys()], posicao = new Map(ordem.map((id, i) => [id, i]));
  const escolhidos = new Set<string>();
  let usado = 0;
  const pedir = (ids: string[]) => {
    const novos = ids.filter((id) => !escolhidos.has(id) && base.dispositivos.get(id)?.vigente);
    const peso = novos.reduce((s, id) => s + textoDe(base, id).length, 0);
    if (usado + peso > limite && escolhidos.size) return;
    for (const id of novos) escolhidos.add(id);
    usado += peso;
  };
  for (const id of achados.filter((a) => !a.startsWith("stj:"))) {
    const artigo = ordem.filter((o) => artigoDe(o) === artigoDe(id));
    const inteiro = artigo.reduce((s, o) => s + textoDe(base, o).length, 0) <= ARTIGO_CURTO;
    const abaixo = artigo.filter((o) => o.startsWith(`${id}_`));
    pedir(inteiro ? artigo : [...acima(id), id, ...(abaixo.length <= 12 ? abaixo : [])]);
    for (const ligado of [id, ...abaixo]) pedir(remissoes(base, ligado));
  }
  return [...escolhidos].sort((a, b) => posicao.get(a)! - posicao.get(b)!);
}
