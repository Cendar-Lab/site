"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import styles from "./public-site.module.css";

interface AuditCheck {
  id: string;
  category: "Entity Graph" | "AI Crawlers" | "LLMs.txt" | "Content Density" | "Schema Integrity";
  title: string;
  status: "pass" | "warn" | "fail";
  score: number;
  weight: number;
  details: string;
  recommendation: string;
}

const SAMPLE_PROFILES = {
  highReadiness: {
    label: "Cendar Lab (High Readiness Example)",
    url: "https://cendarlab.com",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <title>AEO Services & AI Engineering — Cendar Lab</title>
  <meta name="description" content="AEO-led marketing backed by engineering. We help B2B teams build verifiable presence in AI response engines.">
  <link rel="canonical" href="https://cendarlab.com">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://cendarlab.com/#organization",
        "name": "Cendar Lab",
        "url": "https://cendarlab.com",
        "sameAs": ["https://github.com/Cendar-Lab"]
      },
      {
        "@type": "WebSite",
        "@id": "https://cendarlab.com/#website",
        "url": "https://cendarlab.com",
        "name": "Cendar Lab",
        "publisher": { "@id": "https://cendarlab.com/#organization" }
      }
    ]
  }
  </script>
</head>
<body>
  <main>
    <h1>AEO Services for B2B Websites</h1>
    <p>Answer Engine Optimization (AEO) aligns your technical documentation and service descriptions with the extraction pipelines of modern conversational engines.</p>
  </main>
</body>
</html>`,
    robots: `User-agent: *
Allow: /
Disallow: /crm/
Disallow: /api/

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: https://cendarlab.com/sitemap.xml`,
    hasLlmsTxt: true,
  },
  typicalCorporate: {
    label: "Typical B2B Site (Missing AEO Essentials)",
    url: "https://example-saas-corporate.com",
    html: `<!DOCTYPE html>
<html>
<head>
  <title>Welcome to the Future of Enterprise Synergy</title>
  <meta name="description" content="We empower next-generation paradigm shifts across holistic ecosystems.">
  <!-- Missing Canonical Tag -->
  <!-- Missing Schema.org JSON-LD -->
</head>
<body>
  <div>
    <h2>Our Amazing Platform</h2>
    <div>Click here to book a demo with our representative.</div>
  </div>
</body>
</html>`,
    robots: `User-agent: *
Disallow: /admin/
Disallow: /tmp/`,
    hasLlmsTxt: false,
  },
  crawlerBlocked: {
    label: "Accidental AI Crawler Lockdown",
    url: "https://legacy-site-blocked.org",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <title>Engineering Research Portal</title>
  <link rel="canonical" href="https://legacy-site-blocked.org">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "AggregateRating",
    "ratingValue": "5.0",
    "reviewCount": "1000"
  }
  </script>
</head>
<body>
  <h1>Technical Documentation</h1>
  <p>Our research papers cover distributed consensus.</p>
</body>
</html>`,
    robots: `User-agent: *
Disallow: /

