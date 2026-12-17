import type { BlogArticle } from "../blog";

// Contagens refeitas pelo orquestrador em 15/12/2026 no temas.csv baixado do portal do STJ (2.642.969 bytes).
const date = "2026-12-15";
const accessedAt = date;

const stjPrecedents = { id: "stj-precedents", title: "STJ Open Data — Precedentes qualificados (dataset page and temas.csv)", url: "https://dadosabertos.web.stj.jus.br/dataset/precedentes-qualificados", accessedAt, note: "Licence shown on the page: Creative Commons Atribuição. Counts below come from temas.csv as downloaded on December 15, 2026." };
const copyrightLaw = { id: "lei-9610", title: "Lei nº 9.610/1998 (Brazilian Copyright Act), art. 8, IV", url: "https://www.planalto.gov.br/ccivil_03/leis/l9610.htm", accessedAt, note: "Lists laws, court decisions and other official acts among the works that are not protected by copyright." };
const datajudTerms = { id: "datajud-terms", title: "CNJ — DataJud public API, terms of use", url: "https://datajud-wiki.cnj.jus.br/api-publica/termo-uso/", accessedAt, note: "Clauses 3.3 and 3.8 restrict use to non-commercial purposes and forbid selling or commercially exploiting derived information." };
const datajudAbout = { id: "datajud-about", title: "CNJ — DataJud public API, overview", url: "https://datajud-wiki.cnj.jus.br/api-publica/", accessedAt, note: "Case metadata and procedural movements of public cases; no decision text." };
const stjRobots = { id: "stj-robots", title: "STJ — robots.txt", url: "https://www.stj.jus.br/robots.txt", accessedAt, note: "Disallows /SCON/ (case-law search) and /repetitivos." };
const openDataRobots = { id: "stj-open-robots", title: "STJ Open Data portal — robots.txt", url: "https://dadosabertos.web.stj.jus.br/robots.txt", accessedAt, note: "Disallows /api/ and sets Crawl-Delay: 10." };
const repojus = { id: "repojus", title: "RepoJus — Brazilian court decisions on Hugging Face (dataset card)", url: "https://huggingface.co/datasets/andrebadini/repojus", accessedAt, note: "Card reports over 13 million distinct decisions from 52 courts and bodies, with no annotations." };
const cf88 = { id: "cf88-repo", title: "Cendar Lab — constituicao-1988-lean", url: "https://github.com/Cendar-Lab/constituicao-1988-lean", accessedAt, note: "MIT-licensed Lean 4 formalization of the 1988 Constitution, with the official texts in fontes/." };

