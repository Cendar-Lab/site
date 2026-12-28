import Link from "next/link";
import { PublicHeader, PublicFooter, ProjectInquiry, publicStyles as s } from "./public-site";
import { PtHeader, PtFooter, PtInquiry } from "./public-site-pt";
import { legalDataEn, legalDataPt } from "@/lib/legal-data";
import { siteUrl } from "@/lib/profile";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import d from "@/app/(en)/datasets/datasets.module.css";

export const legalDataPaths = { en: "/datasets/brazilian-legal-data", pt: "/pt/dados-juridicos" } as const;

const text = {
  en: {
    eyebrow: "BRAZILIAN LEGAL DATASET", h1: "Brazilian law, with an answer you can check.",
    lede: "Three layers: the 1988 Constitution amendment by amendment, STJ binding precedents (CC BY) and, in preparation, STJ decisions. STF general repercussion is planned for v1.1. Every record carries its official source and an answer a script can check.",
    cta: "Request the sample", secondary: "See the open Constitution layer",
    status: "Open today: the Constitution layer in Lean 4, 393 theorems, MIT license. On request: a sample of checked questions on the Constitution and STJ themes. Decisions come next; STF general repercussion enters in v1.1.",
    layersEyebrow: "THREE LAYERS", layersH2: "One schema, three kinds of answer.",
    fieldsEyebrow: "EVERY RECORD", fieldsH2: "The answer comes with its source.",
    sourcesEyebrow: "SOURCES AND LICENSE", sourcesH2: "Licensed for commercial training.",
    privacyEyebrow: "PERSONAL DATA", privacyH2: "Parties are pseudonymized.",
    deliveryEyebrow: "HOW YOU GET IT", deliveryH2: "Test the sample, then license the set.",
    faqEyebrow: "QUESTIONS", faqH2: "What data teams ask.",
    formH: "Which legal task are you training or evaluating?",
    formIntro: "Tell us the layer, the task and the volume. We reply with the sample plan and a quote.",
    other: "Em português",
  },
  pt: {
    eyebrow: "DATASET JURÍDICO BRASILEIRO", h1: "Direito brasileiro em dados, com resposta que se confere.",
    lede: "Três camadas: a Constituição de 1988 emenda por emenda, os precedentes do STJ (CC BY) e, em preparação, as decisões do STJ. A repercussão geral do STF está prevista para a v1.1. Cada registro traz a fonte oficial e uma resposta que um programa confere.",
    cta: "Pedir a amostra", secondary: "Ver a camada aberta da Constituição",
    status: "Aberta hoje: a camada da Constituição em Lean 4, 393 teoremas, licença MIT. Sob pedido: uma amostra de perguntas conferidas sobre a Constituição e os temas do STJ. As decisões vêm depois; a repercussão geral do STF entra na v1.1.",
    layersEyebrow: "TRÊS CAMADAS", layersH2: "Um esquema, três tipos de resposta.",
    fieldsEyebrow: "CADA REGISTRO", fieldsH2: "A resposta vem com a fonte.",
    sourcesEyebrow: "FONTES E LICENÇA", sourcesH2: "Liberado para treino comercial.",
    privacyEyebrow: "DADO PESSOAL", privacyH2: "As partes saem pseudonimizadas.",
    deliveryEyebrow: "COMO RECEBER", deliveryH2: "Teste a amostra, depois licencie a base.",
    faqEyebrow: "PERGUNTAS", faqH2: "O que as equipes de dados perguntam.",
    formH: "Que tarefa jurídica você vai treinar ou avaliar?",
    formIntro: "Conte a camada, a tarefa e o volume. Respondemos com o plano da amostra e o preço.",
    other: "English",
  },
} as const;

