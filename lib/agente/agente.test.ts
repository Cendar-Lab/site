import { expect, test } from "bun:test";
import constituicao from "@/public/agente/constituicao.json";
import temas from "@/public/agente/temas-stj.json";
import gravadas from "@/public/agente/respostas.json";
import { responder, type Rascunho } from "./agente";
import { abrirBase, avisos, consultar, type ArquivoConstituicao, type ArquivoTemas } from "./base";
import { criarBusca } from "./busca";
import { citacoes } from "./citacao";
import { citaJulgado, conferirTexto } from "./conferidor";
import { conferir, type Regra } from "./conferir";
import { recadoDaConsulta } from "./recado";
import { placar, type Respostas } from "./respostas";
import { posicao } from "./texto";

const base = abrirBase(constituicao as unknown as ArquivoConstituicao, temas as unknown as ArquivoTemas);
const respostas = gravadas as unknown as Respostas;
const JORNADA = "ec141:art6_cpt_inc1", TRECHO = "a duração do trabalho normal não excederá a 42 (quarenta e duas) horas semanais";

/** Se uma destas passar, a página mostra artigo inventado, revogado ou número que não está na lei. */
test("frase com fonte inventada, revogada, trocada ou com número sem fonte é barrada", () => {
  const casos: [string, { id: string; trecho: string }[], Regra][] = [
    ["Você tem direito a 60 dias de férias.", [], "sem_fonte"],
    ["O feriado é pago em dobro.", [{ id: "cf:art7_cpt_inc35", trecho: "remuneração em dobro no feriado" }], "nao_existe"],
    ["A polícia ferroviária federal patrulha as ferrovias.", [{ id: "cf:art144_par3", trecho: "patrulhamento ostensivo das ferrovias federais" }], "revogado"],
    ["O limite de horas por semana mudou.", [{ id: JORNADA, trecho: "a duração do trabalho normal não excederá a 44 horas semanais" }], "trecho_diferente"],
    ["O limite é de 44 horas por semana.", [{ id: JORNADA, trecho: TRECHO }], "numero_sem_fonte"],
    ["O limite de horas por semana mudou.", [{ id: JORNADA, trecho: "a duração" }], "trecho_curto"],
  ];
  for (const [texto, fontes, regra] of casos) expect(conferir([{ texto, fontes }], base, new Set(fontes.map((f) => f.id)), "").map((f) => f.regra), texto).toEqual([regra]);
  expect(conferir([{ texto: "O limite é de 42 horas por semana.", fontes: [{ id: JORNADA, trecho: TRECHO }] }], base, new Set([JORNADA]), "")).toEqual([]);
});

test("resposta barrada volta uma vez para a IA; se insistir no erro, a frase não sai", async () => {
  const errada: Rascunho = { situacao: "respondida", frases: [{ texto: "O limite é de 44 horas por semana.", fontes: [{ id: JORNADA, trecho: TRECHO }] }] };
  const certa: Rascunho = { situacao: "respondida", frases: [{ texto: "O limite é de 42 horas por semana.", fontes: [{ id: JORNADA, trecho: TRECHO }] }] };
  const plano = { tipo: "pergunta", buscas: ["duração do trabalho normal horas semanais"], dispositivos: ["art. 7º, XIII"], temas: [] };
  const busca = criarBusca(base); // montar o índice é a parte lenta: uma vez só
  const rodar = (falas: unknown[]) => { const pedidos: string[] = []; return responder("Quantas horas por semana?", base, busca, async ({ mensagem }) => { pedidos.push(mensagem); return falas.shift(); }, "2026-12-27").then((r) => ({ ...r, pedidos })); };
  const consertou = await rodar([plano, errada, certa]), insistiu = await rodar([plano, errada, errada]);
  expect(consertou.pedidos[2]).toContain("O número 44 não aparece nas fontes da frase.");
  expect(consertou.resposta).toMatchObject({ situacao: "respondida", frases: certa.frases });
  expect(insistiu.pedidos).toHaveLength(3);
  expect(insistiu.resposta).toMatchObject({ situacao: "sem_fonte", frases: [] });
});

