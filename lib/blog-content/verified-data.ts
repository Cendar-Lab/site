import type { BlogArticle } from "../blog";

const date = "2026-12-15";
const accessedAt = date;

const tulu = { id: "tulu3", title: "Lambert et al. — Tülu 3: Pushing Frontiers in Open Language Model Post-Training (arXiv:2411.15124)", url: "https://arxiv.org/abs/2411.15124", accessedAt, note: "Section 6 introduces Reinforcement Learning with Verifiable Rewards (RLVR): the reward model is replaced by a verification function." };
const prover = { id: "prover-v2", title: "Ren et al. — DeepSeek-Prover-V2 (arXiv:2504.21801)", url: "https://arxiv.org/abs/2504.21801", accessedAt, note: "Reinforcement learning for Lean 4 proofs with a binary reward: 1 if the generated proof is verified, 0 otherwise." };
const leanValidate = { id: "lean-validate", title: "Lean Language Reference — Validating a Lean Proof", url: "https://lean-lang.org/doc/reference/latest/ValidatingProofs/", accessedAt, note: "What the kernel check protects against, how #print axioms exposes sorry and custom axioms, and what it cannot establish." };
const leanAxioms = { id: "lean-axioms", title: "Lean Language Reference — Axioms", url: "https://lean-lang.org/doc/reference/latest/Axioms/", accessedAt, note: "The three standard axioms, sorryAx, and the extra axioms introduced by native evaluation." };
const cf88 = { id: "cf88-repo", title: "Cendar Lab — constituicao-1988-lean (README, measured December 11, 2026)", url: "https://github.com/Cendar-Lab/constituicao-1988-lean", accessedAt, note: "MIT-licensed formalization of Brazil's 1988 Constitution up to Constitutional Amendment 142." };
const elections = { id: "elections-repo", title: "Cendar Lab — eleicoes-2026-lean (README, data captured December 11, 2026)", url: "https://github.com/Cendar-Lab/eleicoes-2026-lean", accessedAt, note: "MIT-licensed formalization of the 2026 count for President, governors and senators from the electoral court's open data." };
const obm = { id: "obm-repo", title: "Cendar Lab — obm-lean", url: "https://github.com/Cendar-Lab/obm-lean", accessedAt, note: "Brazilian olympiad and ITA problems formalized with Mathlib." };

