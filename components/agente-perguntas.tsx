"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FraseGravada, Gravada, Nota, Respostas, Texto } from "@/lib/agente/respostas";
import { recadoDaConsulta } from "@/lib/agente/recado";
import { Icon } from "./icon";
import a from "./agente.module.css";
import p from "./portfolio.module.css";

export type Item = Pick<Gravada, "id" | "pergunta" | "filtros" | "nota"> & { memoria: Nota };
type Filtro = "todas" | "errou" | "memoria" | Gravada["filtros"][number];

const FILTROS: [Filtro, string][] = [["todas", "Todas"], ["memoria", "A memória falhou"], ["errou", "O agente falhou"], ["2026", "Mudou em 2026"], ["stj", "Temas do STJ"], ["pegadinha", "Pegadinhas"], ["fora", "Fora do alcance"]];
const NOTAS: Record<Nota, string> = { certa: "Resposta certa", incompleta: "Resposta incompleta", errada: "Resposta errada", nao_respondeu: "Não respondeu" };
const passa = (filtro: Filtro) => (i: Item) => filtro === "todas" || (filtro === "errou" ? i.nota !== "certa" : filtro === "memoria" ? i.memoria !== "certa" : i.filtros.includes(filtro));
const PRIMEIRAS = 6;

/** Texto comprido (tese do STJ, artigo longo): mostra o trecho citado com um pouco do que vem antes e depois. */
function recorte(texto: string, inicio: number, fim: number) {
  const curto = texto.length <= 420, de = curto ? 0 : Math.max(0, texto.lastIndexOf(" ", Math.max(0, inicio - 90)) + 1), ate = curto ? texto.length : fim + 90 >= texto.length ? texto.length : texto.lastIndexOf(" ", fim + 90);
  return { antes: `${de ? "… " : ""}${texto.slice(de, inicio)}`, trecho: texto.slice(inicio, fim), depois: `${texto.slice(fim, Math.max(ate, fim))}${ate < texto.length ? " …" : ""}` };
}

function Frase({ frase, textos }: { frase: FraseGravada; textos: Record<string, Texto> }) {
  return <li>
    <p className={p.ia}>{frase.texto}</p>
    {frase.fontes.map(({ id, inicio, fim }) => {
      const { rotulo, texto, link } = textos[id]!, r = recorte(texto, inicio, fim);
      return <blockquote key={`${id}-${inicio}`} className={p.lei}>
        <p>{r.antes}<mark>{r.trecho}</mark>{r.depois}</p>
        <cite><a className={p.link} href={link}>{rotulo}<span className="sr-only"> no site oficial</span></a></cite>
      </blockquote>;
    })}
  </li>;
}

function Selo({ nota }: { nota: Nota }) {
  return <p className={a.selo} data-certa={nota === "certa" || undefined}><Icon name={nota === "certa" ? "check" : "plus"} />{NOTAS[nota]}</p>;
}

