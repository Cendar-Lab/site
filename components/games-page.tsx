import Image from "next/image";
import Link from "next/link";
import { Icon } from "./icon";
import { PublicHeader, PublicFooter, publicStyles as s } from "./public-site";
import { PtHeader, PtFooter } from "./public-site-pt";
import { RegionSwitcher } from "./region-switcher";
import { gamesCopy, gamesPaths, pindoramaUrl, sentinelaUrl, towers, type Lang } from "@/lib/games";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import g from "./games.module.css";

export function GamesPage({ lang }: { lang: Lang }) {
  const t = gamesCopy[lang], path = gamesPaths[lang], other = lang === "en" ? "pt" : "en";
  const schema = [
    { "@type": "VideoGame", "@id": `${siteUrl}${path}#sentinela`, name: "Sentinela de Pindorama", description: t.lede, url: sentinelaUrl,
      image: `${siteUrl}/images/games/og.jpg`, genre: "Tower defense", gamePlatform: "Web browser", applicationCategory: "Game", operatingSystem: "Any",
      inLanguage: "pt-BR", isAccessibleForFree: true, publisher: { "@id": `${siteUrl}/#organization` } },
    { "@type": "VideoGame", "@id": `${siteUrl}${path}#pindorama`, name: "Pindorama", description: t.rpgP, url: pindoramaUrl,
      image: `${siteUrl}/images/games/pindorama-mesa.webp`, genre: "RPG", gamePlatform: "Web browser", applicationCategory: "Game", operatingSystem: "Any",
      inLanguage: "pt-BR", isAccessibleForFree: true, publisher: { "@id": `${siteUrl}/#organization` } },
    lang === "en" ? breadcrumbs([["Games", path]]) : breadcrumbs([["Português", "/pt"], ["Jogos", path]]),
  ];
  const play = <a className={g.play} href={sentinelaUrl} data-track="game_open">{t.play}<Icon /></a>;
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <div className={s.shell}>{lang === "en" ? <PublicHeader inquiry="/#project-inquiry" /> : <PtHeader inquiry="/pt#project-inquiry" />}</div>
    <main id="main">
      <section className={g.stage}>
        <div className={g.hero}>
          <div className={g.copy}><h1>{t.h1}</h1><p>{t.lede}</p>{play}{t.language && <small>{t.language}</small>}</div>
          <RegionSwitcher lang={lang} label={t.switcher} alt={t.alt} />
        </div>
      </section>

      <section className={g.towers} aria-labelledby="towers-heading">
        <div className={g.heading}><h2 id="towers-heading">{t.towersH}</h2><p>{t.towersP}</p></div>
        <ul>{towers.map(tower => <li key={tower.id}>
          <Image unoptimized src={`/images/games/torre-${tower.id}.webp`} width={160} height={218} alt="" />
          <strong lang="pt-BR">{tower.name}</strong><span>{tower.role[lang]}</span>
        </li>)}</ul>
      </section>

      <section className={g.rpg} aria-labelledby="rpg-heading">
        <Image unoptimized src="/images/games/pindorama-mesa.webp" width={780} height={320} alt={t.rpgAlt} />
        <div><p className={g.status}>{t.rpgStatus}</p><h2 id="rpg-heading">{t.rpgH}</h2><p>{t.rpgP}</p>
          <a className={g.play} href={pindoramaUrl} data-track="game_open">{t.rpgPlay}<Icon /></a><small>{t.rpgNote}</small></div>
      </section>

      <section className={g.made} aria-labelledby="made-heading">
        <h2 id="made-heading">{t.madeH}</h2>
        <dl>{t.made.map(([name, body]) => <div key={name}><dt>{name}</dt><dd>{body}</dd></div>)}</dl>
        <Link className={s.secondary} href={gamesPaths[other]} hrefLang={other === "pt" ? "pt-BR" : "en"} lang={other === "pt" ? "pt-BR" : "en"}>{t.other}</Link>
      </section>
    </main>
    <div className={s.shell}>{lang === "en" ? <PublicFooter /> : <PtFooter />}</div>
  </>;
}