export const verifiableRewardsGuide: BlogArticle = {
  slug: "verifiable-rewards-lean-proofs",
  title: "Verifiable Rewards from Lean Proofs: RL Data a Kernel Can Check",
  summary: "Why a Lean proof makes a strong reward signal for reinforcement learning, what the kernel does not check, and how to build the reward without letting a model game it.",
  category: "Training data", publishedAt: date, updatedAt: date,
  disclaimer: "Method note by Cendar Lab, the author of the three datasets described here. It cites the published RLVR and DeepSeek-Prover-V2 papers; it does not report a training run on these datasets.",
  relatedSlugs: ["brazil-constitution-1988-lean-dataset", "brazil-election-2026-lean-dataset", "how-to-evaluate-hugging-face-models"],
  sources: [tulu, prover, leanValidate, leanAxioms, cf88, elections, obm],
  takeaways: [
    "RLVR replaces a learned reward model with a check that returns a fixed reward when the answer is correct and 0 otherwise.",
    "For a Lean proof, the check is the kernel plus an axiom audit: reject sorry, custom axioms and native evaluation.",
    "The kernel proves the statement, not that the statement says what the source text means. That review is where dataset quality lives.",
  ],
  sections: [
    { heading: "What a verifiable reward is", paragraphs: [
      "Tülu 3 named the method Reinforcement Learning with Verifiable Rewards (RLVR). The policy samples an answer, a deterministic function checks it, and the reward is a fixed value when the answer is correct and 0 otherwise. No learned reward model sits in between, so there is no reward model to flatter.",
      "Formal theorem proving is the strictest case. DeepSeek-Prover-V2 trains on Lean 4 with a binary reward: a generated proof earns 1 if Lean verifies it and 0 if not. The checker does not grade style or partial progress. It accepts the proof term or rejects it.",
    ], sourceIds: ["tulu3", "prover-v2"] },
    { heading: "Why the Lean kernel is a strong verifier", paragraphs: [
      "Lean's tactics and automation produce proof terms, and a small kernel checks each term. A bug in a tactic cannot make the kernel accept a false proof; it can only fail to produce one. That keeps the trusted part of the reward small.",
      "A passing compile is not enough on its own. A proof that uses sorry, or a custom axiom, still compiles. Run #print axioms on the target theorem and accept only propext, Classical.choice and Quot.sound. Reject sorryAx, any declared axiom, and the axioms that native evaluation adds, because those make the proof depend on the compiler rather than the kernel.",
    ], sourceIds: ["lean-validate", "lean-axioms"] },
    { heading: "What the kernel does not check", paragraphs: [
      "The Lean reference is explicit: a verified proof is meaningful only if the formal statement matches its intended informal meaning. A model can earn full reward on a statement that misreads the law or the problem. The kernel will not notice.",
      "That is why the statements are the valuable part of a formal dataset. In the Constitution repository, every statement is anchored to an official text locked by SHA-256, and interpretive choices are written into the code. The README still says that the fidelity of each legal reading depends on review. Treat that sentence as part of the data.",
    ], sourceIds: ["lean-validate", "cf88-repo"] },
    { heading: "Three tasks from one row", paragraphs: [
      "Each row of our datasets holds the Portuguese docstring, the Lean statement, the proof, the file, the line and the source commit. The same row supports three tasks, with different levels of automatic checking.",
    ], items: [
      "Proof generation: give the statement and its imports, ask for a proof. The reward is fully automatic: the kernel accepts it with the allowed axioms, or it does not.",
      "Autoformalization: give the Portuguese text, ask for the Lean statement. A compiling statement is not proof of a faithful one. Compare it with the reference statement, or have a reviewer check it.",
      "Evaluation: hold out rows by file or by commit. The commit in every row tells you exactly which version a model saw.",
    ], sourceIds: ["cf88-repo"] },
    { heading: "What the three datasets contain", paragraphs: [
      "All three are MIT-licensed, pinned to Lean v4.36.0 and contain no sorry. The counts come from each repository's README and from the extracted rows.",
    ], table: { caption: "Open Lean datasets by Cendar Lab, counted on December 15, 2026.", headers: ["Dataset", "Rows", "Theorems", "Rows with a Portuguese docstring"], rows: [
      ["Brazil's 1988 Constitution", "1,137 declarations", "390", "710"],
      ["Brazil's 2026 election", "169 declarations", "128", "49"],
      ["Brazilian olympiad problems", "10 problems", "10 (1 partial)", "10, with a proof sketch"],
    ] }, sourceIds: ["cf88-repo", "elections-repo", "obm-repo"] },
    { heading: "A reward checklist", paragraphs: [
      "Most failures in RL on proofs come from the harness around the kernel, not from the kernel. Check these before the first training step.",
    ], steps: [
      "Pin the Lean and Mathlib versions of the dataset. A proof can break, or start passing, after an upgrade.",
      "Fix the statement. Compare the elaborated statement after the run with the original, so the model cannot prove an easier claim.",
      "Run #print axioms and accept only the three standard axioms.",
      "Run each check in a sandbox with a time and memory limit, and count a timeout as 0.",
      "Split train and evaluation by file or by commit, never by random row, because neighbouring theorems share lemmas.",
    ], sourceIds: ["lean-validate", "lean-axioms", "prover-v2"] },
  ],
};

