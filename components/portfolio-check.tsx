"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { portfolioCopy } from "@/lib/portfolio";
import { Icon } from "./icon";
import p from "./portfolio.module.css";

type Copy = (typeof portfolioCopy)["pt" | "en"]["prova"];

/** A pergunta de abertura: a pessoa escolhe uma das duas respostas da IA e a lei aparece. `children` é o resto, que só abre depois do toque. */
export function PortfolioCheck({ t, fonte, endereco, children }: { t: Copy; fonte: string; endereco: string; children: ReactNode }) {
  const [escolha, setEscolha] = useState<number | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [link, setLink] = useState("");
  const veredito = useRef<HTMLDivElement>(null);
  const aberta = escolha !== null;

  // No celular o resultado e o link escrito nascem abaixo da tela: sem rolar até eles, o toque parece não ter feito nada.
  useEffect(() => { if (escolha !== null || link) veredito.current?.scrollIntoView({ block: "nearest" }); }, [escolha, link]);

  async function desafiar() {
    const url = `${location.origin}${endereco}`;
    try {
      if (navigator.share) return await navigator.share({ text: t.convite, url });
      await navigator.clipboard.writeText(`${t.convite} ${url}`);
      setCopiado(true);
    } catch (e) {
      // AbortError: a pessoa fechou o compartilhamento. No resto (navegador de dentro de um aplicativo), mostra o link para copiar à mão.
      if ((e as Error).name !== "AbortError") setLink(url);
    }
  }

  return <div id="pergunta" className={p.prova} data-aberta={aberta || undefined}>
    <h2 className={p.pergunta}>{t.pergunta}</h2>
    <p>{t.apoio}</p>
    <div className={p.opcoes}>
      {t.opcoes.map((opcao, i) => <button key={opcao} type="button" aria-pressed={escolha === i} data-certa={i === 1 || undefined} onClick={() => setEscolha(i)}>{opcao}</button>)}
    </div>
    <blockquote className={p.lei}>
      <p>“<span lang="pt-BR">{t.antes}</span> <span className={p.tarja} lang={aberta ? "pt-BR" : undefined} aria-label={aberta ? undefined : t.coberto} role={aberta ? undefined : "img"}>{t.numero}</span> <span lang="pt-BR">{t.depois}</span>”</p>
      <cite>{t.leiNome}</cite>
    </blockquote>
    <div ref={veredito} aria-live="polite">{aberta && <div className={p.veredito}>
      <strong data-certo={escolha === 1 || undefined}><Icon name={escolha === 1 ? "check" : "plus"} />{escolha === 1 ? t.certo : t.errado}</strong>
      <p>{t.explica}</p>
      {t.traducao && <p>{t.traducao} <small>{t.idioma}</small></p>}
      <div className={p.acoes}>
        <a className="button" href={fonte}>{t.abrir}<Icon /></a>
        <button type="button" className={p.leve} onClick={() => void desafiar()}>{copiado ? t.copiado : t.desafiar}</button>
      </div>
      {link && <p>{link}</p>}
    </div>}</div>
    <div hidden={!aberta}>{children}</div>
    <p className={p.aviso}>{t.aviso}</p>
  </div>;
}
