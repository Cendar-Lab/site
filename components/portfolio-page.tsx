import Image from "next/image";
import Link from "next/link";
import { pindoramaUrl, sentinelaUrl } from "@/lib/games";
import { agentePath, conversa, emenda141, jornada, portfolioCopy, portfolioPaths, type Lang } from "@/lib/portfolio";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { Icon } from "./icon";
import { PortfolioCheck } from "./portfolio-check";
import { PublicFooter, publicStyles as s } from "./public-site";
import { PtFooter } from "./public-site-pt";
import p from "./portfolio.module.css";

const PECAS = ["lei", "whatsapp", "sentinela", "pindorama"] as const;
const MINIATURAS: Partial<Record<(typeof PECAS)[number], string>> = { sentinela: "/images/games/cataratas-240.webp", pindorama: "/images/games/pindorama-mesa.webp" };

/** A primeira metade é a voz da IA, a segunda é a do código: o título já ensina a ler a página. */
function Titulo({ ia, codigo, id, nivel: H = "h2" }: { ia: string; codigo: string; id?: string; nivel?: "h1" | "h2" }) {
  return <H id={id} className={p.titulo}><em>{ia}</em> <strong>{codigo}</strong></H>;
}

/** Topo de uma linha: marca, outra língua e um botão. O menu inteiro fica no rodapé. */
export function PortfolioTop({ lang, outra }: { lang: Lang; outra?: string }) {
  const t = portfolioCopy[lang], ingles = lang === "pt";
  return <header className={`${s.shell} ${p.topo}`}>
    <Link prefetch={false} className={s.brand} href={lang === "pt" ? "/pt" : "/"} aria-label={lang === "pt" ? "Cendar Lab, página inicial em português" : "Cendar Lab home"}><span aria-hidden="true" className={s.mark}>cl<span>.</span></span><span>Cendar Lab</span></Link>
    {outra && <Link className={p.idioma} href={outra} hrefLang={ingles ? "en" : "pt-BR"} lang={ingles ? "en" : "pt-BR"} aria-label={`${ingles ? "EN" : "PT"}, ${t.outra}`} prefetch={false}>{ingles ? "EN" : "PT"}</Link>}
    <Link prefetch={false} className={s.headerCta} href={t.contato} data-track="contact_open">{t.cta}<Icon /></Link>
  </header>;
}

/** "R$ 84,90" não quebra no meio da linha. */
const preco = (texto: string) => texto.replaceAll("R$ ", `R$${String.fromCharCode(160)}`);
const negrito = (texto: string) => preco(texto).split("*").map((parte, i) => (i % 2 ? <b key={`${parte}-${i}`}>{parte}</b> : parte));