export const brazilianLegalDataGuide: BlogArticle = {
  slug: "brazilian-legal-data-official-sources",
  title: "Brazilian Legal Data for LLMs: What the Official Sources Allow",
  summary: "Where Brazil's Constitution, binding precedents and court decisions are published, which licences allow commercial training, what the STJ precedent file actually contains, and what existing corpora leave out.",
  category: "Training data", publishedAt: date, updatedAt: date,
  disclaimer: "Written by Cendar Lab, which is building a Brazilian legal dataset from these sources. Counts were measured on December 15, 2026 from the STJ file and change when the court updates it. This is a data-sourcing note, not legal advice.",
  relatedSlugs: ["measuring-legal-citation-hallucination-portuguese", "brazil-constitution-1988-lean-dataset", "verifiable-rewards-lean-proofs"],
  serviceLink: { href: "/datasets/brazilian-legal-data", label: "See the Brazilian legal dataset" },
  sources: [stjPrecedents, copyrightLaw, datajudTerms, datajudAbout, stjRobots, openDataRobots, repojus, cf88],
  takeaways: [
    "Court decisions and official acts carry no copyright in Brazil, and the STJ publishes its precedent data under Creative Commons Attribution.",
    "The CNJ DataJud API is the exception: its terms forbid commercial use of anything derived from it.",
    "In the STJ file, 1,200 of 1,506 theme records have a settled thesis, but only 41 carry a structured reference to the law. That link is the missing label.",
  ],
  sections: [
    { heading: "Where the official data lives", paragraphs: [
      "The Constitution is published by the Presidency's legal portal as one compiled page, with a note on every provision changed by an amendment. It shows the text in force, not the text on a past date.",
      "The Superior Court of Justice (STJ) runs an open-data portal with its qualified precedents, decision texts and case-law summaries, as downloadable files.",
      "The National Council of Justice (CNJ) runs the DataJud API. It returns case metadata and procedural movements, not the text of decisions.",
      "The Supreme Court (STF) lists its general-repercussion themes on its own portal. During our survey on December 15, 2026, that portal answered automated requests with HTTP 403, so plan to collect it by hand or through an agreement.",
    ], sourceIds: ["stj-precedents", "datajud-about", "cf88-repo"] },
    { heading: "What each licence allows", paragraphs: [
      "Article 8, IV of the Copyright Act places laws, decrees, regulations, court decisions and other official acts outside copyright. The text of a ruling can be used to train a commercial model.",
      "The STJ precedent dataset is published under Creative Commons Attribution. Reuse is allowed with credit, so keep the source on every record.",
      "DataJud is different. Clause 3.3 of its terms limits the API to lawful, non-commercial and authorised purposes, and clause 3.8 forbids selling or commercially exploiting the API or any information derived from it. Data you plan to sell cannot come from it.",
    ], sourceIds: ["lei-9610", "stj-precedents", "datajud-terms"] },
    { heading: "What robots may read", paragraphs: [
      "The STJ main site disallows its case-law search (/SCON/) and its repetitive-appeals pages (/repetitivos) for robots. The open-data portal disallows its API (/api/) and asks for ten seconds between requests.",
      "Use the files linked from each dataset page. They hold the same data and are allowed.",
    ], sourceIds: ["stj-robots", "stj-open-robots"] },
    { heading: "Inside the STJ precedent file", paragraphs: [
      "The file temas.csv has 2,434 rows and 22 columns. Repetitive-appeal themes are the largest group; the rest are controversies, uniformisation requests (PUIL), assumption-of-competence incidents (IAC) and suspension requests (SIRDR).",
      "The thesis is there. The link to the law mostly is not: the referenciaLegislativa column is filled for 41 themes. To ask a model which article a thesis applies, someone has to add that field and check it.",
    ], table: { caption: "STJ qualified precedents, temas.csv, counted on December 15, 2026.", headers: ["Measure", "Count"], rows: [
      ["Rows in the file", "2,434"],
      ["Theme records (1,472 distinct theme numbers)", "1,506"],
      ["Themes with a settled thesis", "1,200"],
      ["Themes with a structured reference to the law", "41"],
      ["Themes linked to an STF general-repercussion number", "299"],
      ["Themes with final judgment (trânsito em julgado)", "1,048"],
      ["Cancelled themes", "202"],
    ] }, sourceIds: ["stj-precedents"] },
    { heading: "What existing corpora leave out", paragraphs: [
      "Large Brazilian legal corpora already exist on Hugging Face, some with millions of decisions. Most are raw text: useful for pre-training, not for grading an answer.",
    ], items: [
      "A thesis linked to the article it applies, as a field rather than a phrase inside the text.",
      "The Constitution as it read on a given date, amendment by amendment.",
      "STJ decisions labelled with the outcome and the precedent applied.",
      "A stated treatment of personal data, and a licence that clearly allows commercial training.",
    ], sourceIds: ["repojus"] },
    { heading: "Personal data", paragraphs: [
      "Decisions are published with the names of parties, lawyers and witnesses. Training on them is processing of personal data under Brazil’s data-protection law (LGPD), so it needs a legal basis and safeguards.",
      "A practical rule: replace private names with their role (appellant, respondent, witness) and keep the names of judges, who act as public officials. Keep a channel for removal requests.",
    ] },
    { heading: "A sourcing checklist", paragraphs: ["Before collecting a single file, settle these."], steps: [
      "Write down the licence of every source, with the clause that allows your use.",
      "Read robots.txt before the first request, and download files instead of calling a disallowed API.",
      "Keep the source URL and the download date on every record.",
      "Record the date an answer is valid on: laws and theses change.",
      "Pseudonymize private names before the data leaves your machine.",
    ], sourceIds: ["stj-open-robots", "lei-9610"] },
  ],
};
