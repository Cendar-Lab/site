import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/profile";
import { listedArticles } from "@/lib/blog";
import { ptArticles } from "@/lib/blog-pt";
import { openDatasets } from "@/lib/datasets";

type Entry = { path: string; lastModified?: string };

export default function sitemap(): MetadataRoute.Sitemap {
  // Never invent lastmod:
  // only articles carry a recorded editorial date, so only they declare one.
  // /work/* (founder's past projects) and archived AEO guides stay online but are not promoted here.
  const entries: Entry[] = [
    { path: "" }, { path: "/datasets" }, { path: "/datasets/brazilian-legal-data" }, { path: "/agents" },
    ...openDatasets.map(dataset => ({ path: `/datasets/${dataset.slug}`, lastModified: dataset.measuredAt })),
    { path: "/blog" }, { path: "/resume" }, { path: "/privacy" },
    { path: "/tools/inference-calculator" }, { path: "/games" },
    { path: "/pt" }, { path: "/pt/teste-ia-juridica" }, { path: "/pt/dados-juridicos" }, { path: "/pt/agentes/juridico" }, { path: "/pt/agentes/setor-publico" }, { path: "/pt/jogos" }, { path: "/pt/blog" },
    ...ptArticles.map(article => ({ path: `/pt/blog/${article.slug}`, lastModified: article.updatedAt })),
    ...listedArticles.map(article => ({ path: `/blog/${article.slug}`, lastModified: article.updatedAt })),
  ];
  return entries.map(({ path, lastModified }) => ({
    url: `${siteUrl}${path}`,
    ...(lastModified ? { lastModified } : {}),
  }));
}
