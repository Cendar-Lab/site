import type { NextConfig } from "next";
const config: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: process.cwd(),
  outputFileTracingExcludes: { "/*": ["./.env*", "./.local-data/**/*", "./tests/**/*", "./scripts/**/*", "./integration/**/*", "./test-results/**/*", "./playwright-report/**/*"] },
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  experimental: {
    globalNotFound: true,
    optimizePackageImports: ["@google/model-viewer"],
  },
  async redirects() {
    return [
      { source: "/tools/agent-readiness", destination: "/blog/aeo-readiness-checklist", permanent: true },
      { source: "/tools/aeo-checker", destination: "/blog/aeo-readiness-checklist", permanent: true },
      // Marketing and automation services retired on 2026-12-15: the site now covers datasets and domain agents.
      ...["workflow-automation", "voice-ai-systems", "ai-workload-infrastructure", "autonomous-sre-agents", "precision-rag"]
        .map(slug => ({ source: `/services/${slug}`, destination: "/agents", permanent: true })),
      { source: "/services/:slug*", destination: "/", permanent: true },
      { source: "/solutions/:slug*", destination: "/agents", permanent: true },
      { source: "/solutions", destination: "/agents", permanent: true },
      ...["how-to-scope-a-crm-integration", "native-connector-vs-custom-integration", "client-onboarding-automation-human-review",
        "how-dental-clinic-booked-43-appointments-ai-receptionist", "ai-chatbots-vs-autonomous-agents-small-business-2026",
        "15-minute-lead-follow-up-rule-contractors-service-pros",
      ].map(slug => ({ source: `/blog/${slug}`, destination: "/blog", permanent: true })),
      // Onda 5 (15/12/2026): artigos fora de foco, cada um para o mais próximo que ficou.
      ...Object.entries({
        "aeo-vs-geo-vs-seo": "what-is-aeo-and-how-it-relates-to-seo",
        "overlapping-content-consolidation": "what-is-aeo-and-how-it-relates-to-seo",
        "ai-search-visibility-audit": "aeo-readiness-checklist",
        "search-console-and-ai-traffic": "how-to-measure-ai-citations",
        "who-owns-the-answer": "structured-data-for-ai-answers",
        "ai-model-updates-september-2026": "how-to-evaluate-hugging-face-models",
        "jev-typesafe-system-one-decision-model": "how-to-evaluate-hugging-face-models",
      }).map(([from, to]) => ({ source: `/blog/${from}`, destination: `/blog/${to}`, permanent: true })),
      // Endereços antigos que davam 404: cada um para o artigo atual sobre o mesmo assunto.
      ...Object.entries({
        "context-caching-llm-cost-reduction-guide": "prompt-caching-context-compaction-llm-economics",
        "mcp-protocol-multi-agent-mesh-architecture": "model-context-protocol-in-production",
        "vllm-production-optimization-guide-2026": "local-vs-cloud-llm-inference-economics",
        "private-vpc-ai-data-sovereignty": "local-vs-cloud-llm-inference-economics",
        "replace-gpt-4-with-a-fine-tuned-model": "local-vs-cloud-llm-inference-economics",
        "whisper-local-offline-vs-nuvem-transcricao": "local-vs-cloud-llm-inference-economics",
      }).map(([from, to]) => ({ source: `/blog/${from}`, destination: `/blog/${to}`, permanent: true })),
      // Demo removida em 03/12/2026 (métricas simuladas); a URL estava indexada.
      { source: "/prometheus", destination: "/", permanent: true },
      // Imagem de compartilhamento antiga, ainda pedida por buscadores.
      { source: "/opengraph-image", destination: "/social-card.png", permanent: true },
    ];
  },
  async headers() {
    // Nomes sem hash: aceite um dia em cache, nunca immutable. Não inclua páginas, APIs ou downloads.
    const media = [
      "/images/:path*\\.(png|jpg|webp|svg)",
      "/brand-elements/:path*\\.(png|webp|svg)",
      "/system-sculpture.glb", "/system-sculpture.webp",
      "/social-card.png", "/social-card.svg", "/favicon.ico", "/favicon.svg", "/agente/(constituicao|temas-stj)\\.json",
    ];
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
    ] }, ...media.map(source => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
    }))];
  }
};
export default config;
