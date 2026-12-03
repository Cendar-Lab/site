import { siteUrl } from "./profile";

/** Structured data helpers. Every node must describe content a visitor can actually see on the page. */

/** Only for questions and answers published in full on the page itself. */
export function faqPage(id: string, faqs: readonly (readonly [string, string])[]) {
  return {
    "@type": "FAQPage", "@id": `${id}#faq`,
    mainEntity: faqs.map(([question, answer]) => ({
      "@type": "Question", name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

/** Trail items in order, starting after the home page, as [name, path] pairs. */
export function breadcrumbs(trail: readonly (readonly [string, string])[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as const, ...trail].map(([name, path], index) => ({
      "@type": "ListItem", position: index + 1, name,
      item: path === "/" ? siteUrl : `${siteUrl}${path}`,
    })),
  };
}

export function jsonLd(graph: object[]) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
