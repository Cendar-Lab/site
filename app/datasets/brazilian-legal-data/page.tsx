import type { Metadata } from "next";
import { LegalDataPage, legalDataPaths } from "@/components/legal-data-page";

const title = "Brazilian Legal Dataset for LLMs: Constitution, Precedents, Decisions";
const description = "Brazilian legal training data with checkable answers: the 1988 Constitution by amendment, STJ binding precedents and STJ decisions in v1 (STF planned for v1.1), each with its official source. Commercial license, parties pseudonymized.";
const path = legalDataPaths.en;

export const metadata: Metadata = {
  title: { absolute: `${title} | Cendar Lab` }, description,
  alternates: { canonical: path, languages: { en: path, "pt-BR": legalDataPaths.pt, "x-default": path } },
  openGraph: { title: `${title} | Cendar Lab`, description, url: path },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description },
};

export default function Page() { return <LegalDataPage lang="en" />; }
