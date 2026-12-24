import type { Metadata } from "next";
import { LegalDataPage, legalDataPaths } from "@/components/legal-data-page";
import { socialImages } from "@/lib/root-metadata";

const title = "Dataset Jurídico Brasileiro para IA";
const description = "Dados jurídicos para treinar e avaliar IA: Constituição de 1988 e precedentes do STJ, cada registro com a fonte oficial. Licença comercial.";
const path = legalDataPaths.pt;

export const metadata: Metadata = {
  title: { absolute: `${title} | Cendar Lab` }, description,
  alternates: { canonical: path, languages: { en: legalDataPaths.en, "pt-BR": path, "x-default": legalDataPaths.en } },
  openGraph: { title: `${title} | Cendar Lab`, description, url: path, locale: "pt_BR", images: socialImages },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description },
};

export default function Page() { return <LegalDataPage lang="pt" />; }
