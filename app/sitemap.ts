import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/profile";
import { listedArticles } from "@/lib/blog";
import { ptArticles } from "@/lib/blog-pt";
import { openDatasets } from "@/lib/datasets";
import { legalDataPageUpdatedAt } from "@/lib/legal-data";
import { agentePath, portfolioPaths, respostas } from "@/lib/portfolio";

type Entry = { path: string; lastModified?: string };

/** Datas ISO (AAAA-MM-DD): a ordem de texto é a ordem do calendário. */
const latest = (dates: string[]) => dates.toSorted().at(-1);

export default function sitemap(): MetadataRoute.Sitemap {
  // Never invent lastmod:
  // only pages with a recorded editorial or measurement date declare one.
  // /work/* (founder's past projects) and archived AEO guides stay online but are not promoted here.
  const entries: Entry[] = [
    { path: "" }, { path: "/datasets", lastModified: latest(openDatasets.map(dataset => dataset.measuredAt)) },
    { path: "/datasets/brazilian-legal-data", lastModified: legalDataPageUpdatedAt }, { path: "/agents" },
    ...openDatasets.map(dataset => ({ path: `/datasets/${dataset.slug}`, lastModified: dataset.measuredAt })),
    { path: "/blog", lastModified: latest(listedArticles.map(article => article.updatedAt)) }, { path: "/resume" }, { path: "/privacy" },
    { path: "/tools/inference-calculator" }, { path: "/games" },
    { path: portfolioPaths.en }, { path: portfolioPaths.pt }, { path: agentePath, lastModified: respostas.data },
    { path: "/pt" }, { path: "/pt/teste-ia-juridica" }, { path: "/pt/dados-juridicos", lastModified: legalDataPageUpdatedAt }, { path: "/pt/agentes/juridico" }, { path: "/pt/agentes/setor-publico" }, { path: "/pt/jogos" }, { path: "/pt/blog", lastModified: latest(ptArticles.map(article => article.updatedAt)) },
    ...ptArticles.map(article => ({ path: `/pt/blog/${article.slug}`, lastModified: article.updatedAt })),
    ...listedArticles.map(article => ({ path: `/blog/${article.slug}`, lastModified: article.updatedAt })),
  ];
  return entries.map(({ path, lastModified }) => ({
    url: `${siteUrl}${path}`,
    ...(lastModified ? { lastModified } : {}),
  }));
}
