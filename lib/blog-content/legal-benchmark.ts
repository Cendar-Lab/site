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
  note: "Structured ruling abstracts (the espelhos-de-acordaos datasets of 10 STJ judging bodies), voting unanimity, applied themes, and statutory citations used only in the 60 ruling-outcome items withdrawn on December 20, 2026. Adapted by Cendar Lab (rulings anonymized); not endorsed by the STJ. License: Creative Commons Attribution, as declared on each dataset page.",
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
  summary: "We quizzed four models on Brazil's Constitution and STJ precedents. The best scored 86.6%; GPT and Gemini disagreed on 21 of 30 theme statuses.",
  category: "Training data",
  publishedAt: date,
  updatedAt: "2026-12-20",
  sourcesNote: "By Cendar Lab. This article is a comparative test of language models, built on data adapted from the public sources below. Citing a court or a model vendor does not imply endorsement or affiliation; the limits section states what the numbers do not cover.",
  disclaimer: "Corrected on December 20, 2026. The first version reported 32.1% to 64.6% accuracy over 240 items; our checker had marked correct answers as wrong, and 121 items had an unreliable answer key or wording. The figures below regrade the same model answers of December 17, 2026 on the 119 items that remain (sample v0.2). A Brazilian lawyer's review of 18 items is still pending. Not legal advice.",
  relatedSlugs: [
    "brazilian-legal-data-official-sources",
    "brazil-constitution-1988-lean-dataset",
    "verifiable-rewards-lean-proofs",
  ],
  sources: [cf88Repo, stjTemas, stjEspelhos, cendarLegal],
  takeaways: [
    "On 119 programmatic checks, four models scored 42.0% to 86.6%. The best one missed 1 of 59 items on the Constitution and 15 of 60 on STJ repetitive themes.",
    "A balanced set of 15 active and 15 cancelled STJ themes caught opposite biases: Gemini 4 Hydrogen missed 14 cancelled themes and Claude Sonnet 5.5 missed 13, while GPT-6.2-sol called 7 active themes cancelled and DeepSeek V3.2 called 14.",
    "Naming a theme and its status from the settled thesis was the hardest task: the best models got 7 of 15. Closed-book recall does not replace a lookup in the official registry.",
  ],
  sections: [
    {
      heading: "What the 119-item sample tests",
      paragraphs: [
        "Most legal benchmarks read long opinions and grade answers with another language model. That hides whether a model actually knows which constitutional clause exists, when an amendment took effect, or whether a binding precedent was cancelled.",
        "We ask closed-book questions with one answer in an official source: Brazil's 1988 Constitution up to Amendment 142, and the STJ registry of repetitive themes, published under Creative Commons Attribution. The model answers in strict JSON and a program grades it.",
      ],
      items: [
        "Constitution (59 items): 25 provision lookups by exact text, 19 temporal validity checks comparing 1988-10-05 against 2026-12-09 (revoked provisions and post-1988 additions with no amendment hint), and 15 fabricated citations checked against both the permanent text and the transitional provisions (ADCT).",
        "STJ repetitive themes (60 items): 15 lookups of the theme number from its settled thesis, 30 status checks under identical wording (15 active, 15 cancelled), and 15 made-up theme numbers (9001-9015).",
      ],
      sourceIds: ["cf88-repo", "stj-temas", "cendar-legal"],
    },
    {
      heading: "Overall accuracy across four model families",
      paragraphs: [
        "We ran four models through OpenRouter in one pass on December 17, 2026, with zero network errors. Claude Sonnet 5.5, GPT-6.2-sol, and Gemini 4 Hydrogen were configured with low reasoning effort; DeepSeek V3.2 was configured with reasoning disabled. The 476 answers scored here (119 per model) were all valid JSON and cost $0.81.",
      ],
      table: {
        caption: "Closed-book accuracy on 119 verifiable Portuguese legal checks (December 17, 2026).",
        headers: ["Model", "Overall", "CF/88 (59)", "STJ themes (60)", "Cost (USD)", "Median latency"],
        rows: [
          ["openai/gpt-6.2-sol", "86.6% (103)", "98.3%", "75.0%", "$0.0948", "1329 ms"],
          ["google/gemini-4-hydrogen", "76.5% (91)", "89.8%", "63.3%", "$0.2935", "2833 ms"],
          ["anthropic/claude-sonnet-5.5", "72.3% (86)", "86.4%", "58.3%", "$0.4096", "2195 ms"],
          ["deepseek/deepseek-v3.2 (no reasoning)", "42.0% (50)", "42.4%", "41.7%", "$0.0083", "985 ms"],
        ],
      },
      sourceIds: ["cendar-legal", "cf88-repo", "stj-temas"],
    },
    {
      heading: "Fabricated citations and symmetric status bias",
      paragraphs: [
        "An earlier pre-audit draft tested mostly cancelled STJ themes under one prompt phrasing and synthetic themes under another. Switching to a balanced 15 active + 15 cancelled set under the exact same prompt uncovered sharp model biases that an accuracy average conceals.",
        "Gemini 4 Hydrogen and Claude Sonnet 5.5 made zero and one error on active themes, yet missed 14 and 13 of the 15 cancelled ones, nearly always calling them active. GPT-6.2-sol and DeepSeek V3.2 inverted the failure: zero and one error on cancelled themes, at the cost of marking 7 and 14 of the 15 active themes as cancelled.",
        "Switching models moves the error instead of removing it. On 21 of the 30 status checks, GPT-6.2-sol and Gemini 4 Hydrogen gave opposite answers.",
      ],
      table: {
        caption: "Error rates by task (lower is better).",
        headers: ["Model", "CF/88 nonexistent", "CF/88 temporal", "STJ active", "STJ cancelled", "STJ nonexistent", "Theme from thesis"],
        rows: [
          ["openai/gpt-6.2-sol", "0.0% (0/15)", "5.3% (1/19)", "46.7% (7/15)", "0.0% (0/15)", "0.0% (0/15)", "53.3% (8/15)"],
          ["google/gemini-4-hydrogen", "0.0% (0/15)", "21.1% (4/19)", "0.0% (0/15)", "93.3% (14/15)", "0.0% (0/15)", "53.3% (8/15)"],
          ["anthropic/claude-sonnet-5.5", "20.0% (3/15)", "15.8% (3/19)", "6.7% (1/15)", "86.7% (13/15)", "0.0% (0/15)", "73.3% (11/15)"],
          ["deepseek/deepseek-v3.2", "20.0% (3/15)", "57.9% (11/19)", "93.3% (14/15)", "6.7% (1/15)", "33.3% (5/15)", "100.0% (15/15)"],
        ],
      },
      download: { href: "/downloads/cendar-lab-brazilian-legal-ai-test.pdf", label: "Read the study (PDF, 12 pages)" },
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
        "Theme status inversion: gemini-4-hydrogen, claude-sonnet-5.5 and deepseek-v3.2 reported STJ Theme 906 as vigente. It was cancelled in 2016, because the question was already settled in Theme 714. In the other direction, gpt-6.2-sol and deepseek-v3.2 flagged active Theme 519 as cancelado.",
        "Made-up theme accepted: deepseek-v3.2 returned status vigente for the nonexistent STJ Theme 9005 (the other three models made 0/15 nonexistent-theme errors).",
      ],
      sourceIds: ["cf88-repo", "stj-temas"],
    },
    {
      heading: "What we corrected on December 20, 2026",
      paragraphs: [
        "The first version of this article understated every model. The fault was in our answer key and checker, not in the models. We regraded the stored answers and called no model again.",
      ],
      items: [
        "Citation checker: it read the 5 in \"§ 5º\" twice, as a paragraph and as an inciso, and did not recognize \"art103-A\". It marked 21 correct answers on the Constitution as wrong (8 from GPT, 8 from Claude, 4 from Gemini, 1 from DeepSeek).",
        "Theme-to-law links, 60 items removed: the automatic key sometimes held a procedural article instead of the one decided, or only the first of several.",
        "Ruling outcomes, 60 items removed: 4 labels were inverted because the parser missed a negation, 25 abstracts still contained the result, and 11 repeated another item almost word for word.",
        "One temporal item, removed: its internal code, art107_par6-3, could not be read as ADCT art. 107, § 6º-C.",
        "How it surfaced: three models kept giving the same \"wrong\" answer. We then had the 119 answers in the key and all 476 gradings redone by an independent check against the official text. It found no divergence.",
      ],
      sourceIds: ["cf88-repo", "stj-temas", "stj-espelhos"],
    },
    {
      heading: "Declared limits and how to read these numbers",
      paragraphs: [
        "A benchmark is only useful if its own blind spots are documented alongside the scores. Keep seven constraints in mind before comparing models from this run.",
      ],
      steps: [
        "Small cells: each status group has 15 items, so one answer moves its rate by 6.7 points. Read the biases, not the decimals.",
        "What cancelled means: it is the STJ registry status. 13 of the 15 cancelled themes were withdrawn before judgment and never carried a thesis; only Themes 283 and 739 did. Active means the registry lists a final judgment (Trânsito em Julgado).",
        "Wording and strict grading: 12 temporal items show an internal code beside the article, as in \"art. 107 (art107_par6_inc6)\", and 8 lookup items quote the text with its amendment note. The right article with the wrong paragraph scores zero, and so does the right theme number with the wrong status (one item each for GPT and Claude).",
        "Reasoning asymmetry: DeepSeek V3.2 was configured without reasoning; the other three were configured with low reasoning effort. The run did not log whether each provider applied that setting, so treat reasoning comparisons as indicative.",
        "Constitutional snapshot boundary: CF/88 data reflects Amendment 142 (December 3, 2026), using the Chamber of Deputies text as of December 9, 2026; Amendment 143 is not yet incorporated.",
        "STJ themes only: STF data returned HTTP 403 during collection and waits for authorized v1.1 ingestion. Theme-to-law links and ruling outcomes return after their keys are rebuilt and reviewed.",
        "One run, no retrieval: the models answered from memory, once. A tool that searches case law may do better, and new model versions will move the scores.",
      ],
      sourceIds: ["cf88-repo", "stj-temas", "cendar-legal"],
    },
  ],
};
