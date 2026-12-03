import type { NextConfig } from "next";
const config: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: process.cwd(),
  outputFileTracingExcludes: { "/*": ["./.env*", "./.local-data/**/*", "./tests/**/*", "./integration/**/*", "./test-results/**/*", "./playwright-report/**/*", "./assets/**/*", "./docs/**/*"] },
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["@google/model-viewer"],
  },
  async redirects() {
    return [
      { source: "/tools/agent-readiness", destination: "/tools/aeo-checker", permanent: true },
      // Demo removida em 03/12/2026 (métricas simuladas); a URL estava indexada.
      { source: "/prometheus", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
    ] }];
  }
};
export default config;
