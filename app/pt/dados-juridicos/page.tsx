import type { Metadata } from "next";
import { LegalDataPage, legalDataPaths } from "@/components/legal-data-page";

const title = "Dataset Jurídico Brasileiro para IA: Constituição, Precedentes e Decisões";
const description = "Dados jurídicos para treinar e avaliar IA, com resposta conferível: Constituição de 1988 por emenda, precedentes e decisões do STJ na v1 (STF previsto na v1.1), cada um com a fonte oficial. Licença comercial e partes pseudonimizadas.";
const path = legalDataPaths.pt;

export const metadata: Metadata = {
  title: { absolute: `${title} | Cendar Lab` }, description,
  alternates: { canonical: path, languages: { en: legalDataPaths.en, "pt-BR": path, "x-default": legalDataPaths.en } },
  openGraph: { title: `${title} | Cendar Lab`, description, url: path, locale: "pt_BR" },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description },
};

export default function Page() { return <LegalDataPage lang="pt" />; }
