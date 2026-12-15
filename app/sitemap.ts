import type { MetadataRoute } from "next";
import { siteUrl, profile } from "@/lib/profile";
import { blogArticles } from "@/lib/blog";
import { openDatasets } from "@/lib/datasets";

type Entry = { path: string; lastModified?: string };

export default function sitemap(): MetadataRoute.Sitemap {
  // Never invent lastmod:
  // only articles carry a recorded editorial date, so only they declare one.
  const entries: Entry[] = [
    { path: "" }, { path: "/datasets" }, { path: "/agents" },
    ...openDatasets.map(dataset => ({ path: `/datasets/${dataset.slug}`, lastModified: dataset.measuredAt })),
    { path: "/blog" }, { path: "/resume" }, { path: "/privacy" },
    { path: "/tools/inference-calculator" },
    ...blogArticles.map(article => ({ path: `/blog/${article.slug}`, lastModified: article.updatedAt })),
    ...profile.projects.map(project => ({ path: `/work/${project.id}` })),
  ];
  return entries.map(({ path, lastModified }) => ({
    url: `${siteUrl}${path}`,
    ...(lastModified ? { lastModified } : {}),
  }));
}
