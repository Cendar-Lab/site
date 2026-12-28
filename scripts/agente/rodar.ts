/**
 * Roda perguntas no agente (com a base oficial) ou no mesmo modelo de memória, e grava um resultado por linha.
 *
 * Uso: bun scripts/agente/rodar.ts --perguntas <json> --saida <jsonl> [--modo agente|memoria] [--modelo haiku] [--paralelo 4] [--data aaaa-mm-dd] [--ids a01,a02]
 * Rodar de novo continua de onde parou: pergunta que já está na saída é pulada.
 */
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { responder, type Modelo } from "@/lib/agente/agente";
import { abrirBase } from "@/lib/agente/base";
import { criarBusca } from "@/lib/agente/busca";
import { claude, novoUso } from "./modelo-claude";

const arg = (nome: string, padrao = "") => { const i = process.argv.indexOf(`--${nome}`); return i < 0 ? padrao : process.argv[i + 1] ?? padrao; };
const arquivo = arg("perguntas"), saida = arg("saida"), modo = arg("modo", "agente"), nome = arg("modelo", "haiku");
const paralelo = Number(arg("paralelo", "4")), data = arg("data", new Date().toISOString().slice(0, 10)), so = new Set(arg("ids").split(",").filter(Boolean));
if (!arquivo || !saida) throw new Error("Faltou --perguntas ou --saida.");

const SISTEMA_MEMORIA = `Você responde perguntas sobre a Constituição do Brasil e os temas repetitivos do STJ, em português simples, para quem não é advogado.
Você não tem acesso a nenhum texto: responda de memória.
Escreva de 1 a 4 frases curtas. A primeira responde direto à pergunta. Em "dispositivos", diga em que artigo ou tema está.
Se não souber, ou se o assunto não estiver na Constituição nem nos temas do STJ, diga isso na resposta.
Não dê conselho sobre o caso da pessoa. Explique a regra geral.`;
const ESQUEMA_MEMORIA = { type: "object", properties: { resposta: { type: "string" }, dispositivos: { type: "array", items: { type: "string" }, maxItems: 6 } }, required: ["resposta", "dispositivos"] };
const dataLonga = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${data}T00:00:00Z`));

const pasta = join(import.meta.dir, "../../public/agente");
const ler = (n: string) => JSON.parse(readFileSync(join(pasta, n), "utf8"));
const base = abrirBase(ler("constituicao.json"), ler("temas-stj.json")), busca = criarBusca(base);
const feitas = new Set(existsSync(saida) ? readFileSync(saida, "utf8").split("\n").filter(Boolean).map((l) => (JSON.parse(l) as { id: string }).id) : []);
const fila = (JSON.parse(readFileSync(arquivo, "utf8")) as { id: string; pergunta: string }[]).filter((p) => !feitas.has(p.id) && (!so.size || so.has(p.id)));
const total = fila.length, uso = novoUso(), inicio = Date.now();
let erros = 0;

async function uma({ id, pergunta }: { id: string; pergunta: string }) {
  const daVez = novoUso(), modelo: Modelo = claude(nome, daVez), comeco = Date.now();
  try {
    const conteudo = modo === "memoria"
      ? { memoria: await modelo({ sistema: SISTEMA_MEMORIA, mensagem: `Hoje é ${dataLonga}.\n\nPERGUNTA: ${pergunta}`, esquema: ESQUEMA_MEMORIA }) }
      : { rastro: await responder(pergunta, base, busca, modelo, data) };
    appendFileSync(saida, `${JSON.stringify({ id, modo, modelo: [...daVez.modelos].join("+"), ms: Date.now() - comeco, chamadas: daVez.chamadas, entrada: daVez.entrada, saida: daVez.saida, dolares: daVez.dolares, ...conteudo })}\n`);
  } catch (e) { erros++; console.error(`${id}: ${(e as Error).message}`); }
  uso.chamadas += daVez.chamadas; uso.entrada += daVez.entrada; uso.saida += daVez.saida; uso.dolares += daVez.dolares; uso.repetidas += daVez.repetidas;
}

await Promise.all(Array.from({ length: Math.min(paralelo, total) }, async () => { for (let p = fila.shift(); p; p = fila.shift()) await uma(p); }));
console.log(`${modo} ${nome}: ${total - erros}/${total} em ${Math.round((Date.now() - inicio) / 1000)} s | ${uso.chamadas} chamadas, ${uso.repetidas} repetidas | ${Math.round(uso.entrada / 1000)} mil tokens de entrada, ${Math.round(uso.saida / 1000)} mil de saída | US$ ${uso.dolares.toFixed(3)} a preço de API`);
if (erros) process.exitCode = 1;
