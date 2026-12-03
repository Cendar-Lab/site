import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/profile";

/**
 * Three access decisions are named separately, as documented by each vendor:
 * model training, search indexing and a fetch a person asked for.
 * The current policy allows all three. Naming the agents is documentation of that
 * decision, not a change to it: `User-agent: *` already covered every agent below.
 * See /blog/which-ai-crawlers-should-you-allow for the reasoning and sources.
 */
const trainingAgents = ["GPTBot", "ClaudeBot", "CCBot", "Google-Extended", "Applebot-Extended"];
const answeringAgents = ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"];
const userInitiatedAgents = ["ChatGPT-User", "Claude-User", "Perplexity-User"];

export default function robots(): MetadataRoute.Robots {
  const isProd = process.env.LOCAL_PREVIEW !== "true" && siteUrl.startsWith("https://");
  // `/api/` stays out of every group: it is a write surface, not content.
  const rule = (userAgent: string | string[]) => ({
    userAgent,
    allow: isProd ? "/" : undefined,
    disallow: isProd ? ["/api/"] : "/",
  });

  return {
    rules: [rule("*"), rule(trainingAgents), rule(answeringAgents), rule(userInitiatedAgents)],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
