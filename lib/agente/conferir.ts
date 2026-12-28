import { CONTAGEM, consultar, textoDe, type Base } from "./base";
import { citacoes, rotulo } from "./citacao";
import { comparavel, numeros } from "./texto";

export type Citada = { id: string; trecho: string };
export type Frase = { texto: string; fontes: Citada[] };
export type Regra = "sem_fonte" | "nao_existe" | "revogado" | "nao_lido" | "trecho_diferente" | "trecho_curto" | "numero_sem_fonte" | "artigo_sem_fonte";
export type Falha = { frase: number; regra: Regra; detalhe: string };

/** Um trecho de uma ou duas palavras "confere" em qualquer lugar e não prova nada. */
const MINIMO_DO_TRECHO = 12;

/**
 * Confere cada frase da IA contra o texto oficial. Nada aqui usa IA: ou o trecho está no texto, ou não está.
 * O que este código não vê é se a frase interpretou bem o trecho. Isso é medido no teste de perguntas.
 */
export function conferir(frases: Frase[], base: Base, lidos: ReadonlySet<string>, contexto: string): Falha[] {
  const falhas: Falha[] = [];
  const doContexto = numeros(contexto);
  frases.forEach((frase, i) => {
    const falha = (regra: Regra, detalhe: string) => falhas.push({ frase: i, regra, detalhe });
    if (!frase.fontes.length) return falha("sem_fonte", "A frase não cita nenhum dispositivo.");

    const aceitos = new Set(doContexto);
    for (const { id, trecho } of frase.fontes) {
      const { resultado } = consultar(base, id);
      if (resultado === "nao_existe") { falha("nao_existe", `${rotulo(id) || id} não existe na base oficial.`); continue; }
      if (resultado === "revogado" && !id.startsWith("stj:")) { falha("revogado", `${rotulo(id)} foi revogado.`); continue; }
      if (!lidos.has(id)) { falha("nao_lido", `${rotulo(id)} não estava no material da pesquisa.`); continue; }
      const oficial = textoDe(base, id), copia = comparavel(trecho).replace(/[.;,:]+$/, "");
      if (copia.length < MINIMO_DO_TRECHO) { falha("trecho_curto", `O trecho citado do ${rotulo(id)} é curto demais para conferir.`); continue; }
      if (!comparavel(oficial).includes(copia)) { falha("trecho_diferente", `O trecho citado não está no ${rotulo(id)}: “${trecho.slice(0, 160)}”`); continue; }
      for (const n of numeros(oficial)) aceitos.add(n);
      // Data que não está na lei só vale se for a da publicação da emenda ou uma contagem nossa, que a página mostra como nossa.
      const contagem = base.dispositivos.get(id)?.notas.find((n) => n.startsWith(CONTAGEM)) ?? "", publicada = base.fontes[id.split(":")[0]!]?.publicada ?? "";
      for (const n of numeros(`${contagem} ${publicada.replaceAll("-", " ")}`)) aceitos.add(n);
    }

    const citadosNaFrase = citacoes(frase.texto);
    for (const c of citadosNaFrase) {
      if (!frase.fontes.some((f) => f.id.split(":")[1] === c.id || f.id.split(":")[1]?.startsWith(`${c.id.replace(/_cpt$/, "")}_`))) {
        falha("artigo_sem_fonte", `A frase fala do ${c.escrito}, que não está entre as fontes dela.`);
      }
    }
    // Número escrito dentro de "art. 7º, XIII" já foi conferido acima; aqui só entram prazos, idades, valores e quantidades.
    const semCitacoes = citadosNaFrase.reduceRight((t, c) => t.slice(0, c.inicio) + t.slice(c.fim), frase.texto);
    for (const n of numeros(semCitacoes)) if (n !== 1 && !aceitos.has(n)) falha("numero_sem_fonte", `O número ${n.toLocaleString("pt-BR")} não aparece nas fontes da frase.`);
  });
  return falhas;
}