export function PortfolioPage({ lang }: { lang: Lang }) {
  const t = portfolioCopy[lang], path = portfolioPaths[lang], pt = lang === "pt", w = t.whatsapp, r = t.rpg, pr = t.prova;
  const agente = pt ? { href: agentePath } : { href: agentePath, hrefLang: "pt-BR" };
  const schema = [
    { "@type": "CollectionPage", "@id": `${siteUrl}${path}#page`, name: t.title, description: t.description, url: `${siteUrl}${path}`, inLanguage: pt ? "pt-BR" : "en",
      publisher: { "@id": `${siteUrl}/#organization` },
      mainEntity: { "@type": "ItemList", itemListElement: t.atalhos.map((name, i) => ({ "@type": "ListItem", position: i + 1, name, url: `${siteUrl}${path}#${PECAS[i]}` })) } },
    pt ? breadcrumbs([["Português", "/pt"], ["Portfólio", path]]) : breadcrumbs([["Portfolio", path]]),
  ];
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <PortfolioTop lang={lang} outra={portfolioPaths[pt ? "en" : "pt"]} />
    <main id="main" className={p.pagina}>
      <section id="lei" className={`${p.peca} ${p.abertura}`} aria-labelledby="portfolio-heading">
        <div className={p.texto}>
          <Titulo nivel="h1" id="portfolio-heading" ia={t.ia} codigo={t.codigo} />
          <p>{t.lede}</p>
          <nav className={p.atalhos} aria-label={t.atalhosNome}>{t.atalhos.map((nome, i) => {
            const peca = PECAS[i]!, mini = MINIATURAS[peca];
            return <Link key={peca} href={peca === "lei" ? "#pergunta" : `#${peca}`}>{mini && <Image unoptimized src={mini} width={48} height={28} alt="" />}{nome}</Link>;
          })}</nav>
        </div>
        <div>
          <PortfolioCheck t={pr} fonte={emenda141} endereco={path}>
            <details className={p.abre}><summary>{pr.porQue[0]}</summary><p>{pr.porQue[1]}</p></details>
            <details className={p.abre}><summary>{pr.caminho}</summary>
              <ol className={p.caminho}>
                <li><strong>{pr.passos[0]}</strong><q className={p.ia} lang="pt-BR">{jornada.buscas[0]}</q><span>{pr.procurou}</span></li>
                <li><strong>{pr.passos[1]}</strong><span>{pr.achou}</span></li>
                <li><strong>{pr.passos[2]}</strong><span>{pr.nada}</span></li>
                <li><strong>{pr.passos[3]}</strong><q className={p.ia} lang="pt-BR">{jornada.frases.map((f) => f.texto).join(" ")}</q>{pr.final && <span>{pr.final}</span>}</li>
              </ol>
            </details>
          </PortfolioCheck>
          <p className={p.medido}>{pr.placar} <Link prefetch={false} className={p.link} {...agente}>{pr.outras}</Link></p>
        </div>
      </section>

      <section id="whatsapp" className={p.peca} aria-labelledby="whatsapp-heading">
        <div className={p.texto}>
          <Titulo id="whatsapp-heading" ia={w.ia} codigo={w.codigo} />
          <p>{w.p}</p>
          <p className={p.medido}>{w.medido}</p>
        </div>
        <div>
          <ol className={p.conversa}>
            <li><small>{w.rotulos[0]}</small><p className={p.balao}>{preco(w.cliente)}</p></li>
            <li className={p.nossa}><small>{w.rotulos[1]}</small><p className={`${p.balao} ${p.barrada}`}>{w.barrada[0]}<del>{preco(w.barrada[1])}</del>{preco(w.barrada[2])}</p>
              <p className={p.motivo}><Icon name="plus" />{preco(w.motivo)}</p></li>
            <li className={p.nossa}><small>{w.rotulos[2]}</small><p className={`${p.balao} ${p.saiu}`}>{preco(w.saiu)}</p></li>
          </ol>
          <p className={p.nota}>{w.nota}</p>
          <details className={p.abre}><summary>{w.inteira}</summary>
            <ol className={p.conversa}>{conversa.map((m) => <li key={m.texto} className={m.de === "agente" ? p.nossa : undefined}>
              <small>{m.de === "agente" ? w.nos : w.rotulos[0]}</small><p lang="pt-BR" className={`${p.balao} ${m.de === "agente" ? p.saiu : ""}`}>{negrito(m.texto)}</p>
            </li>)}</ol>
          </details>
        </div>
      </section>

      <section id="sentinela" className={p.sentinela} aria-labelledby="sentinela-heading">
        <picture>
          <source media="(max-width: 600px)" srcSet="/images/portfolio/sentinela-celular.webp" width={820} height={500} />
          <Image unoptimized src="/images/portfolio/sentinela.webp" width={1600} height={900} alt={t.sentinela.alt} />
        </picture>
        <div>
          <h2 id="sentinela-heading" className={p.titulo}><strong>{t.sentinela.h2}</strong></h2>
          <p>{t.sentinela.p}</p>
          <a className={p.jogar} href={sentinelaUrl} data-track="game_open">{t.sentinela.jogar}<Icon /></a>
          <small>{t.sentinela.nota}</small>
        </div>
      </section>

      <section id="pindorama" className={p.rpg} aria-labelledby="pindorama-heading"><div className={p.peca}>
        <div className={p.texto}>
          <Titulo id="pindorama-heading" ia={r.ia} codigo={r.codigo} />
          <p>{r.p}</p>
          <a className={p.jogar} href={pindoramaUrl} data-track="game_open">{r.jogar}<Icon /></a>
          <small>{r.nota}</small>
          <p className={p.medido}>{r.medido} <Link prefetch={false} className={p.link} href={r.jogos}>{r.feitos}</Link></p>
        </div>
        <div className={p.mesa}>
          <Image unoptimized src="/images/games/pindorama-mesa.webp" width={778} height={318} alt={r.alt} />
          <ol className={p.turno}>
            <li><small>{r.rotulos[0]}</small><p>{r.acao}</p></li>
            <li className={p.dado}><small>{r.rotulos[1]}</small><p><svg viewBox="0 0 48 52" aria-hidden="true"><path d="M24 1 46 14v24L24 51 2 38V14Zm0 10L9 36h30Zm0 0V1M9 36l-7 2m37-2 7 2M9 36 2 14m37 22 7-22M24 11 2 14m22-3 22 3M9 36l15 15 15-15" /><text x="24" y="31">{r.dado}</text></svg><strong>{r.dado}</strong> {r.falhou}</p></li>
            <li><small>{r.rotulos[2]}</small>{r.narra.map((linha) => <p key={linha} className={p.narra}>{linha}</p>)}</li>
          </ol>
        </div>
      </div></section>

      <section className={`${p.faixa} ${p.dados}`} aria-labelledby="dados-heading">
        <h2 id="dados-heading" className={p.titulo}><strong>{t.dados.h2}</strong></h2>
        <ul>{t.dados.linhas.map(([numero, texto, href, idioma]) => <li key={href}><Link prefetch={false} href={href} hrefLang={idioma ? "en" : undefined}>
          <strong>{numero}</strong><span>{texto}{idioma && <small>{idioma}</small>}</span><Icon />
        </Link></li>)}</ul>
      </section>

      <section className={`${p.faixa} ${p.convite}`} aria-labelledby="convite-heading">
        <div><h2 id="convite-heading" className={p.titulo}><strong>{t.convite.h2}</strong></h2><p>{t.convite.p}</p></div>
        <Link prefetch={false} className="button" href={t.contato} data-track="contact_open">{t.cta}<Icon /></Link>
      </section>
    </main>
    <div className={s.shell}>{pt ? <PtFooter /> : <PublicFooter />}</div>
  </>;
}