export function AgentePerguntas({ primeira, textosDaPrimeira, lista, aviso }: { primeira: Gravada; textosDaPrimeira: Record<string, Texto>; lista: Item[]; aviso: string }) {
  const [atual, setAtual] = useState(primeira);
  const [textos, setTextos] = useState(textosDaPrimeira);
  const [comLei, setComLei] = useState(true);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [todas, setTodas] = useState(false);
  const [estado, setEstado] = useState<"pronto" | "abrindo" | "erro">("pronto");
  const arquivo = useRef<Promise<Respostas> | null>(null);
  const cartao = useRef<HTMLDivElement>(null), titulo = useRef<HTMLHeadingElement>(null), itens = useRef<HTMLUListElement>(null);
  const filtradas = lista.filter(passa(filtro)), visiveis = todas ? filtradas : filtradas.slice(0, PRIMEIRAS);

  const abrir = useCallback(async (id: string) => {
    setEstado("abrindo");
    try {
      arquivo.current ??= fetch("/agente/respostas.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Respostas>; });
      const dados = await arquivo.current, escolhida = dados.perguntas.find((q) => q.id === id);
      if (location.hash.slice(1) !== id) return;
      if (escolhida) { setTextos(dados.textos); setAtual(escolhida); setComLei(true); }
      setEstado("pronto");
    } catch { arquivo.current = null; if (location.hash.slice(1) !== id) return; setEstado("erro"); }
    // "instant": no Safari 27 a rolagem suave é cancelada quando o cartão muda de altura.
    cartao.current?.scrollIntoView({ block: "start", behavior: "instant" });
    // Só no quadro seguinte o título é o da pergunta nova, e é ele que o leitor de tela anuncia.
    requestAnimationFrame(() => titulo.current?.focus({ preventScroll: true }));
  }, []);

  // Cada pergunta tem endereço próprio (#a07): o link compartilhado abre nela, e o voltar do navegador funciona.
  useEffect(() => {
    // Um link com # cria uma entrada sem o estado do Next, e sem ele o voltar de outra página muda o endereço e não a tela.
    const doNext = history.state;
    const doEndereco = () => {
      if (!history.state) history.replaceState(doNext, "");
      const id = location.hash.slice(1);
      if (!id) { setTextos(textosDaPrimeira); setAtual(primeira); setComLei(true); setEstado("pronto"); }
      else if (/^[a-d]\d\d$/.test(id)) void abrir(id);
    };
    doEndereco();
    window.addEventListener("hashchange", doEndereco);
    return () => window.removeEventListener("hashchange", doEndereco);
  }, [abrir, primeira, textosDaPrimeira]);

  const g = atual;
  return <div className={a.mesa}>
    <div id={estado === "erro" ? location.hash.slice(1) : g.id} className={`${p.prova} ${a.cartao}`} ref={cartao} aria-busy={estado === "abrindo"} aria-label="Pergunta e resposta" role="region">
      {estado === "erro" && <div role="alert" className={a.erro}><p>Não consegui abrir a resposta.</p><button type="button" className={p.leve} onClick={() => void abrir(location.hash.slice(1))}>Tentar de novo</button></div>}
      <h2 ref={titulo} tabIndex={-1} className={p.pergunta}>{g.pergunta}</h2>
      <div className={a.chave} role="group" aria-label="Como a IA respondeu">
        <button type="button" aria-pressed={comLei} onClick={() => setComLei(true)}>Com a lei</button>
        <button type="button" aria-pressed={!comLei} onClick={() => setComLei(false)}>De memória</button>
      </div>
      <div>
        {comLei ? <>
          {g.recado && <p className={a.recado}>{g.recado}</p>}
          {g.frases.length > 0 && <ol className={a.frases}>{g.frases.map((f) => <Frase key={f.texto} frase={f} textos={textos} />)}</ol>}
          {g.avisos.length > 0 && <ul className={a.avisos}><li><strong>Avisos do código</strong></li>{g.avisos.map((texto) => <li key={texto}>{texto}</li>)}</ul>}
          <Selo nota={g.nota} />
        </> : <>
          <p className={p.ia}>{g.memoria.texto}</p>
          <Selo nota={g.memoria.nota} />
        </>}
        {g.certo && (comLei ? g.nota : g.memoria.nota) !== "certa" && <p className={a.certo}><strong>O certo:</strong> {g.certo}</p>}
        {comLei && g.porque && <p className={a.certo}><strong>Por que falhou:</strong> {g.porque}</p>}
      </div>
      {comLei && <details className={p.abre}><summary>Ver como o código conferiu</summary>
        <ol className={p.caminho}>
          <li><strong>A IA procurou</strong>{g.buscas.map((b) => <q key={b} className={p.ia}>{b}</q>)}</li>
          <li><strong>O código achou</strong><span>{g.lidos} trechos do texto oficial para a IA ler.</span>{g.consultas.map((c) => <span key={c.id}>{recadoDaConsulta(c)}</span>)}</li>
          <li><strong>O código barrou</strong>{g.barradas.map((b, i) => <div key={`${i}-${b.texto}`} className={a.barrada}><p>{b.texto}</p>{b.motivos.map((m) => <span key={m}>{m}</span>)}</div>)}
            <span>{g.barradas.length ? "Barrar não quer dizer erro: o código só aceita o que está igual à fonte, e a IA escreve de novo." : "Nada nesta pergunta."}</span></li>
        </ol>
      </details>}
      <p className={p.aviso}>{aviso}</p>
    </div>
    <div className={a.lista}>
      <h2>Escolha outra pergunta</h2>
      <div className={a.filtros} role="group" aria-label="Filtrar perguntas">{FILTROS.map(([id, nome]) => <button key={id} type="button" aria-pressed={filtro === id} onClick={() => { setFiltro(id); setTodas(false); }}>{nome} <span>{lista.filter(passa(id)).length}</span></button>)}</div>
      <ul ref={itens}>{visiveis.map((q) => <li key={q.id}><a href={`#${q.id}`} aria-current={q.id === g.id || undefined}>{q.pergunta}</a></li>)}</ul>
      {!todas && filtradas.length > PRIMEIRAS && <button type="button" className={p.leve} onClick={() => { setTodas(true); requestAnimationFrame(() => itens.current?.querySelectorAll("a")[PRIMEIRAS]?.focus()); }}>Ver mais {filtradas.length - PRIMEIRAS} perguntas</button>}
    </div>
  </div>;
}
