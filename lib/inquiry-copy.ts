// Presentation copy only. A service slug is never added to the inquiry payload.
export type InquiryEntryPoint = "home" | "workflow" | "blog";
export type InquiryCopy = { label: string; help: string; example: string };

export const defaultInquiryCopy: InquiryCopy = {
  label: "What would you like to build or improve?",
  help: "Share the goal, environment and constraints. AEO, SEO, email marketing, AI, cloud and software questions are welcome.",
  example: "“We want clearer answers about our services in search and AI discovery. Where should we improve our content and technical setup first?”",
};

export const workflowInquiryCopy: InquiryCopy = {
  label: "What do you copy, chase, or check manually?",
  help: "For example: A signed deal in our CRM needs a project, an owner, and an onboarding checklist.",
  example: "“We copy each won deal into a project sheet, then email the delivery team. Can we connect those steps?”",
};

// Explicit allowlist of the AEO page and the slugs in marketing-services.ts.
export const serviceInquiryCopy = {
  aeo: {
    label: "What would you like to examine in your AEO audit?",
    help: "Share a public website URL, buyer questions and pages you would like reviewed. Do not send credentials or customer records.",
    example: "“Our service pages answer common questions, but we need to review which claims and technical signals are clear to readers and AI discovery tools.”",
  },
  seo: {
    label: "Which SEO or site issue would you like to investigate?",
    help: "Share a public website URL, the pages or templates involved and any access or content constraints.",
    example: "“Our product pages are difficult to navigate from related guides. Can we review internal links and page purpose before changing templates?”",
  },
  "email-marketing": {
    label: "What should your email program help readers do next?",
    help: "Describe the audience, existing permission process and messages you want to plan. This inquiry does not subscribe you to marketing email.",
    example: "“We have voluntary subscribers but no welcome journey. Can we map useful messages and how readers can leave the list?”",
  },
  "voice-ai-systems": {
    label: "What should a caller be able to do in your voice workflow?",
    help: "Describe the call scenario, existing telephony and when a person should take over. Avoid sending recordings or caller data.",
    example: "“Our support line handles appointment questions. Can we scope a voice flow with a clear transfer to a person?”",
  },
  "ai-workload-infrastructure": {
    label: "What AI workload are you planning or reviewing?",
    help: "Describe model usage, traffic pattern, response-time needs and operating constraints. No private prompts or access details needed.",
    example: "“We use a model API and want to compare its cost and latency with a dedicated option under our actual traffic pattern.”",
  },
  "autonomous-sre-agents": {
    label: "Which incident investigation step needs support?",
    help: "Describe the alerts, read-only evidence sources and approval boundaries. Do not send logs, tokens or incident records.",
    example: "“Our on-call team checks several dashboards for the same alert. Can we scope a read-only investigation and human review step?”",
  },
} satisfies Record<string, InquiryCopy>;

export function getInquiryCopy(entryPoint: InquiryEntryPoint = "home", serviceSlug?: string): InquiryCopy {
  if (entryPoint === "workflow") return workflowInquiryCopy;
  if (entryPoint !== "home" || !serviceSlug || !Object.prototype.hasOwnProperty.call(serviceInquiryCopy, serviceSlug)) return defaultInquiryCopy;
  return serviceInquiryCopy[serviceSlug as keyof typeof serviceInquiryCopy];
}
