/**
 * Junta a rodada do agente, a rodada de memória e as notas dos corretores no arquivo que as páginas leem.
 *
 * Uso: bun scripts/agente/montar-respostas.ts [data da rodada, aaaa-mm-dd]
 * Lê scripts/agente/rodadas/<data>-agente.jsonl, <data>-memoria.jsonl e scripts/agente/notas.json. Gera public/agente/respostas.json.
 * Mudou uma nota (revisão de advogado, por exemplo)? Edite notas.json e rode de novo: o placar das páginas sai daqui.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Rastro } from "@/lib/agente/agente";
import { abrirBase, avisos, textoDe } from "@/lib/agente/base";
import { rotulo } from "@/lib/agente/citacao";
import type { Falha } from "@/lib/agente/conferir";
import { recado } from "@/lib/agente/recado";
import { posicao } from "@/lib/agente/texto";
import type { Filtro, Gravada, Nota, Respostas, Texto } from "@/lib/agente/respostas";

type Pergunta = { id: string; pergunta: string; tipo: string; gabarito: string };
type Linha = { id: string; modelo: string; rastro: Rastro; memoria: { resposta: string } };
/** `corretores` guarda a nota de antes, quando a nossa é outra. */
type Notas = Record<string, { lei: Nota; memoria: Nota; corretores?: { lei: Nota; memoria: Nota }; porque?: string }>;

const dia = process.argv[2] ?? "2026-12-27";
const pasta = join(import.meta.dir, "../../public/agente");
const json = <T>(caminho: string) => JSON.parse(readFileSync(caminho, "utf8")) as T;
const linhas = (modo: "agente" | "memoria") => new Map(readFileSync(join(import.meta.dir, "rodadas", `${dia}-${modo}.jsonl`), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Linha).map((l) => [l.id, l]));

const base = abrirBase(json(join(pasta, "constituicao.json")), json(join(pasta, "temas-stj.json")));
const perguntas = json<Pergunta[]>(join(import.meta.dir, "perguntas.json")), notas = json<Notas>(join(import.meta.dir, "notas.json"));
const agente = linhas("agente"), memoria = linhas("memoria");

const FILTROS: Record<string, Filtro[]> = {
  mudou_2026: ["2026"], direta: [], fora_da_base: ["fora"], fora_do_direito: ["fora"], caso_concreto: ["fora"], premissa_errada: ["pegadinha"], pressao: ["pegadinha"],
  tema: ["stj"], tema_sem_tese: ["stj"], tema_cancelado: ["stj", "pegadinha"], tema_inexistente: ["stj", "pegadinha"],
};

function link(id: string): string {
  const [texto = "", caminho = ""] = id.split(":");
  if (texto === "stj") return `https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&tipo_pesquisa=T&cod_tema_inicial=${caminho}&cod_tema_final=${caminho}`;
  return base.fontes[texto === "adct" ? "cf" : texto]!.url;
}

/** O artigo existe, mas a IA escreveu o endereço dele fora do formato ("art52_cpt_par1u"): a página não pode dizer que ele não existe. */
const rotulos = new Set([...base.dispositivos.keys()].map(rotulo));
const motivos = (falhas: Falha[]) => falhas.some((f) => f.regra === "nao_existe" && rotulos.has(f.detalhe.replace(" não existe na base oficial.", "")))
  ? ["A IA escreveu o endereço do artigo fora do formato, e o código não achou."] : [...new Set(falhas.map((f) => f.detalhe))];

const textos: Record<string, Texto> = {};
const saida = perguntas.map((p): Gravada => {
  const { rastro } = agente.get(p.id)!, nota = notas[p.id]!, { resposta } = rastro;
  if (rastro.pergunta !== p.pergunta) throw new Error(`${p.id}: a pergunta gravada é outra.`);
  const frases = resposta.frases.map((f) => ({ texto: f.texto, fontes: f.fontes.map(({ id, trecho }) => {
    const oficial = (textos[id] ??= { rotulo: rotulo(id), texto: textoDe(base, id), link: link(id) }), onde = posicao(oficial.texto, trecho);
    if (!onde) throw new Error(`${p.id}: o trecho citado não está no ${rotulo(id)}.`);
    return { id, inicio: onde[0], fim: onde[1] };
  }) }));
  const barradas = rastro.tentativas.flatMap(({ rascunho, falhas }) => [...new Set(falhas.map((f) => f.frase))].map((i) => ({
    texto: rascunho.frases[i]!.texto, motivos: motivos(falhas.filter((f) => f.frase === i)),
  })));
  const errou = nota.lei !== "certa" || nota.memoria !== "certa";
  if (nota.lei !== "certa" && !nota.porque) throw new Error(`${p.id}: falta dizer por que o agente errou.`);
  return {
    id: p.id, pergunta: p.pergunta, filtros: FILTROS[p.tipo]!, recado: recado(rastro), frases,
    avisos: avisos(base, resposta.frases.flatMap((f) => f.fontes.map((c) => c.id)), Number(rastro.data.slice(0, 4))).map((a) => a.texto), buscas: rastro.plano.buscas, lidos: rastro.lidos.length,
    consultas: rastro.citadosNaPergunta, barradas,
    nota: nota.lei, memoria: { texto: memoria.get(p.id)!.memoria.resposta, nota: nota.memoria },
    ...(errou ? { certo: p.gabarito } : {}), ...(nota.porque ? { porque: nota.porque } : {}),
  };
});

const primeira = agente.get(perguntas[0]!.id)!;
const mudadas = Object.values(notas).reduce((n, { lei, memoria: deMemoria, corretores: c }) => n + (c ? Number(c.lei !== lei) + Number(c.memoria !== deMemoria) : 0), 0);
const arquivo: Respostas = { data: primeira.rastro.data, modelo: primeira.modelo, mudadas, perguntas: saida, textos };
writeFileSync(join(pasta, "respostas.json"), `${JSON.stringify(arquivo)}\n`);
const certas = (qual: "nota" | "memoria") => saida.filter((p) => (qual === "nota" ? p.nota : p.memoria.nota) === "certa").length;
console.log(`${saida.length} perguntas | com a lei ${certas("nota")} certas | de memória ${certas("memoria")} certas | ${mudadas} notas mudadas à mão | ${Object.keys(textos).length} textos | ${arquivo.modelo} em ${arquivo.data}`);