export const constitutionDatasetGuide: BlogArticle = {
  slug: "brazil-constitution-1988-lean-dataset",
  title: "Brazil's 1988 Constitution in Lean 4: Inside a Formal Legal Dataset",
  summary: "What 390 theorems and 568 definitions on Brazil's Constitution look like, what the coverage numbers measure, and where the legal reading still needs review.",
  category: "Training data", publishedAt: date, updatedAt: date,
  disclaimer: "Written by Cendar Lab, the author of the repository. Figures come from its README, measured December 11, 2026. The formalization is a declared model of the text, not legal advice, and has not had an independent legal audit.",
  relatedSlugs: ["verifiable-rewards-lean-proofs", "brazil-election-2026-lean-dataset", "hybrid-search-pgvector-bm25-reciprocal-rank-fusion"],
  sources: [cf88, leanValidate],
  takeaways: [
    "The repository covers the Constitution up to Amendment 142 (December 3, 2026), anchored to official texts locked by SHA-256.",
    "Every one of the 278 permanent articles and 150 transitional articles is tagged. Tags measure reach, not the fidelity of each provision.",
    "710 declarations pair a Portuguese explanation, usually citing the article, with a Lean statement: material for legal reasoning, retrieval and autoformalization in Portuguese.",
  ],
  sections: [
    { heading: "What is in it", paragraphs: [
      "The repository formalizes the content of Brazil's 1988 Federal Constitution: definitions, theorems with proofs, and conjectures whose status the kernel checks. It holds 390 theorems, 568 definitions and 167 types. Of the theorems, 203 are general statements with quantifiers and 187 are closed checks on fixed values.",
      "It also keeps the official sources. The 1988 original and the current text up to Amendment 142 are stored as snapshots with SHA-256 hashes, and a list of the Constitution's 3,498 provisions carries LexML identifiers. Continuous integration checks that every cited provision exists.",
    ], sourceIds: ["cf88-repo"] },
    { heading: "One example, end to end", paragraphs: [
      "Article 12, § 3, I reserves the office of President for native-born Brazilians, and Article 14, § 3 lists the conditions to run. The theorem naturalizado_inelegivel_para_presidente states that a candidate whose nationality is naturalized Brazilian is not eligible for President or Vice President.",
      "The docstring cites both articles in Portuguese. The statement takes a candidate and the hypothesis about nationality; the proof unfolds the eligibility function and simplifies. In the dataset this is one row: the Portuguese explanation, the formal statement, the proof, the file and the commit.",
    ], sourceIds: ["cf88-repo"] },
    { heading: "Reach versus depth", paragraphs: [
      "Every article of the official index has an @cf88 tag: 278 of 278 in the permanent part and 150 of 150 in the transitional provisions. 382 of those are tagged only as part of a range. The README states that this measures reach, not the fidelity of each provision.",
      "Depth is measured provision by provision where the work is finished. In the legislative process articles, 59 to 69, 58 of the 81 provisions in force have a theorem and the other 23 have a definition. None is left without a declaration, and CI fails if one loses its definition.",
    ], sourceIds: ["cf88-repo"] },
    { heading: "Conjectures, not only proofs", paragraphs: [
      "The repository also records 10 conjectures about the text, with a status the kernel checks: 3 proved, 6 refuted and 1 open. A refuted conjecture is a claim that sounds right about the Constitution and is false under the model. Those are useful hard negatives for a model that reasons about law.",
    ], sourceIds: ["cf88-repo"] },
    { heading: "What it is useful for", paragraphs: [
      "Portuguese legal data with an answer a machine can check is scarce. This dataset gives three things that are hard to collect otherwise.",
    ], items: [
      "Reasoning over Portuguese legal text, with the article cited in each explanation.",
      "Retrieval with grounding: each row carries article tags and a file and line, so an answer can point to its source.",
      "Autoformalization pairs, Portuguese to Lean, and proof generation with a kernel-checked reward.",
    ], sourceIds: ["cf88-repo"] },
    { heading: "What it does not cover", paragraphs: [
      "The proofs verify the declared model of each rule. Whether that model reads the Constitution correctly is a legal question, and the README says it depends on review. Interpretive choices are explicit in the code so a reviewer can find and contest them.",
      "The structure and cross-references of federal law as a whole are covered by other projects, which the repository lists. This one focuses on the content of the Constitution.",
    ], sourceIds: ["cf88-repo", "lean-validate"] },
  ],
};

