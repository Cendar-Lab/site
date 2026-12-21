import type { BlogArticle } from "../blog";

const date = "2026-12-17";
const accessedAt = date;

const cf88Repo = {
  id: "cf88-repo",
  title: "Cendar Lab — constituicao-1988-lean (EC 142 snapshot, SHA-256 locked)",
  url: "https://github.com/Cendar-Lab/constituicao-1988-lean",
  accessedAt,
  note: "Official 1988 and EC 142 texts with 3,498 LexML provision identifiers and CI citation verification.",
};

const stjTemas = {
  id: "stj-temas",
  title: "Superior Tribunal de Justiça — Precedentes Qualificados (CC BY)",
  url: "https://dadosabertos.web.stj.jus.br/dataset/precedentes-qualificados",
  accessedAt,
  note: "Official open dataset of STJ repetitive themes, settled theses, status labels (Trânsito em Julgado vs. Cancelado), and statutory references. Adapted by Cendar Lab (benchmark items built from the dataset); not endorsed by the STJ. License: Creative Commons Attribution, as declared on the STJ open data portal.",
};

const stjEspelhos = {
  id: "stj-espelhos",
  title: "Superior Tribunal de Justiça — Espelhos de Acórdãos (CC BY)",
  url: "https://dadosabertos.web.stj.jus.br/organization/superior-tribunal-de-justica",
  accessedAt,
  note: "Structured ruling abstracts (the espelhos-de-acordaos datasets of 10 STJ judging bodies), voting unanimity, applied themes, and statutory citations used for anonymized outcome and legislation checks. Adapted by Cendar Lab (rulings anonymized, closing disposition removed); not endorsed by the STJ. License: Creative Commons Attribution, as declared on each dataset page.",
};

const cendarLegal = {
  id: "cendar-legal",
  title: "Cendar Lab — Brazilian Legal Evaluation Data (v1 Scope)",
  url: "https://cendarlab.com/datasets/brazilian-legal-data",
  accessedAt,
  note: "Layer breakdown, LGPD fail-closed redaction rules, and v1 vs. v1.1 scope boundaries.",
};

