import { blogArticles } from "@/lib/blog";
import { siteUrl } from "@/lib/profile";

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
    "- [Brazil’s 1988 Constitution in Lean 4](https://github.com/Cendar-Lab/constituicao-1988-lean): Definitions and theorems for the Federal Constitution, MIT license.",
    "- [Brazil’s 2026 general election in Lean 4](https://github.com/Cendar-Lab/eleicoes-2026-lean): President, governors and senators formalized from the electoral court’s open data, MIT license.",
    "- [OBM-Lean](https://github.com/Cendar-Lab/obm-lean): Brazilian math olympiad and ITA problems formalized with Mathlib, MIT license.",
    "",
    "## Start here",
    `- [Cendar Lab](${siteUrl}/): Datasets, domain agents and sample requests.`,
    `- [Field notes](${siteUrl}/blog): Educational guides and their sources.`,
    `- [Inference calculator](${siteUrl}/tools/inference-calculator): Compare a managed model API with dedicated inference.`,
    "",
    "## Field notes",
    ...blogArticles.map(article => `- [${article.title}](${siteUrl}/blog/${article.slug}): ${article.summary}`),
    "",
    "## Context and contact",
    `- [Sample request](${siteUrl}/#project-inquiry): Describe the domain, language, training stage and volume. No passwords, API keys, private documents or sensitive personal information.`,
    `- [Founder’s background](${siteUrl}/resume): Professional experience is not a Cendar client endorsement.`,
    `- [Privacy notice](${siteUrl}/privacy): Reply permission is separate from optional analytics. The form does not subscribe visitors to a newsletter.`,
    "Receipt of an inquiry is not an appointment, a qualified opportunity, a signed contract or a payment.",
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