export function LegalDataPage({ lang }: { lang: "en" | "pt" }) {
  const t = text[lang], c = lang === "en" ? legalDataEn : legalDataPt, path = legalDataPaths[lang];
  const schema = [
    { "@type": "Dataset", "@id": `${siteUrl}${path}#dataset`, name: t.h1, description: t.lede, url: `${siteUrl}${path}`,
      inLanguage: "pt-BR", creator: { "@id": `${siteUrl}/#organization` }, isAccessibleForFree: false,
      keywords: ["Brazilian law", "legal dataset", "jurisprudência", "STJ", "STF", "Constituição de 1988"] },
    { "@type": "FAQPage", "@id": `${siteUrl}${path}#faq`, inLanguage: lang === "en" ? "en" : "pt-BR",
      mainEntity: c.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    lang === "en" ? breadcrumbs([["Datasets", "/datasets"], ["Brazilian legal data", path]]) : breadcrumbs([["Português", "/pt"], ["Dados jurídicos", path]]),
  ];
  const otherPath = legalDataPaths[lang === "en" ? "pt" : "en"];
  return <div className={s.shell}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    {lang === "en" ? <PublicHeader /> : <PtHeader />}
    <main id="main">
      <header className={d.page}>
        <p className={s.eyebrow}>{t.eyebrow}</p>
        <h1>{t.h1}</h1>
        <p className={d.lede}>{t.lede}</p>
        <div className={s.actions}>
          <a className="button" href="#project-inquiry" data-track="contact_open">{t.cta} <span aria-hidden="true">↗</span></a>
          <Link className={s.secondary} href="/datasets/brazil-constitution-1988-lean" hrefLang="en">{t.secondary}</Link>
        </div>
        <p className={d.note}>{t.status} <Link className={d.inline} href={otherPath} hrefLang={lang === "en" ? "pt-BR" : "en"}>{t.other}</Link></p>
      </header>

      <section id="layers" className={s.section} aria-labelledby="layers-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>{t.layersEyebrow}</p><h2 id="layers-heading">{t.layersH2}</h2></div>
        <ol className={s.process}>{c.layers.map(({ name, body }, i) => <li key={name}><span className={s.processNumber}>0{i + 1}</span><div><h3>{name}</h3><p>{body}</p></div></li>)}</ol>
      </section>

      <section id="record" className={s.section} aria-labelledby="record-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>{t.fieldsEyebrow}</p><h2 id="record-heading">{t.fieldsH2}</h2>
          <dl className={d.stats}>{c.fields.map(([field, body]) => <div key={field} style={{ display: "contents" }}><dt><code>{field}</code></dt><dd>{body}</dd></div>)}</dl>
        </div>
      </section>

      <section id="sources" className={s.section} aria-labelledby="sources-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>{t.sourcesEyebrow}</p><h2 id="sources-heading">{t.sourcesH2}</h2>
          <ul className={d.list}>{c.sources.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section id="privacy" className={s.section} aria-labelledby="privacy-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>{t.privacyEyebrow}</p><h2 id="privacy-heading">{t.privacyH2}</h2>
          <ul className={d.list}>{c.privacy.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section id="delivery" className={s.section} aria-labelledby="delivery-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>{t.deliveryEyebrow}</p><h2 id="delivery-heading">{t.deliveryH2}</h2></div>
        <ol className={s.process}>{c.delivery.map(([name, body], i) => <li key={name}><span className={s.processNumber}>0{i + 1}</span><div><h3>{name}</h3><p>{body}</p></div></li>)}</ol>
      </section>

      <section id="faq" className={s.section} aria-labelledby="faq-heading">
        <div className={s.sectionIntro}><p className={s.eyebrow}>{t.faqEyebrow}</p><h2 id="faq-heading">{t.faqH2}</h2>
          {c.faq.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
        </div>
      </section>

      {lang === "en"
        ? <ProjectInquiry entryPoint="legal" headline={t.formH} intro={t.formIntro} />
        : <PtInquiry entryPoint="legal" headline={t.formH} intro={t.formIntro} />}
    </main>
    {lang === "en" ? <PublicFooter /> : <PtFooter />}
  </div>;
}