test("as respostas publicadas batem com a lei publicada: todo trecho existe, vale e sustenta o número da frase", () => {
  for (const { id, pergunta, frases } of respostas.perguntas) {
    const inteiras = frases.map((f) => ({ texto: f.texto, fontes: f.fontes.map((c) => ({ id: c.id, trecho: respostas.textos[c.id]!.texto.slice(c.inicio, c.fim) })) }));
    expect(conferir(inteiras, base, new Set(inteiras.flatMap((f) => f.fontes.map((c) => c.id))), `${pergunta} ${respostas.data}`), id).toEqual([]);
  }
});

test("a pergunta que abre o portfólio: de memória 44, com a lei 42, e o placar sai das notas", () => {
  const abre = respostas.perguntas.find((p) => p.id === "a01")!, { comLei, memoria } = placar(respostas);
  expect(abre.memoria.texto).toContain("44 horas por semana");
  expect(abre.frases[0]!.texto).toContain("42 horas semanais");
  expect([abre.nota, abre.memoria.nota]).toEqual(["certa", "errada"]);
  expect(memoria).toBeLessThan(comLei);
  for (const p of respostas.perguntas) if (p.nota !== "certa") expect(p.porque, p.id).toBeTruthy();
});

/** Sem estes avisos, quem lê acha que 40 horas já valem, que o STJ nunca julgou o assunto ou que empresa já pode doar para campanha. */
test("o código avisa quando a regra tem prazo próprio, quando o tema do STJ não tem tese e quando o artigo conta com outra lei", () => {
  expect(avisos(base, ["cf:art7_cpt_inc13"], 2026).map((a) => a.tipo)).toContain("prazo");
  expect(avisos(base, ["stj:1443"], 2026).map((a) => a.tipo)).toEqual(["sem_tese"]);
  expect(avisos(base, ["cf:art17_par10"], 2026).map((a) => a.tipo)).toContain("lei");
  expect(avisos(base, ["stj:699", "stj:1328"], 2026)).toEqual([]);
});

test("o leitor de citações acha o dispositivo certo no jeito que as pessoas escrevem", () => {
  const casos: [string, string[]][] = [
    ["art. 5º, XI e XII, da Constituição", ["art5_cpt_inc11", "art5_cpt_inc12"]],
    ["art. 100, §§ 4º e 5º", ["art100_par4", "art100_par5"]],
    ["arts. 6º e 196 da CF", ["art6_cpt", "art196_cpt"]],
    ["art. 7º, inciso XIII", ["art7_cpt_inc13"]],
    ["art. 60, § 4º, IV", ["art60_par4_inc4"]],
    ["art. 37, XVI, \"b\"", ["art37_cpt_inc16_ali2"]],
    ["art. 226, parágrafo único", ["art226_par1u"]],
    ["o art. 1.240 do Código Civil", ["art1240_cpt"]],
    ["art. 5 e na lei", ["art5_cpt"]],
  ];
  for (const [texto, ids] of casos) expect(citacoes(texto).map((c) => c.id), texto).toEqual(ids);
});

test("texto colado: diz o que existe, o que foi revogado, o que foi inventado e o que é de outra lei", () => {
  const texto = "A polícia ferroviária federal está no art. 144, § 3º, da Constituição. O art. 5º, LXXXII, da Constituição trata de IA. A casa é inviolável (art. 5º, XI). "
    + "O arrependimento está no art. 49 do Código de Defesa do Consumidor. O Tema 1890 do STJ e o Tema 1295 do STJ tratam disso.";
  const achados = conferirTexto(texto, base);
  expect(achados.map((a) => a.estado)).toEqual(["revogado", "nao_existe", "vigente", "outra_lei", "nao_existe", "vigente"]);
  for (const a of achados) expect(texto.slice(a.inicio, a.fim)).toBe(a.escrito);
  expect(conferirTexto("Bom dia, tudo certo com o pedido 144?", base)).toEqual([]);
  expect(recadoDaConsulta(consultar(base, "cf:art5_cpt_inc82"))).toBe("O art. 5º, LXXXII, não existe: o art. 5º vai até o inciso LXXXI.");
});

