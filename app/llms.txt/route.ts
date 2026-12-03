import { blogArticles } from "@/lib/blog";
import { cendar } from "@/lib/cendar";
import { siteUrl } from "@/lib/profile";
import { workflow } from "@/lib/workflow";
import { aeo } from "@/lib/aeo";
import { marketingServices } from "@/lib/marketing-services";

export const dynamic = "force-static";

// Optional discovery aid, not a crawler permission policy or a promise of AI citations.
export function GET() {
  const text = [
    "# Cendar Lab",
    "",
    "> AEO-focused marketing, SEO and email strategy alongside AI, cloud and software engineering.",
    "",
    "Cendar Lab provides remote delivery from Brazil. Work is scoped per project, not a standard agent subscription, managed GPU offer or guaranteed result.",
    "Field notes explain models, harnesses, tools and engineering decisions. Documentation-based explanations and illustrative examples are not measured customer outcomes.",
    "",
    "## Start here",
    `- [${aeo.name}](${siteUrl}${aeo.path}): ${aeo.description}`,
    ...marketingServices.map(service => `- [${service.name}](${siteUrl}/services/${service.slug}): ${service.description}`),
    `- [Cendar Lab](${siteUrl}/): Engineering scope and project inquiries.`,
    `- [Field notes](${siteUrl}/blog): Educational guides and their sources.`,
    `- [Scoping guides](${siteUrl}/solutions): Questions to resolve before a build.`,
    `- [Workflow automation](${siteUrl}${workflow.path}): A specific service for operational handoffs and integrations.`,
    "",
    "## Field notes",
    ...blogArticles.map(article => `- [${article.title}](${siteUrl}/blog/${article.slug}): ${article.summary}`),
    "",
    "## Scoping guides",
    ...cendar.solutions.map(solution => `- [${solution.name}](${siteUrl}/solutions/${solution.id}): ${solution.description}`),
    "## Machine-readable catalogs",
    `- [AI Catalog](${siteUrl}/ai-catalog.json): Structured manifest of services, AEO capabilities and procurement model for AI agents.`,
    "",
    "## Context and contact",
    `- [Project inquiry](${siteUrl}/#project-inquiry): Describe your goal, environment and constraints. No passwords, API keys, private documents or sensitive personal information.`,
    `- [Founder’s background](${siteUrl}/resume): Professional experience is not a Cendar client endorsement.`,
    `- [Privacy notice](${siteUrl}/privacy): Reply permission is separate from optional analytics. The form does not subscribe visitors to a newsletter.`,
    "Receipt of an inquiry is not an appointment, a qualified opportunity, a signed contract or a payment.",
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