User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /`,
    hasLlmsTxt: false,
  },
};

export function AeoAnalyzer() {
  const [activeProfile, setActiveProfile] = useState<keyof typeof SAMPLE_PROFILES>("highReadiness");
  const [customHtml, setCustomHtml] = useState(SAMPLE_PROFILES.highReadiness.html);
  const [customRobots, setCustomRobots] = useState(SAMPLE_PROFILES.highReadiness.robots);
  const [hasLlmsTxt, setHasLlmsTxt] = useState(SAMPLE_PROFILES.highReadiness.hasLlmsTxt);
  const [targetUrl, setTargetUrl] = useState(SAMPLE_PROFILES.highReadiness.url);
  const [copied, setCopied] = useState(false);
  const [badgeCopied, setBadgeCopied] = useState(false);

  function loadProfile(key: keyof typeof SAMPLE_PROFILES) {
    setActiveProfile(key);
    setTargetUrl(SAMPLE_PROFILES[key].url);
    setCustomHtml(SAMPLE_PROFILES[key].html);
    setCustomRobots(SAMPLE_PROFILES[key].robots);
    setHasLlmsTxt(SAMPLE_PROFILES[key].hasLlmsTxt);
  }

  const analysis = useMemo(() => {
    const checks: AuditCheck[] = [];

    // 1. Schema.org Entity Graph
    const hasJsonLd = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>/i.test(customHtml);
    const hasCanonicalAtId = /"@id"\s*:\s*["'][^"']+#(organization|website|company)["']/i.test(customHtml);
    const hasGraphArray = /"@graph"\s*:\s*\[/i.test(customHtml);

    if (hasJsonLd && hasCanonicalAtId) {
      checks.push({
        id: "entity-graph",
        category: "Entity Graph",
        title: "Canonical Entity Resolution (@id Graph)",
        status: "pass",
        score: 100,
        weight: 25,
        details: "Stable @id detected. The entity graph explicitly disambiguates the organization from isolated page nodes.",
        recommendation: "Preserve the single @id root across all brand pages so AI engines attribute all content to one entity.",
      });
    } else if (hasJsonLd) {
      checks.push({
        id: "entity-graph",
        category: "Entity Graph",
        title: "Disconnected Schema Entities",
        status: "warn",
        score: 50,
        weight: 25,
        details: "JSON-LD is present, but lacks stable '@id' URI anchors linking to a root Organization node.",
        recommendation: "Wrap entities inside an '@graph' array and link articles and services to your root Organization @id.",
      });
    } else {
      checks.push({
        id: "entity-graph",
        category: "Entity Graph",
        title: "Missing Schema.org Structured Data",
        status: "fail",
        score: 0,
        weight: 25,
        details: "No application/ld+json metadata found. Response engines cannot verify organizational identity or relationships.",
        recommendation: "Implement JSON-LD with Organization, WebSite, and BreadcrumbList schemas.",
      });
    }

    // 2. AI Crawlers in Robots.txt
    const robotsLower = customRobots.toLowerCase();
    const blocksAll = /user-agent:\s*\*\s*\n\s*disallow:\s*\/\s*($|\n)/i.test(customRobots);
    const blocksGpt = /user-agent:\s*gptbot\s*\n\s*disallow:\s*\/\s*($|\n)/i.test(customRobots);
    const blocksClaude = /user-agent:\s*claudebot\s*\n\s*disallow:\s*\/\s*($|\n)/i.test(customRobots);
    const allowsGpt = /user-agent:\s*gptbot\s*\n\s*allow:\s*\//i.test(customRobots);

    if (blocksAll || blocksGpt || blocksClaude) {
      checks.push({
        id: "ai-crawlers",
        category: "AI Crawlers",
        title: "AI Response Bot Crawl Lockout",
        status: "fail",
        score: 10,
        weight: 25,
        details: "Robots.txt explicitly blocks major search or answer engine crawlers (GPTBot, ClaudeBot, or root *).",
        recommendation: "Separate search crawlers (e.g. OAI-SearchBot, Claude-SearchBot) from training scrapers if privacy is required.",
      });
    } else if (allowsGpt || (!blocksGpt && !blocksAll)) {
      checks.push({
        id: "ai-crawlers",
        category: "AI Crawlers",
        title: "AI Crawler Accessibility",
        status: "pass",
        score: 100,
        weight: 25,
        details: "Answer engine bots have explicit or inherited permission to crawl public indexable documents.",
        recommendation: "Keep crawler directives audited whenever updating edge or firewall security configurations.",
      });
    } else {
      checks.push({
        id: "ai-crawlers",
        category: "AI Crawlers",
        title: "Ambiguous Crawler Configuration",
        status: "warn",
        score: 60,
        weight: 25,
        details: "Wildcard * is present without explicit directives for modern AI search bots.",
        recommendation: "Explicitly declare rules for GPTBot, ClaudeBot, and PerplexityBot to prevent crawler divergence.",
      });
    }

    // 3. LLMs.txt Discovery
    if (hasLlmsTxt) {
      checks.push({
        id: "llms-txt",
        category: "LLMs.txt",
        title: "Machine-Readable Context Layer (/llms.txt)",
        status: "pass",
        score: 100,
        weight: 15,
        details: "The site provides a standardized /llms.txt directory structuring core documentation and service offerings.",
        recommendation: "Derive /llms.txt automatically from sitemap and CMS sources at build time to prevent stale claims.",
      });
    } else {
      checks.push({
        id: "llms-txt",
        category: "LLMs.txt",
        title: "No /llms.txt File Detected",
        status: "warn",
        score: 40,
        weight: 15,
        details: "Autonomous agents must crawl the entire DOM rather than reading a lightweight, token-efficient summary file.",
        recommendation: "Publish a static /llms.txt following the open standard with curated links to your best technical assets.",
      });
    }

    // 4. Content Density & Direct Answer Formatting
    const hasH1 = /<h1\b[^>]*>.*?<\/h1>/is.test(customHtml);
    const hasDescription = /<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']{30,}["']/i.test(customHtml);
    const hasLang = /<html\b[^>]*lang=["'][a-z]{2}(-[A-Z]{2})?["']/i.test(customHtml);

    if (hasH1 && hasDescription && hasLang) {
      checks.push({
        id: "content-density",
        category: "Content Density",
        title: "Clean Document Structure & Direct Answers",
        status: "pass",
        score: 100,
        weight: 20,
        details: "Valid lang attribute, single clean H1 landmark, and concise meta description with > 30 characters.",
        recommendation: "Ensure the first 200 characters under the H1 directly answer the core user query without marketing fluff.",
      });
    } else {
      checks.push({
        id: "content-density",
        category: "Content Density",
        title: "Structural Extraction Deficiencies",
        status: "warn",
        score: 50,
        weight: 20,
        details: "Missing lang tag, missing/multiple H1 tags, or vague meta description degrades deterministic RAG extraction.",
        recommendation: "Ensure each public page contains exactly one H1, an explicit html lang attribute, and an informative description.",
      });
    }

    // 5. Schema-to-DOM Verification (Ghost Markup Detection)
    const hasFakeRating = /AggregateRating/i.test(customHtml) && !/review|star|rating|voto|estrelas/i.test(customHtml.replace(/<script[\s\S]*?<\/script>/gi, ""));
    if (hasFakeRating) {
      checks.push({
        id: "schema-integrity",
        category: "Schema Integrity",
        title: "Ghost Schema Discrepancy (Policy Risk)",
        status: "fail",
        score: 0,
        weight: 15,
        details: "Schema declares AggregateRating, but visible body HTML contains no human-readable reviews. Risks manual action.",
        recommendation: "Never declare ratings or FAQs in JSON-LD that do not appear word-for-word in user-visible HTML.",
      });
    } else {
      checks.push({
        id: "schema-integrity",
        category: "Schema Integrity",
        title: "Visible Content and Schema Fidelity",
        status: "pass",
        score: 100,
        weight: 15,
        details: "No unverified ghost schema or hidden review assertions detected in JSON-LD.",
        recommendation: "Audit schema against visible text whenever copywriters update product features or pricing.",
      });
    }

    // Overall Score Calculation
    const totalWeight = checks.reduce((sum, c) => sum + c.weight, 0);
    const weightedScore = Math.round(checks.reduce((sum, c) => sum + c.score * (c.weight / totalWeight), 0));

    return {
      checks,
      score: weightedScore,
      grade: weightedScore >= 85 ? "Agent-Ready" : weightedScore >= 55 ? "Needs Remediation" : "Crawl-Blocked / At Risk",
      gradeColor: weightedScore >= 85 ? "#16a34a" : weightedScore >= 55 ? "#d97706" : "#dc2626",
    };
  }, [customHtml, customRobots, hasLlmsTxt]);

  function copyMarkdownReport() {
    const md = `# Cendar Lab — AEO & Agent Readiness Audit Report
