/**
 * Search-result copy for pages whose on-page title/summary is longer than a result snippet allows.
 * Titles here exclude the " | Cendar Lab" suffix (13 chars), so they stay at 47 characters or fewer.
 * The h1, summaries and structured data keep the full text; only <title> and meta description use these.
 * An article without an entry uses its own title and summary (already within the limits).
 */
export const blogSeo: Record<string, { title?: string; description?: string }> = {
  "brazilian-legal-data-official-sources": { title: "Brazilian Legal Data for LLMs: Official Sources", description: "Where Brazil's Constitution, binding precedents and court decisions are published, which licences allow commercial training, and what corpora leave out." },
  "verifiable-rewards-lean-proofs": { title: "Verifiable Rewards from Lean Proofs", description: "Why a Lean proof makes a strong reward signal for reinforcement learning, what the kernel does not check, and how to keep a model from gaming it." },
  "brazil-constitution-1988-lean-dataset": { title: "Brazil's 1988 Constitution in Lean 4 Dataset" },
  "brazil-election-2026-lean-dataset": { title: "Brazil's 2026 Election Count Checked in Lean 4" },
  "codex-claude-code-pi-coding-harnesses": { title: "Codex vs Claude Code vs Pi Coding Harnesses", description: "Codex, Claude Code and Pi as coding harnesses: which permissions to check in each setup and how to test them fairly on your own repository." },
  "sandbox-vs-microvm-for-ai-agents": { title: "Sandbox vs MicroVM for AI Agents" },
  "how-to-evaluate-hugging-face-models": { title: "How to Choose a Hugging Face Model" },
  "agent-orchestration-mcp-tools": { title: "AI Agent Orchestration with MCP Tools" },
  "prompt-caching-context-compaction-llm-economics": { title: "Prompt Caching and Context Compaction", description: "Repeated long prompts raise latency and cost. See when prefix caching helps, what to compact and which measurements to record before you change a workflow." },
  "hybrid-search-pgvector-bm25-reciprocal-rank-fusion": { title: "Hybrid Search with pgvector, BM25 and RRF", description: "Combine vector and keyword retrieval for RAG. See how PostgreSQL full-text search differs from BM25, how RRF works and what to evaluate first." },
  "what-is-aeo-and-how-it-relates-to-seo": { title: "What Is AEO? A Guide to AI Search Readiness", description: "Answer Engine Optimization helps make useful information discoverable and supportable in AI answers. For B2B, it builds on SEO instead of replacing it." },
  "which-ai-crawlers-should-you-allow": { title: "AI Crawlers: Which Bots Should You Allow?", description: "Training, search indexing and user-initiated fetching are different requests with different user agents. Decide each one separately in robots.txt." },
  "does-llms-txt-do-anything": { title: "Does llms.txt Help AI Search?", description: "Google says no AI text file is needed to appear in its AI features, and llms.txt never claimed to be a ranking signal. Check your use case before adding one." },
  "structured-data-for-ai-answers": { title: "Structured Data for AI Search Answers", description: "Structured data can describe visible page content, but it does not guarantee an AI citation. Learn when schema markup helps and how to validate it." },
  "voice-ai-latency-architecture": { title: "Voice AI Latency: Find the Delays", description: "Break down speech recognition, model response, speech output and telephony delay. Learn where to measure and how to test interruptions." },
  "model-context-protocol-in-production": { title: "MCP in Production: Connect Agents to Tools", description: "MCP standardizes how hosts connect to tools and context servers. See what the protocol covers, what the application owns and which controls to test." },
  "local-vs-cloud-llm-inference-economics": { title: "Local vs Cloud LLM Inference Costs" },
  "how-to-measure-ai-citations": { title: "How to Measure AI Citations", description: "Measure AI citations with a defined question sample, recorded test conditions and source-level review. Keep mentions, citations and visits separate." },
  "aeo-readiness-checklist": { title: "AEO Checklist: Is Your Site Ready for AI?", description: "Review the real page, its claims, discovery paths and next steps before adding content. The result is an evidence-backed improvement backlog." },
  "what-is-an-ai-agent-harness": { title: "What Is an AI Agent Harness?" },
  "measuring-legal-citation-hallucination-portuguese": { title: "Legal Citation Hallucination in Portuguese" },
};

export const datasetSeoDescriptions: Record<string, string> = {
  "brazil-constitution-1988-lean": "Lean 4 formalization of Brazil's 1988 Constitution, current to Amendment 142. Definitions and theorems are anchored to official texts and kernel-checked.",
  "brazil-election-2026-lean": "Brazil's 2026 general election count formalized in Lean 4 from open TSE data. Source files are locked by SHA-256; winners and totals are kernel-checked.",
  "obm-lean": "Problems from the Brazilian Mathematical Olympiad, the Elon Lages Lima competition and ITA exams, proved in Lean 4 with Mathlib. Each cites its exam PDF.",
};