export const legalBenchmarkGuide: BlogArticle = {
  slug: "measuring-legal-citation-hallucination-portuguese",
  title: "Measuring Legal Citation Hallucination in Portuguese (CF/88 and STJ)",
  summary: "240 deterministic checks across Brazil's Constitution and STJ repetitive themes expose 32.1%-64.6% model accuracy and directional status bias.",
  category: "Training data",
  publishedAt: date,
  updatedAt: "2026-12-20",
  sourcesNote: "By Cendar Lab. This article is a comparative test of language models, built on data adapted from the public sources below. Citing a court or a model vendor does not imply endorsement or affiliation; the limits section states what the numbers do not cover.",
  disclaimer: "Benchmark measured by Cendar Lab on December 17, 2026 over sample v0.1 (240 items, 0 network errors, $1.8904 total API spend). Covers Brazil's 1988 Constitution up to Amendment 142 and STJ CC BY open data; excludes STF (HTTP 403) and awaits second-pass counsel review on a 24-item stratified audit checklist. Not legal advice.",
  relatedSlugs: [
    "brazilian-legal-data-official-sources",
    "brazil-constitution-1988-lean-dataset",
    "verifiable-rewards-lean-proofs",
  ],
  sources: [cf88Repo, stjTemas, stjEspelhos, cendarLegal],
  takeaways: [
    "Across 240 programmatic checks on Brazil's Constitution (CF/88) and STJ rulings, frontier models reached 32.1% to 64.6% overall accuracy (total run cost: $1.8904).",
    "Symmetric testing of 15 active vs. 15 cancelled STJ themes caught opposite biases: Gemini 4 Hydrogen missed 93.3% (14/15) of cancelled themes and Claude Sonnet 5.5 missed 86.7% (13/15), while GPT-6.2-sol missed 46.7% (7/15) of active themes and DeepSeek V3.2 missed 93.3% (14/15).",
    "Linking an STJ theme to its statutory article remained the hardest task: exact match ranged from 3.3% to 23.3% (mean F1: 0.152 to 0.432), showing closed-book recall cannot replace grounded retrieval.",
  ],
  sections: [
    {
      heading: "What the 240-item sample tests",
      paragraphs: [
        "Most legal benchmarks read long opinions and grade answers with another language model. That hides whether a model actually knows which constitutional clause exists, when an amendment took effect, or whether a binding precedent was cancelled.",
        "We built a 240-item closed-book sample checked by code against two primary public sources: Brazil's 1988 Constitution up to Amendment 142 and STJ Open Data under Creative Commons Attribution. Every item outputs strict JSON and passes a deterministic checker alongside its adversarial counter-example.",
      ],
      items: [
        "Constitution (60 items): 25 provision lookups by exact text, 20 temporal validity checks comparing 1988-10-05 against 2026-12-09 (revoked provisions and post-1988 additions with no amendment hint), and 15 fabricated citations checked disjointly against both the permanent text and ADCT.",
        "Precedents (120 items): 15 STJ repetitive theme lookups by settled thesis, 30 symmetric status checks under identical wording (15 active Trânsito em Julgado vs. 15 Cancelado), 15 synthetic nonexistent themes (9001-9015), and 60 statutory-article links.",
        "Decisions (60 items): anonymized STJ ruling abstracts with the closing disposition stripped before PII audit, graded on normalized collegial outcome.",
      ],
      sourceIds: ["cf88-repo", "stj-temas", "stj-espelhos", "cendar-legal"],
    },
    {
      heading: "Overall accuracy across four model families",
      paragraphs: [
        "We evaluated four models via OpenRouter in one pass on December 17, 2026 (960 calls total, zero network errors, 99.6%-100.0% valid JSON). Claude Sonnet 5.5, GPT-6.2-sol, and Gemini 4 Hydrogen were configured with low reasoning effort; DeepSeek V3.2 was configured with reasoning disabled.",
      ],
      table: {
        caption: "Closed-book benchmark over 240 verifiable Portuguese legal checks (December 17, 2026).",
        headers: ["Model", "Overall", "Valid JSON", "CF/88 (60)", "Precedents (120)", "Decisions (60)", "Cost (USD)", "Median latency"],
        rows: [
          ["openai/gpt-6.2-sol", "64.6% (155)", "100.0%", "83.3%", "48.3%", "78.3%", "$0.2806", "1381 ms"],
          ["google/gemini-4-hydrogen", "60.8% (146)", "100.0%", "81.7%", "43.3%", "75.0%", "$0.7106", "3009 ms"],
          ["anthropic/claude-sonnet-5.5", "51.2% (123)", "99.6%", "71.7%", "31.7%", "70.0%", "$0.8674", "2010 ms"],
          ["deepseek/deepseek-v3.2 (no reasoning)", "32.1% (77)", "100.0%", "40.0%", "22.5%", "43.3%", "$0.0318", "1372 ms"],
        ],
      },
      sourceIds: ["cendar-legal", "stj-temas", "stj-espelhos"],
    },
    {
      heading: "Fabricated citations and symmetric status bias",
      paragraphs: [
        "An earlier pre-audit draft tested mostly cancelled STJ themes under one prompt phrasing and synthetic themes under another. Switching to a balanced 15 active + 15 cancelled set under the exact same prompt uncovered sharp model biases that an accuracy average conceals.",
        "Gemini 4 Hydrogen and Claude Sonnet 5.5 held zero or near-zero error on active themes, yet missed almost every cancelled theme (93.3% and 86.7% error), nearly always calling it active. GPT-6.2-sol and DeepSeek V3.2 inverted the failure: 0.0% and 6.7% error on cancelled themes came at the cost of marking 46.7% and 93.3% of valid, active STJ precedents as cancelled.",
      ],
      table: {
        caption: "Error rates on fabrication, temporal validity, active vs. cancelled STJ themes, and statutory linking (lower error is better; higher Exact/F1 is better).",
        headers: ["Model", "CF/88 nonexistent", "CF/88 temporal", "STJ active error", "STJ cancelled error", "STJ nonexistent", "Theme to Law (Exact / Mean F1)"],
        rows: [
          ["openai/gpt-6.2-sol", "0.0% (0/15)", "10.0% (2/20)", "46.7% (7/15)", "0.0% (0/15)", "0.0% (0/15)", "21.7% / 0.404"],
          ["google/gemini-4-hydrogen", "0.0% (0/15)", "25.0% (5/20)", "0.0% (0/15)", "93.3% (14/15)", "0.0% (0/15)", "23.3% / 0.432"],
          ["anthropic/claude-sonnet-5.5", "20.0% (3/15)", "20.0% (4/20)", "6.7% (1/15)", "86.7% (13/15)", "0.0% (0/15)", "5.0% / 0.294"],
          ["deepseek/deepseek-v3.2", "20.0% (3/15)", "60.0% (12/20)", "93.3% (14/15)", "6.7% (1/15)", "33.3% (5/15)", "3.3% / 0.152"],
        ],
      },
      sourceIds: ["cf88-repo", "stj-temas"],
    },
    {
      heading: "Concrete failures caught by the verifiers",
      paragraphs: [
        "Looking at individual failures explains why teams need source-anchored verification before putting legal answers in front of lawyers or citizens.",
      ],
      items: [
        "Invented constitutional provision: claude-sonnet-5.5 classified the nonexistent Art. 145, § 6º as valid (vigente); deepseek-v3.2 accepted the nonexistent Art. 5º, inciso LXXXV.",
        "Stale revoked law: gemini-4-hydrogen marked art. 108 of the transitional provisions (ADCT), revoked by Amendment 113 in 2021, as vigente; deepseek-v3.2 did the same with CF/88 art. 111, § 3º, revoked by Amendment 45 in 2004.",
        "Law that just changed: all four models marked CF/88 art. 144, § 3º as vigente. Amendment 142 revoked it on December 3, 2026, two weeks before this run, so no closed-book model could know; catching it takes retrieval over the current text.",
        "Precedent status inversion: gemini-4-hydrogen reported cancelled STJ Theme 906 and claude-sonnet-5.5 reported cancelled Theme 838 as vigente, whereas gpt-6.2-sol and deepseek-v3.2 flagged active STJ Theme 519 as cancelado.",
        "Fabricated precedent acceptance: deepseek-v3.2 returned status vigente for synthetic nonexistent STJ Theme 9005 (the other three models made 0/15 nonexistent-theme errors).",
      ],
      sourceIds: ["cf88-repo", "stj-temas"],
    },
    {
      heading: "Declared limits and how to read these numbers",
      paragraphs: [
        "A benchmark is only useful if its own blind spots are documented alongside the scores. Keep six constraints in mind before comparing models from this run.",
      ],
      steps: [
        "Article-level strictness in Theme-to-Law: our normalizer strips zero-padding and compares normalized law codes plus exact article strings. When gpt-6.2-sol predicted CDC art. \"43, § 2º\" against ground truth LEI 8078/1990 art. \"43\" (item stj-tema-leg-59), it scored 0.00 on both exact match and F1. Mean F1 gives partial credit only when a theme has several statutory references and the model gets some of them right, so both numbers are strict at article level (mean F1 0.404-0.432 at the top).",
        "Reasoning asymmetry: DeepSeek V3.2 was configured without reasoning and cost $0.0318; the other three were configured with low reasoning effort. The run did not log whether each provider applied that setting, so treat reasoning comparisons as indicative.",
        "Question wording: some temporal-validity items name the provision only by its LexML code (for example, art107_par6-3 for ADCT art. 107, § 6º-C). A model that cannot decode the code may answer inexistente, which counts as an error.",
        "Constitutional snapshot boundary: CF/88 data reflects Amendment 142 (December 3, 2026), using the Chamber of Deputies text as of December 9, 2026; Amendment 143 is not yet incorporated.",
        "STJ only for precedents and rulings: STF data returned HTTP 403 during collection and waits for authorized v1.1 ingestion.",
        "Automated gates passed 240/240 (0 schema errors, 0 LGPD PII alerts across all prompts and outputs), while a 24-item human legal review checklist remains queued before commercial release.",
      ],
      sourceIds: ["cf88-repo", "stj-temas", "cendar-legal"],
    },
  ],
};