Target URL: ${targetUrl}
Date: ${new Date().toISOString().split("T")[0]}
Overall Score: ${analysis.score}/100 (${analysis.grade})

## Audit Findings Breakdown:
${analysis.checks
  .map(
    (c) => `### [${c.status.toUpperCase()}] ${c.title} (${c.category})
- Score: ${c.score}/100
- Details: ${c.details}
- Actionable Fix: ${c.recommendation}
`
  )
  .join("\n")}

Report generated by Cendar Lab Free AEO Analyzer (https://cendarlab.com/tools/aeo-checker).`;

    navigator.clipboard.writeText(md).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  function copyBadgeMarkdown() {
    const safeGrade = analysis.score >= 85 ? "A" : analysis.score >= 70 ? "B" : analysis.score >= 50 ? "C" : "D";
    const origin = typeof window !== "undefined" ? window.location.origin : "https://cendarlab.com";
    const badgeMarkdown = `[![AEO Ready](${origin}/api/badge/aeo?score=${analysis.score}&grade=${safeGrade})](${origin}/tools/aeo-checker)`;
    navigator.clipboard.writeText(badgeMarkdown).then(() => {
      setBadgeCopied(true);
      setTimeout(() => setBadgeCopied(false), 2500);
    });
  }

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "20px 0" }}>
      {/* Sample Selector */}
      <div style={{ marginBottom: 24 }}>
        <p className={styles.eyebrow} style={{ marginBottom: 10 }}>QUICK PRESETS</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {(Object.keys(SAMPLE_PROFILES) as (keyof typeof SAMPLE_PROFILES)[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => loadProfile(key)}
              style={{
                padding: "8px 14px",
                fontSize: 13,
                fontWeight: 600,
                borderRadius: 6,
                border: "1px solid",
                borderColor: activeProfile === key ? "var(--panel-ink)" : "var(--line)",
                background: activeProfile === key ? "var(--paper)" : "var(--color-surface)",
                cursor: "pointer",
              }}
            >
              {SAMPLE_PROFILES[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs Form */}
      <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 12, padding: 24, marginBottom: 32 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 16, marginBottom: 16, alignItems: "center" }}>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4, color: "var(--color-ink)" }}>
              Target Domain or URL
            </label>
            <input
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 6, border: "1px solid var(--node-line)", fontSize: 14, fontFamily: "monospace" }}
            />
          </div>
          <div style={{ paddingTop: 20 }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={hasLlmsTxt}
                onChange={(e) => setHasLlmsTxt(e.target.checked)}
                style={{ width: 16, height: 16 }}
              />
              Has /llms.txt published
            </label>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>
              HTML Snippet / Head Markup
            </label>
            <textarea
              rows={8}
              value={customHtml}
              onChange={(e) => setCustomHtml(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--node-line)", fontSize: 12, fontFamily: "monospace", resize: "vertical" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>
              Robots.txt Directives
            </label>
            <textarea
              rows={8}
              value={customRobots}
              onChange={(e) => setCustomRobots(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--node-line)", fontSize: 12, fontFamily: "monospace", resize: "vertical" }}
            />
          </div>
        </div>
      </div>

      {/* Score Dashboard Card */}
      <div style={{ background: "var(--panel-ink)", color: "var(--panel-text)", borderRadius: 16, padding: "28px 32px", marginBottom: 32, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 24 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, color: "var(--panel-muted)", textTransform: "uppercase" }}>
            Cendar Agent Readiness Score
          </span>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 8 }}>
            <span style={{ font: "700 56px/1 Georgia, serif", color: "#f7f8f4" }}>{analysis.score}</span>
            <span style={{ fontSize: 22, color: "var(--panel-muted)" }}>/ 100</span>
            <span style={{ marginLeft: 16, padding: "4px 12px", borderRadius: 20, fontSize: 13, fontWeight: 700, background: analysis.gradeColor, color: "#fff" }}>
              {analysis.grade}
            </span>
          </div>
          <p style={{ fontSize: 14, color: "var(--panel-muted)", marginTop: 8, maxWidth: 500 }}>
            Audit evaluated across 5 deterministic AEO dimensions: Schema Entity Graph, AI Search Crawler Directives, LLMs.txt, Extraction Density, and Visible Schema Fidelity.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button
            type="button"
            onClick={copyMarkdownReport}
            style={{
              padding: "12px 20px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              border: "1px solid var(--panel-muted)",
              background: "transparent",
              color: "#f7f8f4",
              cursor: "pointer",
            }}
          >
            {copied ? "✓ Report Copied to Clipboard" : "Export Markdown Report"}
          </button>
          <button
            type="button"
            onClick={copyBadgeMarkdown}
            style={{
              padding: "12px 20px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              border: "1px solid #059669",
              background: "rgba(5, 150, 105, 0.2)",
              color: "#6ee7b7",
              cursor: "pointer",
            }}
          >
            {badgeCopied ? "✓ Badge Markdown Copied!" : "Embed AEO Badge (Markdown)"}
          </button>
          <Link
            href="/services/aeo"
            style={{
              padding: "12px 20px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              background: "#f7f8f4",
              color: "var(--panel-ink)",
              textAlign: "center",
              textDecoration: "none",
            }}
          >
            Discuss Custom AEO Strategy →
          </Link>
        </div>
      </div>

      {/* Diagnostic Checks List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h2 style={{ font: "400 24px Georgia, serif", margin: "16px 0 8px" }}>Detailed AEO Audit Breakdown</h2>
        {analysis.checks.map((check) => {
          const badgeBg = check.status === "pass" ? "#dcfce7" : check.status === "warn" ? "#fef3c7" : "#fee2e2";
          const badgeColor = check.status === "pass" ? "#166534" : check.status === "warn" ? "#92400e" : "#991b1b";
          const statusIcon = check.status === "pass" ? "✓" : check.status === "warn" ? "!" : "✕";

          return (
            <div
              key={check.id}
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--line)",
                borderRadius: 10,
                padding: "20px 24px",
                display: "grid",
                gridTemplateColumns: "auto 1fr",
                gap: 18,
                alignItems: "start",
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: badgeBg,
                  color: badgeColor,
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 900,
                  fontSize: 15,
                  marginTop: 2,
                }}
              >
                {statusIcon}
              </div>
              <div>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "var(--color-muted)" }}>
                    {check.category}
                  </span>
                  <span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700, background: badgeBg, color: badgeColor }}>
                    {check.status.toUpperCase()} ({check.score}/100)
                  </span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, margin: "2px 0 6px", color: "var(--color-ink)" }}>
                  {check.title}
                </h3>
                <p style={{ fontSize: 14, color: "var(--color-ink)", lineHeight: 1.5, margin: "0 0 8px" }}>
                  {check.details}
                </p>
                <div style={{ fontSize: 13, background: "var(--paper)", padding: "8px 12px", borderRadius: 6, color: "var(--panel-ink)" }}>
                  <strong>Actionable Fix:</strong> {check.recommendation}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
