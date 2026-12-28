import { paraRomano, rotulo } from "./citacao";

/** Um dispositivo de lei com o texto oficial e, à parte, as notas ("Vide ADI…", "redação dada pela…"). */
export type Dispositivo = { id: string; texto: string; notas: string[]; vigente: boolean };
export type Tema = { numero: number; situacao: string; questao: string; tese: string; orgao: string };
export type Fonte = { nome: string; url: string; capturada: string; licenca: string; sha256?: string; publicada?: string };

/** Formato gravado em public/agente/*.json: listas curtas, para o arquivo pesar menos. */
export type ArquivoConstituicao = { fontes: Record<string, Fonte>; dispositivos: [id: string, texto: string, vigente: 0 | 1, notas?: string[]][] };
export type ArquivoTemas = { fonte: Fonte; temas: [numero: number, situacao: string, questao: string, tese: string, orgao: string][] };

export type Base = {
  fontes: Record<string, Fonte>;
  dispositivos: Map<string, Dispositivo>;
  temas: Map<number, Tema>;
};

export function abrirBase(constituicao: ArquivoConstituicao, temas?: ArquivoTemas): Base {
  return {
    fontes: { ...constituicao.fontes, ...(temas ? { stj: temas.fonte } : {}) },
    dispositivos: new Map(constituicao.dispositivos.map(([id, texto, vigente, notas]) => [id, { id, texto, vigente: vigente === 1, notas: notas ?? [] }])),
    temas: new Map((temas?.temas ?? []).map(([numero, situacao, questao, tese, orgao]) => [numero, { numero, situacao, questao, tese, orgao }])),
  };
}

/** "cf:art144_par1_inc1" pertence a "cf:art144_cpt" e "cf:art144_par1". */
export function acima(id: string): string[] {
  const [texto, caminho = ""] = id.split(":");
  const partes = caminho.split("_");
  const pais = [`${partes[0]}_cpt`];
  for (let i = 2; i < partes.length; i++) pais.push(partes.slice(0, i).join("_"));
  return [...new Set(pais)].map((p) => `${texto}:${p}`).filter((p) => p !== id);
}

/** O artigo inteiro de um dispositivo: "cf:art144_par1" dá "cf:art144". */
export const artigoDe = (id: string) => id.split("_")[0]!;

const NOMES: Record<string, [um: string, varios: string]> = { art: ["art.", "artigos"], par: ["§", "parágrafos"], inc: ["inciso", "incisos"], ali: ["alínea", "alíneas"] };

/** Para o que não existe, diz até onde a lei vai: "o art. 5º vai até o inciso LXXXI". */
function ateOnde(base: Base, id: string): string | undefined {
  const [texto, caminho = ""] = id.split(":"), partes = caminho.split("_").filter((p) => p !== "cpt");
  // Conta do nível que falta: em "art. 927, § 1º" o que não existe é o art. 927, não só o parágrafo.
  const existe = ([artigo, ...resto]: string[]) => base.dispositivos.has(`${texto}:${[artigo, ...(resto[0]?.startsWith("par") ? [] : ["cpt"]), ...resto].join("_")}`);
  while (partes.length > 1 && !existe(partes.slice(0, -1))) partes.pop();
  const ultima = partes.at(-1) ?? "";
  const tipo = ultima.slice(0, 3), nome = NOMES[tipo];
  if (!nome) return undefined;
  const pai = partes.slice(0, -1).join("_"), raiz = tipo === "inc" && partes.length === 2 ? `${partes[0]}_cpt` : pai;
  const inicio = `${texto}:${raiz}${raiz ? "_" : ""}${tipo}`;
  let maior = 0;
  if (tipo === "par" && base.dispositivos.has(`${inicio}1u`)) return `o ${rotulo(`${texto}:${pai}`)} só tem parágrafo único`;
  for (const k of base.dispositivos.keys()) if (k.startsWith(inicio)) maior = Math.max(maior, Number(k.slice(inicio.length).match(/^\d+/)?.[0] ?? 0));
  const nomePai = rotulo(`${texto}:${pai}`), dono = tipo === "art" ? (texto === "adct" ? "o ADCT" : "a Constituição") : `o ${nomePai}${nomePai.includes(",") ? "," : ""}`;
  if (!maior) return `${dono} não tem ${nome[1]}`;
  const fim = tipo === "inc" ? paraRomano(maior) : tipo === "ali" ? `“${String.fromCharCode(96 + maior)}”` : maior < 10 ? `${maior}º` : String(maior);
  return `${dono} vai até ${tipo === "ali" ? "a" : "o"} ${nome[0]} ${fim}`;
}

export type Consulta = { id: string; rotulo: string; resultado: "vigente" | "revogado" | "nao_existe"; nota?: string };

/** "art. 7º, parágrafo único" hoje é "art. 7º, § 1º": o artigo ganhou outros parágrafos. Quem diz é a nota da Câmara. */
function renumerado(base: Base, id: string): string {
  const [dono, resto] = id.split("_par1u"), novo = `${dono}_par1`;
  if (resto === undefined || base.dispositivos.has(`${dono}_par1u`)) return id;
  const virou = [...base.dispositivos.values()].some((d) => (d.id === novo || d.id.startsWith(`${novo}_`)) && d.notas.some((n) => /^Parágrafo único .*transformado em § ?1º/.test(n)));
  return virou ? novo + resto : id;
}

