import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/lib/profile";
import { PublicHeader, PublicFooter, publicStyles as s } from "@/components/public-site";
import { InferenceCalculator } from "@/components/InferenceCalculator";
import { jsonLd, breadcrumbs } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Free AI Inference & Token Cost Calculator",
  description:
    "Compare estimated API and dedicated GPU inference costs using your token volume and pricing assumptions. Crossover estimates depend on utilization, model choice, and operating costs.",
  alternates: { canonical: "/tools/inference-calculator" },
  openGraph: {
    title: "AI Inference & Token Cost Calculator | Cendar Lab",
    description:
      "Explore API versus dedicated GPU inference cost scenarios; estimates depend on pricing, utilization, and workload.",
    url: "/tools/inference-calculator",
    images: [{ url: "/images/blog/local-vs-cloud-llm-inference-economics.png", width: 1200, height: 630, alt: "Cendar Lab AI Inference FinOps Calculator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Inference & Token Cost Calculator | Cendar Lab",
    description:
      "Compare estimated API and GPU inference costs under your workload assumptions.",
    images: ["/images/blog/local-vs-cloud-llm-inference-economics.png"],
  },
};

export default function InferenceCalculatorPage() {
  const url = `${siteUrl}/tools/inference-calculator`;

  const toolSchema = {
    "@type": "WebApplication",
    "@id": `${url}#webapp`,
    name: "Cendar AI Inference & Token Cost Calculator",
    url,
    applicationCategory: "BusinessApplication",
    operatingSystem: "All",
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    description:
      "A scenario calculator comparing estimated API and dedicated GPU inference costs under selected assumptions, not a measured break-even threshold.",
    provider: { "@id": `${siteUrl}/#organization` },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <div className={s.shell}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd([
            toolSchema,
            breadcrumbs([["Tools", "/tools/inference-calculator"], ["Inference Calculator", "/tools/inference-calculator"]]),
          ]),
        }}
      />
      <PublicHeader inquiry="/services/ai-workload-infrastructure#project-inquiry" />
      <main id="main">
        {/* Breadcrumb Visual */}
        <nav aria-label="Breadcrumb" style={{ padding: "16px 0", fontSize: 12, color: "var(--color-muted)" }}>
          <Link href="/" style={{ color: "var(--color-muted)" }}>Home</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <Link href="/tools/aeo-checker" style={{ color: "var(--color-muted)" }}>Tools</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <span style={{ color: "var(--color-ink)", fontWeight: 600 }}>AI Inference Cost Calculator</span>
        </nav>

        {/* Hero Section */}
        <section style={{ padding: "24px 0 36px", maxWidth: 840 }}>
          <p className={s.eyebrow}>AI FINOPS &amp; INFRASTRUCTURE · INTERACTIVE CALCULATOR</p>
          <h1 style={{ font: "400 clamp(2rem, 4vw, 3.2rem)/1.1 Georgia, serif", letterSpacing: "-0.03em", margin: "16px 0" }}>
            AI Inference &amp; Token <em>Cost Calculator.</em>
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: "var(--color-ink)" }}>
            Compare estimated API and dedicated GPU inference costs for a workload you define. The simulated
            crossover changes with token mix, model capability, GPU utilization, pricing, and operating expenses.
          </p>
        </section>

        {/* Interactive Calculator Component */}
        <section style={{ margin: "16px 0 64px" }}>
          <InferenceCalculator />
        </section>

        {/* Educational Framework */}
        <section className={s.section} style={{ borderTop: "1px solid var(--line)", paddingTop: 48, paddingBottom: 64 }}>
          <div className={s.sectionIntro}>
            <p className={s.eyebrow}>UNIT ECONOMICS PRINCIPLES</p>
            <h2>Understanding the inference crossover</h2>
            <p>
              Compare costs at the same quality, latency, and availability targets. This calculator explores scenarios,
              not measured savings or a universal decision threshold.
            </p>
          </div>

          <div className={s.process}>
            <article className={s.card}>
              <h3>1. API Billing</h3>
              <p>
                API costs depend on input and output token rates, caching, and request mix. Forecast usage before
                comparing it with dedicated capacity; a cheaper model may not meet the same quality target.
              </p>
            </article>

            <article className={s.card}>
              <h3>2. Inference Throughput</h3>
              <p>
                Runtimes such as vLLM and TensorRT-LLM can batch requests, but throughput depends on the model,
                hardware, sequence lengths, and latency target. Benchmark your own workload before sizing GPUs.
              </p>
            </article>

            <article className={s.card}>
              <h3>3. Scenario Crossover</h3>
              <p>
                A simulated crossover depends on GPU utilization, hosting prices, staffing, and the API and model
                being compared. Test sensitivity to idle capacity and peak demand; there is no universal token cutoff.
              </p>
            </article>

            <article className={s.card}>
              <h3>4. Privacy and Operations</h3>
              <p>
                Dedicated infrastructure may offer more control over data handling, but retention, residency,
                security, and regulatory compliance require separate design and verification. This cost model cannot establish them.
              </p>
            </article>
          </div>

          <div style={{ marginTop: 40, textAlign: "center" }}>
            <Link className="button" href="/blog/local-vs-cloud-llm-inference-economics">
              Read the full 2,600+ word Inference FinOps architectural guide →
            </Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