export const electionDatasetGuide: BlogArticle = {
  slug: "brazil-election-2026-lean-dataset",
  title: "Brazil's 2026 Election in Lean 4: Checking an Official Count",
  summary: "How a Lean 4 project checks who won the 2026 races for President, governor and senator from the electoral court's open data, and what it leaves unproved.",
  category: "Training data", publishedAt: date, updatedAt: date,
  disclaimer: "Written by Cendar Lab, the author of the repository. Figures come from its README, with data captured December 11, 2026. No independent audit has been done yet, and the court's files could still change until the winners were certified.",
  relatedSlugs: ["verifiable-rewards-lean-proofs", "brazil-constitution-1988-lean-dataset", "what-is-an-ai-agent-harness"],
  sources: [elections, leanAxioms],
  takeaways: [
    "Two claims are proved: the winners are the ones the legal rule selects, and each candidate's total is the sum of the published local counts.",
    "128 theorems cover the President, 27 governors and 54 Senate seats, with no sorry and only the three standard axioms.",
    "13 altered datasets are proved to be rejected: ready-made negative examples for a model that checks tabular data.",
  ],
  sections: [
    { heading: "What the project proves", paragraphs: [
      "First, the result: the people elected President, governor in each of the 27 federative units and senator for the 54 seats are the ones the legal rule selects, given each candidate's valid votes. Second, the count: each candidate's total is the sum of their votes by municipality and electoral zone, and that sum matches the sum of the polling-section files.",
      "The inputs are the files published by the electoral court (TSE), locked by SHA-256. The rule for President covers the absolute majority, the run-off between the two most voted, and the majority of valid votes in the second round.",
    ], sourceIds: ["elections-repo"] },
    { heading: "Two levels of assurance", paragraphs: [
      "Not every step is checked the same way, and the README says which is which.",
    ], table: { caption: "Where each step of the chain is checked.", headers: ["From", "To", "Checked by"], rows: [
      ["Votes per polling section", "Votes per municipality and zone", "A verified program, compiled and run (28 of 28 files match)"],
      ["Votes per municipality and zone", "Total per candidate", "The Lean kernel"],
      ["Total per candidate", "Winners", "The Lean kernel"],
    ] }, sourceIds: ["elections-repo"] },
    { heading: "The numbers", paragraphs: [
      "There are 15 general theorems with quantifiers and 113 closed checks on the 2026 data: 58 on results and 55 on totals. The kernel checks use decide without native_decide, and the axioms used are only propext, Quot.sound and Classical.choice.",
      "Governors were decided in the first round in 21 states and in a run-off in 6. Each state elected its two most voted senators.",
    ], sourceIds: ["elections-repo", "lean-axioms"] },
    { heading: "Tests that must fail", paragraphs: [
      "The repository has 15 test cases. In 13 of them the data or the declared result is altered, and the kernel proves the change is rejected: one extra vote in a single zone, the same block counted twice, the less voted candidate declared elected in a run-off. The other 2 are controls that must pass.",
      "For training, these are labelled negatives: tables that look plausible and are wrong, with a proof of why. They suit a model or an agent whose job is to check a count rather than to repeat it.",
    ], sourceIds: ["elections-repo"] },
    { heading: "What it does not prove", items: [
      "That each voting machine recorded each vote correctly.",
      "Whether each candidate was eligible, or whether each annulment of votes was legally right. The rule is applied to the valid votes as the court published them.",
      "Anything about federal or state deputies: the proportional system is not formalized yet.",
    ], paragraphs: [
      "The README also states that nobody outside the project has reviewed the legal reading or recounted the data with another tool. That audit is the next stage. The dataset rows leave out the Lean modules generated from the vote tables and keep the rules, the theorems and the checks.",
    ], sourceIds: ["elections-repo"] },
  ],
};
