"use client";
import { useEffect, useRef, useState } from "react";
import { abrirBase, type Base } from "@/lib/agente/base";
import { citaJulgado, conferirTexto, type Achado } from "@/lib/agente/conferidor";
import { recadoDaConsulta } from "@/lib/agente/recado";
import { Icon } from "./icon";
import a from "./agente.module.css";
import p from "./portfolio.module.css";

const EXEMPLO = "A polícia ferroviária federal está prevista no art. 144, § 3º, da Constituição. O art. 5º, LXXXII, da Constituição protege você de decisões tomadas por inteligência artificial. Sem mandado, a casa é inviolável à noite (art. 5º, XI).";
const ESTADOS: Record<Achado["estado"], string> = { vigente: "Existe", revogado: "Não vale mais", nao_existe: "Não existe", outra_lei: "Outra lei", sem_lei: "Sem lei clara", nao_li: "Não entendi" };
/** Sem saber a lei, só dá para dizer o que a Constituição tem com esse número. */
const seFor = (x: Achado) => (x.naConstituicao === "nao_existe" ? `não existe${x.nota ? `: ${x.nota}` : ""}` : x.naConstituicao === "revogado" ? "não vale mais" : "existe");
const conta = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

function resumo(achados: Achado[]) {
  const de = (estado: Achado["estado"]) => achados.filter((x) => x.estado === estado).length;
  return [
    de("vigente") && conta(de("vigente"), "existe", "existem"), de("revogado") && conta(de("revogado"), "não vale mais", "não valem mais"),
    de("nao_existe") && conta(de("nao_existe"), "não existe", "não existem"), de("outra_lei") && conta(de("outra_lei"), "é de outra lei", "são de outras leis"),
    de("sem_lei") && `${de("sem_lei")} sem lei clara`, de("nao_li") && `${de("nao_li")} que não entendi`,
  ].filter(Boolean).join(", ");
}

/** Cole um texto e veja quais artigos existem. Tudo roda no navegador: só a base oficial é baixada, e o texto não sai do aparelho. */
export function AgenteConferidor() {
  const [texto, setTexto] = useState("");
  const [achados, setAchados] = useState<Achado[] | null>(null);
  const [julgado, setJulgado] = useState(false);
  const [estado, setEstado] = useState<"pronto" | "abrindo" | "erro">("pronto");
  const base = useRef<Promise<Base> | null>(null), resultado = useRef<HTMLDivElement>(null);

  // No celular o resultado nasce abaixo da tela, atrás do teclado.
  useEffect(() => { if (achados || estado === "erro") resultado.current?.scrollIntoView({ block: "nearest" }); }, [achados, estado]);

  async function conferir(oQue: string) {
    setEstado("abrindo");
    try {
      const baixar = async (nome: string) => { const r = await fetch(`/agente/${nome}.json`); if (!r.ok) throw new Error(String(r.status)); return r.json(); };
      base.current ??= Promise.all([baixar("constituicao"), baixar("temas-stj")]).then(([constituicao, temas]) => abrirBase(constituicao, temas));
      setAchados(conferirTexto(oQue, await base.current));
      setJulgado(citaJulgado(oQue));
      setEstado("pronto");
    } catch { base.current = null; setEstado("erro"); }
  }

  return <form className={a.conferidor} onSubmit={(e) => { e.preventDefault(); void conferir(texto); }}>
    <label htmlFor="resposta-colada">Resposta do chatbot, petição ou qualquer texto com artigos</label>
    <textarea id="resposta-colada" rows={5} required readOnly={estado === "abrindo"} value={texto} onChange={(e) => { setTexto(e.target.value); setAchados(null); }} />
    <div className={p.acoes}>
      <button type="submit" className="button" disabled={estado === "abrindo"}>{estado === "abrindo" ? "Conferindo…" : "Conferir os artigos"}<Icon name="check" /></button>
      <button type="button" className={p.leve} onClick={() => { setTexto(EXEMPLO); void conferir(EXEMPLO); }}>Usar um exemplo</button>
    </div>
    <small>O texto não sai do seu navegador.</small>
    <div ref={resultado} aria-live="polite">
      {estado === "erro" && <p className={a.erro}>Não consegui baixar a Constituição. Confira a internet e tente de novo.</p>}
      {achados && <p className={a.resumo}>{achados.length ? `${conta(achados.length, "artigo ou tema", "artigos ou temas")}: ${resumo(achados)}.` : "Não achei artigo nem tema. Escreva assim: art. 5º, XI."}</p>}
      {achados && julgado && <p className={a.julgado}>O texto cita julgado ou súmula. Isso eu não confiro: procure no site do tribunal.</p>}
      {achados && achados.length > 0 && <>
        <ul className={a.achados}>{achados.map((x, i) => <li key={i} data-estado={x.estado}>
          <strong>{ESTADOS[x.estado]}</strong>
          <div><b>{x.rotulo}</b>
            {x.estado === "vigente" ? <span>{x.texto}</span> : x.estado === "outra_lei" ? <span>Só confiro a Constituição e os temas do STJ.</span>
              : x.estado === "nao_li" ? <span>Tem mais coisa junto que eu não li. Escreva nesta ordem: art. 60, § 4º, IV, da Constituição.</span>
              : x.estado === "sem_lei" ? <span>Não dá para saber de que lei é. Se for da Constituição, {seFor(x)}.</span> : <span>{recadoDaConsulta({ ...x, resultado: x.estado })}</span>}
            {x.avisos?.map((t) => <small key={t}>{t}</small>)}
            {x.suposto && x.estado !== "sem_lei" && <small>Não dá para ter certeza da lei. Procurei na Constituição.</small>}
          </div>
        </li>)}</ul>
        <p className={a.limite}>Confere se o artigo existe. Não diz se a explicação está certa.</p>
      </>}
    </div>
  </form>;
}
