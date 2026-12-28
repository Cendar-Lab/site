import type { Metadata } from "next";
import { AgentePage, agenteCopy } from "@/components/agente-page";
import { agentePath } from "@/lib/portfolio";

const { title, description } = agenteCopy;
const images = [{ url: "/images/portfolio/og-pt.jpg", width: 1200, height: 630, alt: "44 ou 42 horas? A mesma IA respondeu os dois" }];

export const metadata: Metadata = {
  title, description, alternates: { canonical: agentePath },
  openGraph: { title: `${title} | Cendar Lab`, description, url: agentePath, images, locale: "pt_BR" },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description, images },
};

export default function Page() { return <AgentePage />; }
