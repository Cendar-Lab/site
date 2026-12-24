import type { Metadata } from "next";
import { siteUrl } from "@/lib/profile";

const index = process.env.LOCAL_PREVIEW !== "true" && siteUrl.startsWith("https://");
/** A page that sets openGraph replaces the layout's: it has to repeat this image. */
export const socialImages = [{ url: "/social-card.png", width: 1200, height: 630, alt: "Cendar Lab: domain AI agents and verified training datasets." }];
/** Shared by both root layouts (app/(en) and app/pt). */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Brazilian Legal Training Data & AI Agents | Cendar Lab", template: "%s | Cendar Lab" },
  description: "Brazilian legal datasets you can verify, for pre-training, post-training, RL and RAG, plus the legal AI agents built on them. Constitution and STJ precedents.",
  // Pages with their own artwork override these; this is the fallback card for every other route.
  openGraph: { type: "website", locale: "en_US", siteName: "Cendar Lab", images: socialImages },
  icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/favicon.svg", type: "image/svg+xml" }] },
  twitter: { card: "summary_large_image", images: ["/social-card.png"] },
  robots: { index, follow: index, googleBot: { index, follow: index } },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};
