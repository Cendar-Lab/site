// Open datasets shown on /, /datasets and /datasets/[slug]. Every figure comes from the repository README
// on the date in `measuredAt`; update both together. Limits are copied from the README, never softened.
export type OpenDataset = {
  slug: string; repo: string; name: string; badge: string; tone: "emerald" | "indigo" | "amber";
  summary: string; description: string; measuredAt: string;
  stats: [string, string][]; headline: string;
  covers: string[]; limits: string[]; uses: string[];
  run: string[]; source: string; keywords: string[]; temporalCoverage?: string;
  /** Field note that explains the dataset in prose. */
  article?: { slug: string; title: string };
};

export const openDatasets: OpenDataset[] = [
  {
    slug: "brazil-constitution-1988-lean", repo: "constituicao-1988-lean", tone: "emerald",
    article: { slug: "brazil-constitution-1988-lean-dataset", title: "Inside a formal legal dataset" },
    name: "Brazil’s 1988 Constitution in Lean 4", badge: "Legal · Portuguese",
    summary: "Definitions and theorems for the Federal Constitution, each proof checked by the Lean kernel.",
    description: "A Lean 4 formalization of Brazil’s 1988 Federal Constitution, current to Constitutional Amendment 142 of 3 December 2026. Definitions, theorems and conjectures are anchored to official texts locked by SHA-256 and checked by the Lean kernel.",
    measuredAt: "2026-12-11", headline: "390 theorems · 568 definitions · 0 sorry",
    stats: [
      ["Theorems", "390: 203 with quantifiers, 187 closed checks"],
      ["Definitions", "568"],
      ["Articles tagged", "278 of 278 in the permanent text, 150 of 150 in the transitional provisions"],
      ["Conjectures", "10: 3 proved, 6 refuted, 1 open"],
      ["Provisions indexed", "3,498, each with a LexML identifier"],
      ["Proof gaps", "0 sorry, 0 extra axioms"],
    ],
    covers: [
      "Amendment rules and the entrenched clauses",
      "Legislative process, articles 59 to 69: 58 of 81 provisions have a theorem",
      "Deadlines, quorums and cross-title consistency checks",
      "Changes between the 1988 text and Amendment 142 of 2026",
    ],
    limits: [
      "Tagging every article measures reach, not the fidelity of each provision. Many articles are tagged by range only.",
      "No provision has been reviewed by a second person yet.",
      "The proofs check the declared model of each rule; the legal reading itself can be wrong.",
    ],
    uses: [
      "RL with verifiable rewards: legal statements the kernel accepts or rejects",
      "Post-training: Portuguese legal text paired with its formal reading",
      "Evaluation: legal-reasoning questions with machine-checked answers",
    ],
    run: ["git clone https://github.com/Cendar-Lab/constituicao-1988-lean", "cd constituicao-1988-lean", "bash scripts/ci.sh"],
    source: "Official texts from the Chamber of Deputies and the Senate, locked by SHA-256. Official acts are not protected by copyright in Brazil (Law 9,610/1998, art. 8, IV).",
    keywords: ["Brazilian law", "constitutional law", "Lean 4", "formal verification", "Portuguese", "legal reasoning"],
  },
  {
    slug: "brazil-election-2026-lean", repo: "eleicoes-2026-lean", tone: "indigo",
    article: { slug: "brazil-election-2026-lean-dataset", title: "Checking an official count" },
    name: "Brazil’s 2026 general election in Lean 4", badge: "Electoral · Public data",
    summary: "President, 27 governors and 54 Senate seats, formalized from the electoral court’s open data.",
    description: "The count of Brazil’s 2026 general election for president, 27 governors and 54 Senate seats, formalized in Lean 4 from the open data of the Superior Electoral Court (TSE). Source files are locked by SHA-256; winners and totals are checked by the Lean kernel.",
    measuredAt: "2026-12-11", headline: "128 theorems · 27 states · 0 sorry", temporalCoverage: "2026",
    stats: [
      ["Theorems", "128: 15 general, 113 closed checks on the 2026 data"],
      ["Offices", "President, governors in 27 of 27 states, senators in 27 of 27 states (54 seats)"],
      ["Polling-section files", "28 of 28 without divergence"],
      ["Tests", "15 cases, 13 of them tampered data the kernel rejects"],
      ["Proof gaps", "0 sorry, standard axioms only"],
    ],
    covers: [
      "The winners are the ones the legal rule elects, given the valid votes per candidate",
      "Each candidate’s total is the sum of their votes by municipality and zone",
      "Those sums reproduce the sum of the polling sections, through a verified program",
    ],
    limits: [
      "It does not prove that voting machines recorded each vote correctly.",
      "Candidate eligibility and vote annulments are taken as the court published them.",
      "Deputies (proportional system) are not formalized yet.",
      "No independent audit yet. Court files could change until certification.",
    ],
    uses: [
      "RL with verifiable rewards: counting and rule-following tasks with checkable answers",
      "Agent evaluation: tool use over official public data with known results",
      "RAG: official electoral data with provenance for every figure",
    ],
    run: ["git clone https://github.com/Cendar-Lab/eleicoes-2026-lean", "cd eleicoes-2026-lean", "bash scripts/ci.sh"],
    source: "Open data files published by the Superior Electoral Court (TSE), locked by SHA-256.",
    keywords: ["Brazil election 2026", "electoral data", "Lean 4", "formal verification", "open government data"],
  },
  {
    slug: "obm-lean", repo: "obm-lean", tone: "amber",
    article: { slug: "verifiable-rewards-lean-proofs", title: "Verifiable rewards from Lean proofs" },
    name: "OBM-Lean: olympiad problems in Lean 4", badge: "Math reasoning",
    summary: "Brazilian math olympiad and ITA entrance-exam problems, formalized with Mathlib.",
    description: "Problems from the Brazilian Mathematical Olympiad (OBM), the Elon Lages Lima competition and ITA entrance exams, formalized and proved in Lean 4 with Mathlib. Each file cites the official exam PDF.",
    measuredAt: "2026-12-12", headline: "10 problems · 1 partial · 0 sorry",
    stats: [
      ["Problems", "10, one of them partial"],
      ["Sources", "OBM 2025 and 2026, Elon Lages Lima 2026, ITA 2024 and 2025"],
      ["Topics", "Number theory, inequalities, functional equations, recurrences, linear algebra"],
      ["Proof gaps", "0 sorry, 0 admit, standard axioms only"],
    ],
    covers: [
      "The full statement and proof of each problem, checked by the Lean kernel",
      "A link to the official exam for every problem",
      "A declared authorship mode per file: human or AI-assisted",
    ],
    limits: [
      "Ten problems: a seed set, not a benchmark-sized collection.",
      "The initial problems were formalized with AI assistance and verified by the kernel.",
      "Problem statements belong to the exam organizers.",
    ],
    uses: [
      "RL and evaluation for theorem proving",
      "Autoformalization pairs: Portuguese statement and its Lean proof",
    ],
    run: ["git clone https://github.com/Cendar-Lab/obm-lean", "cd obm-lean", "lake exe cache get", "lake build"],
    source: "Official exam PDFs from OBM and ITA, cited in each file.",
    keywords: ["math olympiad", "theorem proving", "Lean 4", "Mathlib", "autoformalization", "Portuguese"],
  },
];

export const datasetUses: [string, string][] = [
  ["Pre-training", "Domain text in Portuguese, with the source of every document."],
  ["Post-training", "Instruction and answer pairs written and reviewed inside one domain."],
  ["RL with verifiable rewards", "Tasks a proof checker can grade, so the reward needs no human judge."],
  ["RAG", "Cleaned, cited corpora and evaluation questions with known answers."],
  ["API", "The same data served by API, with versions."],
];

export const githubUrl = (dataset: OpenDataset) => `https://github.com/Cendar-Lab/${dataset.repo}`;