test("o grifo cai no trecho certo mesmo com aspas, espaço ou acento diferentes", () => {
  const oficial = "XI - a casa é asilo  inviolável do indivíduo ; “ninguém” nela podendo penetrar";
  expect(oficial.slice(...posicao(oficial, "asilo inviolavel do indivíduo;")!)).toBe("asilo  inviolável do indivíduo");
  expect(oficial.slice(...posicao(oficial, "ninguém nela podendo")!)).toBe("ninguém” nela podendo");
  expect(posicao(oficial, "a casa é sua")).toBeUndefined();
});

/** Se passar, a página diz que um artigo de verdade "não existe" ou "foi revogado". */
test("artigo de outra lei, ou da Constituição escrito de outro jeito, nunca sai como inventado nem revogado", () => {
  const textos = [
    "Foi condenado por estelionato (art. 171).", "O dano moral decorre do art. 186 do CC.", "art. 300 do cpc", "INCIDÊNCIA DO ART. 950 DO CÓDIGO CIVIL.", "Requer a tutela do art. 300 e seguintes do CPC.",
    "No CPC, o art. 300 trata da tutela de urgência. O art. 311 trata da tutela de evidência.", "A Constituição protege a honra. Quem causa dano deve reparar (art. 927).",
    "Constituição Federal, Art. 196 - A saúde é direito de todos.", "Houve violação do art. 5º, LV, e do art. 93, IX, da Constituição Federal.", "Violação ao art. 5º, LV, c/c art. 93, IX, da CF/88.",
    "Código Civil:\n- Art. 186\n- Art. 927\n\nConstituição Federal:\n- Art. 5º, X", "Justa causa: art. 482, alínea \"a\", da CLT.",
    "A Constituição protege o patrimônio, e o art. 171 pune o estelionato.", "A Constituição protege o consumidor, que tem direito à inversão do ônus da prova (art. 6º, VIII).",
    "O direito está na Constituição. Art. 927 obriga a reparar o dano.", "Requer, com base no art. 300 e no art. 5º, XXXV, da Constituição Federal, a tutela.",
    "A CF garante o direito nos arts. 186, 187 e 927 do Código Civil.", "VIOLAÇÃO AOS ARTIGOS 186 E 927 DO CÓDIGO CIVIL.", "violação ao art. 927 do Có-\ndigo Civil",
    "As cláusulas pétreas estão no § 4º, inciso IV, do art. 60 da Constituição.", "Cabe ao STF, pelo inciso III, alínea \"a\", do art. 102 da CF.",
    "O art. 1.723 do CC exige convivência pública. À luz da Constituição, o art. 1.723 alcança casais do mesmo sexo.", "O Código Civil tem regras que afrontam a Constituição:\n- art. 1.790", "A Constituição protege a propriedade regulada no art. 1.228.",
    "A moradia é direito social (art. 6º da CF). O art. 1.022 do mesmo código cuida de outra coisa.", "O art. 260 da Constituição francesa.", "O STJ cancelou a tese após o Tema 1.046 julgado pelo STF.",
    "O CDC regulamenta a Constituição e prevê, no art. 42, parágrafo único, a devolução em dobro.", "O CDC complementa a Constituição ao prever, no art. 42, parágrafo único, a devolução em dobro.",
    "A função social, prevista no art. 160, III, da CF/67, segue na Constituição.", "art. 141, § 4º, da Constituição Federal de 1946",
  ];
  expect(textos.filter((t) => conferirTexto(t, base).some((a) => a.estado === "nao_existe" || a.estado === "revogado"))).toEqual([]);
});

/** Se passar, a página diz que o direito dos domésticos não existe: o parágrafo único do art. 7º virou § 1º em outubro de 2026. */
test("parágrafo único que virou § 1º é achado pelo nome antigo", () => {
  const [achado] = conferirTexto("O art. 7º, parágrafo único, da Constituição garante direitos aos domésticos.", base);
  expect(achado).toMatchObject({ estado: "vigente", rotulo: "art. 7º, § 1º" });
  expect(achado!.avisos![0]).toContain("parágrafo único");
  expect(consultar(base, "cf:art5_par1u").resultado).toBe("nao_existe");
});

