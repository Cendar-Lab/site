import { listedArticles } from "@/lib/blog";
import { siteUrl } from "@/lib/profile";
import { ptArticles } from "@/lib/blog-pt";
import { openDatasets, githubUrl } from "@/lib/datasets";

export const dynamic = "force-static";

// Optional discovery aid, not a crawler permission policy or a promise of AI citations.
export function GET() {
  const text = [
    "# Cendar Lab",
    "",
    "> Cendar Lab builds domain-specialist AI agents and the verified datasets behind them, for pre-training, post-training, RL, RAG and API delivery.",
    "",
    "Cendar Lab provides remote delivery from Brazil. Its open datasets are formalizations in Lean 4: every proof is checked by the Lean kernel, and open proofs are marked as such.",
    "Field notes explain models, retrieval and agent engineering. Documentation-based explanations and illustrative examples are not measured customer outcomes.",
    "",
    "## Open datasets",
    ...openDatasets.map(dataset => `- [${dataset.name}](${siteUrl}/datasets/${dataset.slug}): ${dataset.summary} ${dataset.headline}. MIT license; source at ${githubUrl(dataset)}.`),
    "",
    "## Start here",
    `- [Cendar Lab](${siteUrl}/): Datasets, domain agents and sample requests.`,
    `- [Brazilian legal dataset](${siteUrl}/datasets/brazilian-legal-data): Constitution by amendment, STJ binding precedents and, in preparation, STJ decisions (STF planned for v1.1), with checkable answers and official sources; commercial license (Portuguese page: ${siteUrl}/pt/dados-juridicos).`,
    `- [Datasets](${siteUrl}/datasets): Open datasets and custom data for pre-training, post-training, RL, RAG and API delivery.`,
    `- [Domain agents](${siteUrl}/agents): How we build agents that stay inside one domain.`,
    `- [Portfolio](${siteUrl}/portfolio): Two AI agents, shown through recorded answers and a simulated chat, and two games to play. The legal agent answers in Portuguese with the official passage (${siteUrl}/pt/portfolio/agente-juridico); its mistakes are published too.`,
    `- [Field notes](${siteUrl}/blog): Educational guides and their sources.`,
    `- [Inference calculator](${siteUrl}/tools/inference-calculator): Compare a managed model API with dedicated inference.`,
    `- [Games](${siteUrl}/games): Sentinela de Pindorama, a free browser tower defense set in Brazil, and Pindorama, an RPG with an AI game master (Portuguese page: ${siteUrl}/pt/jogos).`,
    `- [Em português](${siteUrl}/pt): Domain agents for Brazilian law firms (${siteUrl}/pt/agentes/juridico) and public tenders (${siteUrl}/pt/agentes/setor-publico), in Portuguese.`,
    "",
    "## Field notes",
    ...listedArticles.map(article => `- [${article.title}](${siteUrl}/blog/${article.slug}): ${article.summary}`),
    "",
    "## Blog em português",
    ...ptArticles.map(article => `- [${article.title}](${siteUrl}/pt/blog/${article.slug}): ${article.summary}`),
    "",
    "## Context and contact",
    `- [Sample request](${siteUrl}/#project-inquiry): Describe the domain, language, training stage and volume. No passwords, API keys, private documents or sensitive personal information.`,
    `- [Marketing director’s background](${siteUrl}/resume): Professional experience is not a Cendar client endorsement.`,
    `- [Privacy notice](${siteUrl}/privacy): Reply permission is separate from optional analytics. The form does not subscribe visitors to a newsletter.`,
    "Receipt of an inquiry is not an appointment, a qualified opportunity, a signed contract or a payment.",
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
