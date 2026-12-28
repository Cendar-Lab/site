import type { Consulta } from "./base";

/** Respostas gravadas que as páginas mostram. Quem gera o arquivo é scripts/agente/montar-respostas.ts; aqui ninguém escreve à mão. */
export type Nota = "certa" | "incompleta" | "errada" | "nao_respondeu";
export type Filtro = "2026" | "stj" | "pegadinha" | "fora";
/** O trecho citado é uma posição dentro do texto oficial, que vai uma vez só no arquivo. */
export type FraseGravada = { texto: string; fontes: { id: string; inicio: number; fim: number }[] };

export type Gravada = {
  id: string;
  pergunta: string;
  filtros: Filtro[];
  /** Texto do código, antes das frases da IA ou no lugar delas. */
  recado: string;
  frases: FraseGravada[];
  avisos: string[];
  buscas: string[];
  lidos: number;
  consultas: Consulta[];
  barradas: { texto: string; motivos: string[] }[];
  nota: Nota;
  memoria: { texto: string; nota: Nota };
  /** Só quando uma das duas errou: o que era certo dizer. */
  certo?: string;
  /** Só quando o agente errou: o que aconteceu. */
  porque?: string;
};

export type Texto = { rotulo: string; texto: string; link: string };
/** `mudadas`: quantas notas trocamos à mão depois dos corretores. A página diz que todas foram contra o agente; se uma for a favor, mude a frase. */
export type Respostas = { data: string; modelo: string; mudadas: number; perguntas: Gravada[]; textos: Record<string, Texto> };

export const placar = ({ perguntas }: Pick<Respostas, "perguntas">) => ({
  total: perguntas.length,
  comLei: perguntas.filter((p) => p.nota === "certa").length,
  memoria: perguntas.filter((p) => p.memoria.nota === "certa").length,
});
