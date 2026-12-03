import type { MetadataRoute } from "next";
import { siteUrl, profile } from "@/lib/profile";
import { cendar } from "@/lib/cendar";
import { blogArticles } from "@/lib/blog";
import { workflow } from "@/lib/workflow";
import { aeo } from "@/lib/aeo";
import { marketingServices } from "@/lib/marketing-services";

type Entry = { path: string; lastModified?: string };

export default function sitemap(): MetadataRoute.Sitemap {
  // Retain legacy routes while their editorial destination is reviewed. Never invent lastmod:
  // only articles carry a recorded editorial date, so only they declare one.
  const entries: Entry[] = [
    { path: "" }, { path: aeo.path }, { path: workflow.path },
    { path: "/solutions" }, { path: "/blog" }, { path: "/resume" }, { path: "/privacy" },
    { path: "/tools/aeo-checker" },
    { path: "/tools/inference-calculator" },
    ...marketingServices.map(service => ({ path: `/services/${service.slug}` })),
    ...cendar.solutions.map(solution => ({ path: `/solutions/${solution.id}` })),
    ...blogArticles.map(article => ({ path: `/blog/${article.slug}`, lastModified: article.updatedAt })),
    ...profile.projects.map(project => ({ path: `/work/${project.id}` })),
  ];
  return entries.map(({ path, lastModified }) => ({
    url: `${siteUrl}${path}`,
    ...(lastModified ? { lastModified } : {}),
  }));
}
