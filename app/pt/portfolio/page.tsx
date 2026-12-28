import type { Metadata } from "next";
import { PortfolioPage } from "@/components/portfolio-page";
import { portfolioCopy, portfolioPaths } from "@/lib/portfolio";

const { title, description } = portfolioCopy.pt;
const path = portfolioPaths.pt;
const images = [{ url: "/images/portfolio/og-pt.jpg", width: 1200, height: 630, alt: "44 ou 42 horas? A mesma IA respondeu os dois" }];

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: path, languages: { en: portfolioPaths.en, "pt-BR": portfolioPaths.pt, "x-default": portfolioPaths.en } },
  openGraph: { title: `${title} | Cendar Lab`, description, url: path, images, locale: "pt_BR" },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description, images },
};

export default function Page() { return <PortfolioPage lang="pt" />; }
