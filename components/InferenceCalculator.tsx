"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import styles from "./public-site.module.css";

interface ModelPreset {
  name: string;
  provider: string;
  inputPerMillion: number;
  outputPerMillion: number;
}

interface GpuClusterOption {
  id: string;
  name: string;
  vramTotalGb: number;
  monthlyCostUsd: number;
  maxRecommendedModelSize: string;
  approxTokensPerSecond: number;
}

const API_MODELS: Record<string, ModelPreset> = {
  "gpt-4o": {
    name: "GPT-4o (Frontier Model)",
    provider: "OpenAI",
    inputPerMillion: 2.5,
    outputPerMillion: 10.0,
  },
  "claude-3-5-sonnet": {
    name: "Claude 3.5 Sonnet",
    provider: "Anthropic",
    inputPerMillion: 3.0,
    outputPerMillion: 15.0,
  },
  "gpt-4o-mini": {
    name: "GPT-4o-mini (Lightweight)",
    provider: "OpenAI",
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
  },
  "claude-3-5-haiku": {
    name: "Claude 3.5 Haiku",
    provider: "Anthropic",
    inputPerMillion: 0.8,
    outputPerMillion: 4.0,
  },
};

const GPU_CLUSTERS: GpuClusterOption[] = [
  {
    id: "1x-l40s",
    name: "1x NVIDIA L40S (48GB GDDR6)",
    vramTotalGb: 48,
    monthlyCostUsd: 650,
    maxRecommendedModelSize: "Llama 3.1 8B / Mistral 7B (Unquantized or FP8)",
    approxTokensPerSecond: 120,
  },
  {
    id: "2x-l40s",
    name: "2x NVIDIA L40S (96GB GDDR6 — TP=2)",
    vramTotalGb: 96,
    monthlyCostUsd: 1250,
    maxRecommendedModelSize: "Llama 3.1 70B / Qwen 2.5 72B (AWQ / FP8)",
    approxTokensPerSecond: 180,
  },
  {
    id: "1x-h100",
    name: "1x NVIDIA H100 SXM5 (80GB HBM3)",
    vramTotalGb: 80,
    monthlyCostUsd: 2100,
    maxRecommendedModelSize: "Llama 3.1 70B (FP8 Native Tensor Core)",
    approxTokensPerSecond: 280,
  },
  {
    id: "2x-a100",
    name: "2x NVIDIA A100 (160GB HBM2e — TP=2)",
    vramTotalGb: 160,
    monthlyCostUsd: 2400,
    maxRecommendedModelSize: "Full Precision 70B or Multi-Tenant Small Fleets",
    approxTokensPerSecond: 220,
  },
];

const PRESET_VOLUMES = [
  { label: "10M Tokens", value: 10_000_000 },
  { label: "50M Tokens", value: 50_000_000 },
  { label: "150M Tokens", value: 150_000_000 },
  { label: "500M Tokens", value: 500_000_000 },
  { label: "1B Tokens", value: 1_000_000_000 },
  { label: "2.5B Tokens", value: 2_500_000_000 },
];

