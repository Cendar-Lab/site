import type { Metadata } from "next";
import { PortfolioPage } from "@/components/portfolio-page";
import { portfolioCopy, portfolioPaths } from "@/lib/portfolio";

const { title, description } = portfolioCopy.en;
const path = portfolioPaths.en;
const images = [{ url: "/images/portfolio/og-en.jpg", width: 1200, height: 630, alt: "44 or 42 hours? The same AI gave both answers" }];

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: path, languages: { en: portfolioPaths.en, "pt-BR": portfolioPaths.pt, "x-default": portfolioPaths.en } },
  openGraph: { title: `${title} | Cendar Lab`, description, url: path, images },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description, images },
};

export default function Page() { return <PortfolioPage lang="en" />; }