/** Se passar, o inventado escapa quando o texto diz com todas as letras que é da Constituição. */
test("texto colado: artigo ligado à Constituição e inventado é apontado, em qualquer ordem que o leitor conheça", () => {
  const textos = [
    "De acordo com a Constituição Federal de 1988, o artigo 5º, inciso LXXXV, garante a revisão humana.", "A Constituição Federal, em seu art. 5º, LXXXV, garante a revisão humana.",
    "A Constituição garante, no art. 5º, LXXXV, a revisão humana.", "Constituição Federal:\n- Art. 5º, LXXXV", "o § 9º, inciso IV, do art. 60 da CF", "INCISO LXXXV DO ART. 5º DA CF",
    "A Constituição garante, no art. 5º, LXXXV, a revisão humana. O CDC também protege.",
  ];
  for (const t of textos) expect(conferirTexto(t, base).map((a) => a.estado), t).toEqual(["nao_existe"]);
});

/** Se passar, "art. 5º da Constituição, inciso LXXXV" sai como "Existe", porque o art. 5º existe. */
test("texto colado: se sobrou inciso ou parágrafo sem ler, não há veredito; julgado e súmula ganham aviso", () => {
  const sobrou = [
    "O art. 5º da Constituição Federal, inciso LXXXV, garante isso.", "Inciso LXXXV, art. 5º, da CF.", "art. 60 da CF, § 4º, IV", "O art. 144 da CF, em seu § 3º, cria a polícia ferroviária.",
    "O parágrafo terceiro do art. 144 da CF.", "O § 3º do referido art. 144 da CF", "**Art. 5º** — LXXXV", "O art. 5º da CF prevê no inciso LXXXV a revisão humana.",
  ];
  for (const t of sobrou) expect(conferirTexto(t, base).map((a) => a.estado), t).toEqual(["nao_li"]);
  const julgados = ["Súmula 331 do TST", "SÚMULA VINCULANTE Nº 11", "AgRg no REsp 1.234.567/SP", "Recurso Especial nº 1.234.567", "nas ADIs 8.041 e 8.042", "Processo 0001234-56.2020.8.19.0001"];
  expect(julgados.filter((t) => !citaJulgado(t))).toEqual([]);
  expect(["o Tema 1.061 do STJ", "art. 5º, XI, da Constituição", "o recurso especial tem prazo de 15 dias"].filter(citaJulgado)).toEqual([]);
});

/** Se passar, a pessoa lê "Existe" com o texto errado: o TST também numera temas repetitivos, e a Constituição de 1969 tinha outros artigos. */
test("tema do TST e artigo de Constituição antiga não saem como se fossem do STJ e da Constituição de hoje", () => {
  const deFora = ["O TST, no Tema Repetitivo 125, decidiu isso.", "O TST julgou o tema em recurso repetitivo. No Tema Repetitivo 125, fixou a tese.", "art. 153, § 1º, da CF/69"];
  for (const t of deFora) expect(conferirTexto(t, base).map((a) => a.estado), t).toEqual(["outra_lei"]);
  const daqui = ["O TST aplicou o Tema Repetitivo 1.061 do STJ.", "Na redação do art. 100 da Constituição Federal anterior à EC 62/2009", "A Constituição do nosso país, no art. 6º, garante a moradia.", "**Art. 5º, § 1º, da CF:** “§ 1º As normas definidoras dos direitos e garantias fundamentais têm aplicação imediata.”"];
  for (const t of daqui) expect(conferirTexto(t, base).map((a) => a.estado), t).toEqual(["vigente"]);
});

/** Se passar, um inciso inventado sai como "Existe" e o Tema 1.061 vira o Tema 1. */
test("texto colado: inciso antes do artigo, tema com ponto de milhar e tema do STF", () => {
  const texto = "A polícia ferroviária federal está no § 3º do art. 144 da Constituição. O inciso LXXXV do art. 5º da Constituição trata de IA. O Tema 1.061 do STJ e o Tema 1.234 do STF tratam disso.";
  expect(conferirTexto(texto, base).map((a) => [a.estado, a.id])).toEqual([["revogado", "cf:art144_par3"], ["nao_existe", "cf:art5_cpt_inc85"], ["vigente", "stj:1061"], ["outra_lei", ""]]);
  expect(recadoDaConsulta(consultar(base, "adct:art107_cpt"))).not.toContain("95");
});