export function InferenceCalculator() {
  const [monthlyTokens, setMonthlyTokens] = useState<number>(500_000_000);
  const [selectedModel, setSelectedModel] = useState<string>("gpt-4o");
  const [selectedGpu, setSelectedGpu] = useState<string>("2x-l40s");
  const [inputRatio, setInputRatio] = useState<number>(75); // 75% input, 25% output
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const model = API_MODELS[selectedModel] ?? API_MODELS["gpt-4o"];
    const cluster = GPU_CLUSTERS.find((g) => g.id === selectedGpu) ?? GPU_CLUSTERS[1];

    const inputTokens = monthlyTokens * (inputRatio / 100);
    const outputTokens = monthlyTokens * ((100 - inputRatio) / 100);

    const apiCostInput = (inputTokens / 1_000_000) * model.inputPerMillion;
    const apiCostOutput = (outputTokens / 1_000_000) * model.outputPerMillion;
    const totalApiMonthlyCost = apiCostInput + apiCostOutput;

    // Dedicated Cluster Costs: Fixed rental + 10% egress/network buffer
    const dedicatedMonthlyCost = cluster.monthlyCostUsd * 1.1;

    const monthlySavings = totalApiMonthlyCost - dedicatedMonthlyCost;
    const annualSavings = monthlySavings * 12;
    const savingsPercent = totalApiMonthlyCost > 0 ? (monthlySavings / totalApiMonthlyCost) * 100 : 0;

    // Break-even crossover calculation in tokens
    const blendedCostPerMillion =
      ((inputRatio / 100) * model.inputPerMillion + ((100 - inputRatio) / 100) * model.outputPerMillion);
    const breakEvenTokens = blendedCostPerMillion > 0 ? (dedicatedMonthlyCost / blendedCostPerMillion) * 1_000_000 : 0;

    return {
      model,
      cluster,
      totalApiMonthlyCost,
      dedicatedMonthlyCost,
      monthlySavings,
      annualSavings,
      savingsPercent,
      breakEvenTokens,
      isDedicatedCheaper: monthlySavings > 0,
    };
  }, [monthlyTokens, selectedModel, selectedGpu, inputRatio]);

  function copyMarkdownSummary() {
    const md = `# Cendar Lab — AI Inference FinOps Calculator Report
Date: ${new Date().toISOString().split("T")[0]}
Monthly Token Volume: ${(monthlyTokens / 1_000_000).toFixed(1)} Million Tokens (${inputRatio}% Input / ${100 - inputRatio}% Output)
Benchmark Model: ${calc.model.name} (${calc.model.provider})
Hardware Cluster: ${calc.cluster.name}

## Financial Unit Economics:
- Estimated Cloud API Monthly Bill: $${calc.totalApiMonthlyCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
- Estimated Dedicated GPU Monthly Cost: $${calc.dedicatedMonthlyCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
- Monthly Gross Margin Difference: ${calc.isDedicatedCheaper ? `+$${calc.monthlySavings.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (Saved)` : `-$${Math.abs(calc.monthlySavings).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (API Cheaper)`}
- Projected Annual Net Impact: $${calc.annualSavings.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / year
- Break-Even Crossover Volume: ~${(calc.breakEvenTokens / 1_000_000).toFixed(1)} Million Tokens / month

Generated by Cendar Lab Inference Calculator (https://cendarlab.com/tools/inference-calculator).`;

    navigator.clipboard.writeText(md).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  return (
    <div style={{ maxWidth: 1050, margin: "0 auto", padding: "16px 0" }}>
      {/* Top Presets */}
      <div style={{ marginBottom: 28 }}>
        <p className={styles.eyebrow} style={{ marginBottom: 12 }}>SELECT ESTIMATED MONTHLY VOLUME</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {PRESET_VOLUMES.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => setMonthlyTokens(preset.value)}
              style={{
                padding: "8px 16px",
                fontSize: 13,
                fontWeight: 600,
                borderRadius: 6,
                border: "1px solid",
                borderColor: monthlyTokens === preset.value ? "var(--panel-ink)" : "var(--line)",
                background: monthlyTokens === preset.value ? "var(--paper)" : "var(--color-surface)",
                cursor: "pointer",
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Calculator Form */}
      <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, padding: "26px 28px", marginBottom: 36 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 24, marginBottom: 20 }}>
          {/* Left: Model & Ratio */}
          <div>
            <label htmlFor="inference-model" style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>
              Frontier Model Benchmark
            </label>
            <select
              id="inference-model"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 6, border: "1px solid var(--node-line)", fontSize: 14, background: "#fff", marginBottom: 16 }}
            >
              {Object.keys(API_MODELS).map((key) => (
                <option key={key} value={key}>
                  {API_MODELS[key].name} — ${API_MODELS[key].inputPerMillion}/M in, ${API_MODELS[key].outputPerMillion}/M out
                </option>
              ))}
            </select>

            <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>
              Prompt vs Completion Split: {inputRatio}% Input / {100 - inputRatio}% Output
            </label>
            <input
              type="range"
              min={50}
              max={95}
              step={5}
              value={inputRatio}
              onChange={(e) => setInputRatio(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>

          {/* Right: GPU Cluster Option */}
          <div>
            <label htmlFor="inference-gpu" style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>
              Dedicated Private GPU Node
            </label>
            <select
              id="inference-gpu"
              value={selectedGpu}
              onChange={(e) => setSelectedGpu(e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 6, border: "1px solid var(--node-line)", fontSize: 14, background: "#fff", marginBottom: 8 }}
            >
              {GPU_CLUSTERS.map((cluster) => (
                <option key={cluster.id} value={cluster.id}>
                  {cluster.name} (~${cluster.monthlyCostUsd}/mo)
                </option>
              ))}
            </select>
            <p style={{ fontSize: 12, color: "var(--color-muted)", margin: "4px 0 0", lineHeight: 1.4 }}>
              <strong>Hardware Fit:</strong> {calc.cluster.maxRecommendedModelSize}
            </p>
          </div>
        </div>

        {/* Custom Tokens Input Slider */}
        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Custom Monthly Token Count:</span>
            <span style={{ fontSize: 16, fontWeight: 800, fontFamily: "monospace" }}>
              {monthlyTokens.toLocaleString("en-US")} tokens / mo
            </span>
          </div>
          <input
            type="range"
            min={10_000_000}
            max={2_000_000_000}
            step={10_000_000}
            value={monthlyTokens}
            onChange={(e) => setMonthlyTokens(Number(e.target.value))}
            style={{ width: "100%" }}
          />
        </div>
      </div>

      {/* Financial Comparison Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 24, marginBottom: 32 }}>
        {/* Proprietary API Card */}
        <div style={{ background: "var(--color-surface)", border: "1px solid var(--line)", borderRadius: 14, padding: "24px 28px" }}>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.2, color: "var(--color-muted)", textTransform: "uppercase" }}>
            Cloud API Provider Invoice
          </span>
          <div style={{ font: "700 38px/1.2 Georgia, serif", color: "var(--color-ink)", margin: "12px 0 6px" }}>
            ${calc.totalApiMonthlyCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            <span style={{ fontSize: 14, fontWeight: 400, color: "var(--color-muted)" }}> / mo</span>
          </div>
          <p style={{ fontSize: 13, color: "var(--color-muted)", margin: 0 }}>
            Linear variable billing. Rates scale directly with usage. Subject to rate limits and data transit.
          </p>
        </div>

        {/* Dedicated GPU Card */}
        <div style={{ background: calc.isDedicatedCheaper ? "#f0fdf4" : "var(--color-surface)", border: `1px solid ${calc.isDedicatedCheaper ? "#86efac" : "var(--line)"}`, borderRadius: 14, padding: "24px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.2, color: calc.isDedicatedCheaper ? "#166534" : "var(--color-muted)", textTransform: "uppercase" }}>
              Dedicated Private Cluster (vLLM)
            </span>
            {calc.isDedicatedCheaper && (
              <span style={{ fontSize: 11, fontWeight: 800, padding: "3px 8px", borderRadius: 20, background: "#16a34a", color: "#fff" }}>
                {calc.savingsPercent.toFixed(0)}% SAVINGS
              </span>
            )}
          </div>
          <div style={{ font: "700 38px/1.2 Georgia, serif", color: calc.isDedicatedCheaper ? "#15803d" : "var(--color-ink)", margin: "12px 0 6px" }}>
            ${calc.dedicatedMonthlyCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            <span style={{ fontSize: 14, fontWeight: 400, color: "var(--color-muted)" }}> / mo</span>
          </div>
          <p style={{ fontSize: 13, color: calc.isDedicatedCheaper ? "#166534" : "var(--color-muted)", margin: 0 }}>
            Flat reserved compute cost. Zero-retention data privacy, zero API rate limits, and sub-millisecond network transit.
          </p>
        </div>
      </div>

      {/* Net Outcome Banner */}
      <div style={{ background: "var(--panel-ink)", color: "var(--panel-text)", borderRadius: 14, padding: "24px 30px", marginBottom: 36, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 20 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, color: "var(--panel-muted)", textTransform: "uppercase" }}>
            Strategic FinOps Verdict
          </span>
          <div style={{ fontSize: 20, fontWeight: 700, marginTop: 6 }}>
            {calc.isDedicatedCheaper
              ? `Projected Net Savings: $${calc.annualSavings.toLocaleString("en-US", { maximumFractionDigits: 0 })} / year`
              : `Cloud APIs are currently more economical for this token volume.`}
          </div>
          <p style={{ fontSize: 13, color: "var(--panel-muted)", margin: "4px 0 0" }}>
            Financial crossover occurs at approximately ~{(calc.breakEvenTokens / 1_000_000).toFixed(0)}M tokens/month.
          </p>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button
            type="button"
            onClick={copyMarkdownSummary}
            style={{
              padding: "10px 18px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              border: "1px solid var(--panel-muted)",
              background: "transparent",
              color: "#f7f8f4",
              cursor: "pointer",
            }}
          >
            {copied ? "✓ Copied Markdown Report" : "Copy FinOps Report"}
          </button>
          <Link
            href="/blog/local-vs-cloud-llm-inference-economics"
            style={{
              padding: "10px 18px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              background: "#f7f8f4",
              color: "var(--panel-ink)",
              textDecoration: "none",
            }}
          >
            Read In-Depth TCO Guide →
          </Link>
        </div>
      </div>
    </div>
  );
}
