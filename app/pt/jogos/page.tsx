import type { Metadata } from "next";
import { GamesPage } from "@/components/games-page";
import { gamesCopy, gamesPaths } from "@/lib/games";

const { title, description, h1 } = gamesCopy.pt;
const path = gamesPaths.pt;
const images = [{ url: "/images/games/og.jpg", width: 1200, height: 630, alt: h1 }];

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: path, languages: { en: gamesPaths.en, "pt-BR": gamesPaths.pt, "x-default": gamesPaths.en } },
  openGraph: { title: `${title} | Cendar Lab`, description, url: path, images, locale: "pt_BR" },
  twitter: { card: "summary_large_image", title: `${title} | Cendar Lab`, description, images },
};

export default function Page() { return <GamesPage lang="pt" />; }