/** Existe? Está em vigor? A resposta sai da base, nunca da IA. O id volta trocado quando o parágrafo mudou de número. */
export function consultar(base: Base, citado: string): Consulta {
  const id = renumerado(base, citado);
  const nome = rotulo(id);
  if (id.startsWith("stj:")) {
    const tema = base.temas.get(Number(id.slice(4)));
    if (!tema) return { id, rotulo: nome, resultado: "nao_existe", nota: `os temas vão até o ${Math.max(0, ...base.temas.keys())}` };
    return { id, rotulo: nome, resultado: /^cancelad/i.test(tema.situacao) ? "revogado" : "vigente", nota: tema.situacao };
  }
  const achado = base.dispositivos.get(id);
  if (!achado) return { id, rotulo: nome, resultado: "nao_existe", nota: ateOnde(base, id) };
  return { id, rotulo: nome, resultado: achado.vigente ? "vigente" : "revogado", nota: achado.notas[0] };
}

/** Texto oficial de um id, da Constituição, de emenda ou de tema do STJ. É contra ele que o trecho citado é conferido. */
export function textoDe(base: Base, id: string): string {
  if (!id.startsWith("stj:")) return base.dispositivos.get(id)?.texto ?? "";
  const t = base.temas.get(Number(id.slice(4)));
  return t ? [`Situação: ${t.situacao}.`, `Questão: ${t.questao}`, t.tese && `Tese: ${t.tese}`].filter(Boolean).join("\n") : "";
}

/** Prazo que a emenda dá em meses ou anos e nós contamos no calendário. Fica marcado como conta nossa. */
export const CONTAGEM = "Contagem da Cendar Lab: ";
/** "Nos termos da lei", "lei complementar disporá": o artigo sozinho não basta, e a lei pode nem existir ainda. */
const PEDE_LEI = /\b(?:nos termos|na forma|nos limites|nos casos) (?:d[ae]|que a) lei\b|\bna lei\b|\bconforme [a-z]+ a lei\b|\b(?:definid|estabelecid|fixad|previst|regulad)[oa]s? (?:em|por) lei\b|\blei(?: complementar| federal| ordinária| específica)? [a-z]+rá(?![a-zà-ÿ])/i;
const EMENDA = /Emenda Constitucional n[ºo°]\s*(\d+),\s*de\s*(\d{4})/;

/** As notas da Câmara mandam olhar outro artigo ("Vide art. 6º da Emenda Constitucional nº 141"): esses ids entram junto. */
export function remissoes(base: Base, id: string): string[] {
  return (base.dispositivos.get(id)?.notas ?? []).flatMap((nota) => {
    const m = nota.match(/^Vide (?:inciso [IVXLC]+ do )?art\. (\d+)[ºo°]? da Emenda Constitucional n[ºo°] (\d+)/);
    if (!m) return [];
    const artigo = `ec${m[2]}:art${m[1]}`;
    return [...base.dispositivos.keys()].filter((k) => k.startsWith(`${artigo}_`));
  });
}

export type Aviso = { id: string; tipo: "sem_tese" | "prazo" | "lei" | "mudou" | "stf"; texto: string };

/** Avisos que o código põe na resposta, mesmo que a IA não fale deles. */
export function avisos(base: Base, ids: Iterable<string>, ano: number): Aviso[] {
  const saida: Aviso[] = [];
  for (const id of new Set(ids)) {
    const notas = base.dispositivos.get(id)?.notas ?? [], conta = notas.find((n) => n.startsWith(CONTAGEM));
    const por = (tipo: Aviso["tipo"], texto: string) => saida.push({ id, tipo, texto: `${rotulo(id)}: ${texto}` });
    // A base só tem os temas repetitivos: sem tese não quer dizer que o STJ nunca julgou o assunto.
    const tema = id.startsWith("stj:") ? base.temas.get(Number(id.slice(4))) : undefined;
    if (tema && !tema.tese && !/^cancelad/i.test(tema.situacao)) por("sem_tese", "ainda sem tese. O STJ pode já ter julgado casos sobre isso fora dos temas repetitivos.");
    if (conta) por("prazo", `${conta.slice(CONTAGEM.length).replace(/\)$/, "; contagem nossa)").replace(/([^)])$/, "$1 (contagem nossa)")}.`);
    if (!tema && PEDE_LEI.test(textoDe(base, id))) por("lei", "cita uma lei à parte. Confira se ela já existe.");
    if (notas.some((n) => /declarad[oa]s? inconstituciona/.test(n))) por("stf", "o STF declarou inconstitucional, no todo ou em parte.");
    for (const nota of notas) {
      const emenda = nota.match(EMENDA), acao = nota.match(/^Vide (?:modulação de efeitos na[s]? )?((?:ADI|ADPF|ADO|RE|ADC)s?\b.*)$/);
      if (acao) por("stf", `o STF tem ação ou decisão sobre este ponto (${acao[1]}).`);
      else if (/^Vide /.test(nota)) { if (!conta) por("prazo", `tem regra própria de prazo (${nota.slice(5).replace("Emenda Constitucional nº ", "EC ").replace(", de ", "/")}).`); }
      else if (emenda && Number(emenda[2]) >= ano) por("mudou", `mudou em ${emenda[2]}, pela EC ${emenda[1]}.`);
    }
  }
  const ordem = { sem_tese: 0, prazo: 1, lei: 2, mudou: 3, stf: 4 };
  return saida.sort((a, b) => ordem[a.tipo] - ordem[b.tipo]);
}
