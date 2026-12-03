import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { marketingServices } from "@/lib/marketing-services";
import { siteUrl } from "@/lib/profile";
import { PublicHeader, PublicFooter, ProjectInquiry, publicStyles as s } from "@/components/public-site";
import { Icon } from "@/components/icon";
import { faqPage, breadcrumbs, jsonLd } from "@/lib/schema";

type Props = { params: Promise<{ service: string }> };
export function generateStaticParams() { return marketingServices.map(service => ({ service: service.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service: slug } = await params;
  const service = marketingServices.find(item => item.slug === slug);
  if (!service) return {};
  const pageTitle = service.title.endsWith(" | Cendar Lab") ? service.title : `${service.title} | Cendar Lab`;
  return {
    title: { absolute: pageTitle }, description: service.description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: { title: pageTitle, description: service.description, url: `/services/${service.slug}`, images: [{ url: service.image.socialSrc, width: 1200, height: 630, alt: service.image.alt }] },
    twitter: { card: "summary_large_image", title: pageTitle, description: service.description, images: [service.image.socialSrc] },
  };
}

export default async function MarketingServicePage({ params }: Props) {
  const { service: slug } = await params;
  const service = marketingServices.find(item => item.slug === slug);
  if (!service) notFound();
  const url = `${siteUrl}/services/${service.slug}`;
  const schema = [
    { "@type": "Service", "@id": `${url}#service`, name: service.name, description: service.description,
      url, provider: { "@id": `${siteUrl}/#organization` }, image: `${siteUrl}${service.image.socialSrc}` },
    faqPage(url, service.faqs),
    breadcrumbs([["Services", "/services/aeo"], [service.name, `/services/${service.slug}`]]),
  ];
  return <div className={s.shell}>
    <PublicHeader />
    <main id="main">
      <section className={s.hero} aria-labelledby="service-heading">
        <div><p className={s.eyebrow}>{service.eyebrow}</p><h1 id="service-heading">{service.headline} {service.accent && <em>{service.accent}</em>}</h1><p className={s.heroDescription}>{service.intro}</p>
          <div className={s.actions}><a className="button" href="#project-inquiry" data-track="contact_open">{service.cta}<Icon /></a><a className={s.secondary} href={service.secondaryHref}>{service.secondaryCta} →</a></div>
          <p className={s.caption}>Share your goals. We’ll help define the next project.</p>
        </div>
        <figure className={s.serviceFigure}><Image src={service.image.src} alt={service.image.alt} width={1200} height={630} sizes="(max-width: 800px) 90vw, 540px" priority /><figcaption>{service.image.caption}</figcaption></figure>
      </section>
      <section className={s.section} aria-labelledby="fit-heading"><div className={s.sectionIntro}><p className={s.eyebrow}>WHEN THIS WORK HELPS</p><h2 id="fit-heading">{service.fitHeading}</h2><p>{service.audience}</p></div><ul className={s.serviceProblems}>{service.problems.map(problem => <li key={problem}>{problem}</li>)}</ul></section>
      {service.slug === "ai-workload-infrastructure" && <section className={s.section} aria-labelledby="ai-cost-heading"><div className={s.sectionIntro}><p className={s.eyebrow}>MAKE COST PART OF THE DESIGN</p><h2 id="ai-cost-heading">About 1 in 5</h2><p>Respondents to McKinsey’s 2026 AI survey said operating costs were constraining AI use in their organizations.</p><p className={s.caption}><a href="https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai">Source: McKinsey, August 2026</a>. Survey responses describe organizations’ experience, not projected savings for your deployment.</p></div></section>}
      <section id="deliverables" className={s.section}><div className={s.sectionIntro}><p className={s.eyebrow}>SCOPE AND OUTPUTS</p><h2>{service.deliverablesHeading}</h2><p>We agree on access, deliverables and checks for your environment.</p></div><div className={s.process}>{service.deliverables.map(item => <article className={s.card} key={item.title}><h3>{item.title}</h3><p>{item.body}</p><p><strong>Deliverable:</strong> {item.output}</p></article>)}</div></section>
      <section className={s.section}><div className={s.sectionIntro}><p className={s.eyebrow}>HOW THE WORK PROGRESSES</p><h2>A clear handover at each step.</h2></div><ol className={s.process}>{service.process.map(([title, body], i) => <li key={title}><span className={s.processNumber}>0{i + 1}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}</ol></section>
      <section className={`${s.section} ${s.faqSection}`}><div className={s.sectionIntro}><p className={s.eyebrow}>BEFORE WE START</p><h2>Questions to settle early.</h2><p>Price, timing, access and support follow the agreed project scope.</p></div><div className={s.faq}>{service.faqs.map(([question, answer]) => <details key={question}><summary><span>{question}</span><Icon name="plus" /></summary><p>{answer}</p></details>)}</div></section>
      <section className={s.section} aria-labelledby="read-next-heading"><div className={s.sectionIntro}><p className={s.eyebrow}>START WITH THE CONTEXT</p><h2 id="read-next-heading">Read before you decide.</h2></div><div className={s.serviceLinks}>{service.readings.map(link => <Link className={s.secondary} key={link.href} href={link.href}>{link.label} →</Link>)}<Link className={s.secondary} href="/services/aeo">Explore our AEO specialty →</Link></div><p className={s.caption}>Primary guidance to review for your implementation:</p><div className={s.serviceLinks}>{service.references.map(link => <a className={s.secondary} href={link.href} key={link.href}>{link.label} ↗</a>)}</div></section>
      <ProjectInquiry headline={service.closingHeading} serviceSlug={service.slug} />
    </main><PublicFooter />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
  </div>;
}
