import type { Metadata } from "next";
import { LegalDataPage, legalDataPaths } from "@/components/legal-data-page";
import { socialImages } from "@/lib/root-metadata";

const title = "Brazilian Legal Dataset for LLMs";
const description = "Brazilian legal training data with checkable answers: the 1988 Constitution and STJ precedents, each with its official source. Commercial license.";
const path = legalDataPaths.en;

export const metadata: Metadata = {
  title: { absolute: `${title} | Cendar Lab` }, description,
  alternates: { canonical: path, languages: { en: path, "pt-BR": legalDataPaths.pt, "x-default": path } },
  openGraph: { title: `${title} | Cendar Lab`, description, url: path, images: socialImages },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description },
};

export default function Page() { return <LegalDataPage lang="en" />; }
