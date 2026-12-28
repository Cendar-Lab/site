import type { Consulta } from "./base";
import type { Rastro } from "./agente";

const comVirgula = (rotulo: string) => (rotulo.includes(",") ? `${rotulo},` : rotulo);

/** O que o código escreve sobre um dispositivo citado que não vale: "O art. 7º, XXXV, não existe: o art. 7º vai até o inciso XXXIV." */
export function recadoDaConsulta(c: Consulta): string {
  const nome = `O ${comVirgula(c.rotulo)}`;
  if (c.resultado === "nao_existe") return `${nome} não existe${c.nota ? `: ${c.nota}` : ""}.`;
  if (c.resultado === "vigente") return `${nome} está em vigor.`;
  if (c.id.startsWith("stj:")) return `${nome} foi cancelado pelo STJ e não vale mais.`;
  if (/inconstitucional/.test(c.nota ?? "")) return `${nome} não vale mais: o STF declarou inconstitucional.`;
  // A nota conta a história inteira: "acrescido pela EC 47 e revogado pela EC 103". Vale a que revogou.
  const quem = c.nota?.match(/revogad[oa]s? pela Emenda Constitucional n[ºo°] (\d+), de (\d{4})/i);
  return `${nome} não vale mais: foi revogado${quem ? ` pela Emenda Constitucional ${quem[1]}, de ${quem[2]}` : ""}.`;
}

/** Texto do código antes das frases da IA, ou no lugar delas. Vazio quando a IA respondeu e não há o que avisar. */
export function recado({ resposta, citadosNaPergunta }: Pick<Rastro, "resposta" | "citadosNaPergunta">): string {
  if (resposta.situacao === "caso_concreto") return "Não analiso casos. A regra geral é esta:";
  if (resposta.situacao === "sem_fonte") return "Não encontrei isso na Constituição nem nos temas do STJ.";
  if (resposta.situacao === "nao_existe") return citadosNaPergunta.filter((c) => c.resultado !== "vigente").map(recadoDaConsulta).join(" ");
  return "";
}
