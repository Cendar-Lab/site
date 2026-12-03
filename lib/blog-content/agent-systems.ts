import type { BlogArticle } from "../blog";

const accessedAt = "2026-09-27";
const art = (slug: string, alt: string, caption: string) => ({
  src: `/images/blog/${slug}.svg`, socialSrc: `/images/blog/${slug}.png`,
  width: 1200, height: 630, alt, caption,
});

export const septemberModelUpdates: BlogArticle = {
  slug: "ai-model-updates-september-2026",
  title: "September 2026 AI Model Updates: Jev, GPT-6 Sol and Claude 5.1",
  summary: "A sourced briefing on Jev, GPT-6 Sol and Luna, and Claude Fable and Mythos 5.1, with practical checks before adopting a model.",
  category: "Model release notes", publishedAt: accessedAt, updatedAt: accessedAt,
  disclaimer: "Briefing based on provider announcements consulted September 27, 2026. Availability and prices may change. Cendar Lab has not run a head-to-head benchmark; provider performance claims are not independent results.",
  image: art("september-model-updates", "Three model release cards point to a common evaluation checklist for task fit, access, cost and observed quality.", "Original Cendar Lab illustration. Evaluate each release on your own task and deployment conditions."),
  relatedSlugs: ["jev-typesafe-system-one-decision-model", "codex-claude-code-pi-coding-harnesses", "how-to-evaluate-hugging-face-models"],
  sources: [
    { id: "typesafe", title: "TypeSafe AI — Introducing System One Models & Jev", url: "https://typesafe.ai/blog/introducing-system-one-models-and-jev", accessedAt, note: "Provider announcement dated September 15, 2026." },
    { id: "openai", title: "OpenAI — ChatGPT & Codex changelog", url: "https://learn.chatgpt.com/docs/changelog", accessedAt, note: "September 22, 2026 rollout entry for GPT-6 Sol and Luna in Codex and ChatGPT Work." },
    { id: "anthropic", title: "Anthropic — Introducing Claude Fable 5.1 and Claude Mythos 5.1", url: "https://www.anthropic.com/claude-fable-and-mythos-5-1", accessedAt, note: "Provider release announcement; availability and benchmark claims are reported as Anthropic's claims." },
  ],
  takeaways: [
    "Jev targets bounded decisions; the GPT-6 and Claude releases target broader assistant and agent tasks.",
    "A release announcement establishes what a provider offers, not how that model will perform in your workflow.",
    "Record the exact model, access tier, harness and evaluation set before comparing results.",
  ],
  sections: [
    { heading: "Jev: a narrower decision interface", paragraphs: [
      "TypeSafe AI announced Jev on September 15 as a System One model for questions about application state. The documented interface asks for typed Choice, Score or Noul answers instead of an open-ended document. That makes Jev a candidate for classification, routing or review decisions with known answer sets.",
      "The release includes provider claims about speed, calibration and price. Teams should check those claims on their own inputs and deployment route. A typed answer can simplify parsing, but a human-reviewed evaluation set and application-owned policy are still needed before an automatic action."
    ], sourceIds: ["typesafe"] },
    { heading: "GPT-6 Sol and Luna: new Codex choices", paragraphs: [
      "OpenAI's September 22 changelog says GPT-6 Sol and GPT-6 Luna are rolling out to Codex and ChatGPT Work. It positions Sol for complex coding and agentic workflows, and Luna for focused, high-volume tasks. Access depends on the user's plan, rollout and workspace settings.",
      "A useful comparison holds the repository, task, tools, permission settings and acceptance test constant. Track completed tasks, review effort, elapsed time and total cost. If a task needs a different harness or tool policy, document that change rather than attributing the whole result to the model."
    ], sourceIds: ["openai"] },
    { heading: "Claude Fable and Mythos 5.1: access and safeguards matter", paragraphs: [
      "Anthropic introduced Claude Fable 5.1 and Claude Mythos 5.1 as variants of the same underlying model with different safeguards and access. The announcement presents Fable for general availability and Mythos through a more restricted access route. Its performance charts and customer examples are provider evidence, not a Cendar Lab benchmark.",
      "For a coding workflow, compare the model with the actual Claude Code configuration used by your team. Include tool permissions, context, test execution, review and any time spent correcting a plausible but wrong change. Confirm the specific model and access path before planning a migration."
    ], sourceIds: ["anthropic"] },
    { heading: "A release checklist that survives the next announcement", paragraphs: [
      "Start with one production-like task set and a baseline. Write down the acceptance criteria before running candidates. For structured decisions, measure errors by class and confidence calibration. For coding agents, review the final diff and tests. For both, record latency, failed calls, retries, cost and the exact release identifier.",
      "Revisit the provider's release and pricing pages when a decision is made. Model availability can vary by plan and region, and names alone do not guarantee a stable configuration. Publish an update to this briefing when a source changes materially, with the review date visible to readers."
    ], sourceIds: ["typesafe", "openai", "anthropic"] },
  ],
};

export const jevDecisionModel: BlogArticle = {
  slug: "jev-typesafe-system-one-decision-model",
  title: "Jev by TypeSafe AI: Where a Typed Decision Model Fits",
  summary: "TypeSafe AI introduced Jev on September 15, 2026. Here is what its Choice, Score and Noul outputs can do, and what still needs evaluation before automation.",
  category: "Model release notes", publishedAt: accessedAt, updatedAt: accessedAt,
  disclaimer: "Release briefing based on TypeSafe AI's own announcement and documentation, consulted September 27, 2026. Cendar Lab has not benchmarked Jev or verified the vendor's latency, calibration or price claims independently.",
  image: art("jev-decision-model", "Diagram: application state flows to three typed Jev questions, then to a code-owned decision gate.", "Original Cendar Lab diagram. Typed answers inform a decision; application code still owns the action."),
  relatedSlugs: ["what-is-an-ai-agent-harness", "agent-orchestration-mcp-tools", "model-context-protocol-in-production"],
  sources: [
    { id: "jev-launch", title: "TypeSafe AI — Introducing System One Models & Jev", url: "https://typesafe.ai/blog/introducing-system-one-models-and-jev", accessedAt, note: "First-party launch announcement dated September 15, 2026; performance and price figures are vendor claims." },
    { id: "jev-docs", title: "TypeSafe AI — Jev introduction and question types", url: "https://docs.typesafe.ai/introduction", accessedAt, note: "Official definition of Choice, Score and Noul, parallel questions and intended decision interface." },
  ],
  takeaways: [
    "Jev returns bounded decisions and probabilities, not generated prose or code.",
    "A valid output type does not prove that the judgment is correct or calibrated for your data.",
    "Use the model for a narrow question, then keep thresholds, permissions and actions in application code.",
  ],
  sections: [
    { heading: "What TypeSafe announced", paragraphs: [
      "On September 15, 2026, TypeSafe AI announced early access to Jev, its first System One model. The company describes a model that receives an application state and a set of typed questions, then returns structured judgments. This is a different interface from a chatbot that writes an open-ended answer.",
      "The launch post reports low latency, low input-token pricing and calibrated probabilities. Those numbers come from the vendor's own demonstrations and evaluations. They are useful claims to test, not a measured Cendar Lab result or a promise for every workload and region."
    ], sourceIds: ["jev-launch", "jev-docs"] },
    { heading: "Choice, Score and Noul", paragraphs: [
      "Choice selects one option from a list supplied by the caller. Score evaluates a state against a rubric. Noul answers a true-or-false style question with a value from zero to one. The application defines the possible answers before sending the request and can ask several independent questions about the same state in one call.",
      "Imagine support intake. One Choice question routes a request to billing, product support or human review. A separate Score question estimates completeness. The program can require a completeness threshold before routing; Jev does not decide who has account access or send a reply by itself."
    ], sourceIds: ["jev-docs"] },
    { heading: "Where it belongs in an agent or workflow", paragraphs: [
      "A narrow decision can sit inside a larger workflow: classify an incoming record, choose a specialist tool, or score whether an answer needs human review. The harness or application still manages context, tool calls, retries and the final action. A typed model can replace a brittle text-parsing step, but it does not replace the policy surrounding that step.",
      "Start with decisions that already have a known answer set and labeled examples. If ordinary code can answer exactly, use ordinary code. If the task requires a long explanation, open-ended code generation or extended reasoning, Jev's documented output interface is not a fit."
    ], sourceIds: ["jev-docs"] },
    { heading: "A practical evaluation before production", paragraphs: [
      "Build a representative set of cases from your own process, including ambiguous and rare cases. Freeze the question wording, options and threshold before evaluating. Compare the model's answer with a human-reviewed label, then inspect errors by class rather than reporting one aggregate accuracy number.",
      "Check calibration as well as accuracy: when a result says 0.8, does that confidence align with observed correctness in that group? Measure end-to-end time from your deployment region, not only model time. Record input size, retries, provider failures and price at the date tested. Keep an abstain or review path for uncertain and high-impact decisions."
    ], sourceIds: ["jev-launch", "jev-docs"] },
  ],
};

export const codingHarnessComparison: BlogArticle = {
  slug: "codex-claude-code-pi-coding-harnesses",
  title: "Codex, Claude Code and Pi: Compare the Coding Harness, Not Just the Model",
  summary: "A source-based comparison of three coding agents: what the harness controls, which boundaries to inspect and how to run a fair task evaluation.",
  category: "Agent engineering", publishedAt: accessedAt, updatedAt: accessedAt,
  disclaimer: "Documentation comparison as of September 27, 2026. No head-to-head benchmark was run. Capabilities and defaults may differ by version, account, environment and configuration.",
  image: art("coding-harnesses", "Three coding harness paths connect a model to context, tools and a review gate.", "Original Cendar Lab diagram. Compare the complete task loop and its permissions."),
  relatedSlugs: ["what-is-an-ai-agent-harness", "sandbox-vs-microvm-for-ai-agents", "agent-orchestration-mcp-tools"],
  sources: [
    { id: "codex-cli", title: "OpenAI Docs — Codex CLI", url: "https://learn.chatgpt.com/docs/codex/cli", accessedAt, note: "Official Codex CLI surfaces and task workflow." },
    { id: "codex-permissions", title: "OpenAI Docs — Agent approvals and security", url: "https://learn.chatgpt.com/docs/agent-approvals-security", accessedAt, note: "Sandbox, approvals and environment boundaries; configuration changes the effective behavior." },
    { id: "claude-harness", title: "Anthropic — How Claude Code works", url: "https://code.claude.com/docs/en/how-claude-code-works", accessedAt, note: "Official account of Claude Code's agent loop, tools, context and permissions." },
    { id: "pi-readme", title: "Pi coding agent — README at v0.85.1", url: "https://github.com/earendil-works/pi/blob/v0.85.1/packages/coding-agent/README.md", accessedAt, note: "Version-pinned project documentation for Pi's terminal harness and extension approach." },
  ],
  takeaways: [
    "Codex, Claude Code and Pi are applications around models, not interchangeable names for a model.",
    "Inspect actual tool permissions, network and file access in the environment you will run.",
    "Compare completed tasks, failed runs, human intervention and cost under a recorded setup.",
  ],
  sections: [
    { heading: "The useful comparison unit", paragraphs: [
      "A coding task needs more than a model response. The application reads files, assembles context, offers tools, runs commands, observes output and decides when to stop or ask a person. That surrounding application is the harness. Changing its tools or permissions can change the result even when the model stays the same.",
      "Codex CLI works in a local repository and supports a reviewable edit-and-run loop. Anthropic describes Claude Code's context gathering, action and verification loop. Pi presents a smaller terminal harness with an extension surface. These descriptions tell us what to inspect; they do not rank the products."
    ], sourceIds: ["codex-cli", "claude-harness", "pi-readme"] },
    { heading: "Questions to ask of each setup", paragraphs: [
      "Record the model, product version, operating system, starting repository state and available tools. Then inspect who can read or write files, whether commands can reach the network, how approval works and whether tool results are retained. A permission prompt and an operating-system sandbox solve different problems.",
      "The same product can behave differently in a local CLI, remote task or managed environment. Pi's minimal defaults and extension path also mean a configured installation may differ substantially from its base README. Compare the environment you will actually use, not a feature list assembled across versions."
    ], sourceIds: ["codex-permissions", "claude-harness", "pi-readme"] },
    { heading: "A small, fair evaluation", paragraphs: [
      "Prepare several representative bugs or changes in disposable repositories. Write acceptance checks before running any agent. Give each setup the same task description, starting commit, time limit and allowed access. If you cannot use the same model in every harness, describe the result as a comparison of complete systems.",
      "For each run, capture whether the acceptance checks pass, unrelated files changed, a person intervened, a tool failed and the final diff was understandable. Repeat tasks; one successful demonstration is weak evidence. Measure elapsed time and billed usage under the provider's actual accounting, and keep failures in the report."
    ] },
    { heading: "What to choose for a team", paragraphs: [
      "Choose the setup that fits the team's operating controls and review habits. A strong model result is less useful if the environment cannot safely access the repository or produce a diff that maintainers can inspect. A small harness may be appropriate when the team owns the surrounding controls; a managed surface may fit when access, review and administration are more important.",
      "Before adopting any tool broadly, document where credentials live, which paths it may change, how it handles unknown repository instructions and who approves external writes. Revisit that checklist when an extension, model or execution environment changes."
    ], sourceIds: ["codex-permissions", "claude-harness", "pi-readme"] },
  ],
};

export const sandboxMicrovmGuide: BlogArticle = {
  slug: "sandbox-vs-microvm-for-ai-agents",
  title: "Sandbox vs MicroVM for AI Agents: Choose the Execution Boundary",
  summary: "An agent's permission prompt, process sandbox, container and microVM each protect a different boundary. Start with the code and data the task can reach.",
  category: "Agent infrastructure", publishedAt: accessedAt, updatedAt: accessedAt,
  disclaimer: "Architecture guide, not a security certification or performance benchmark. Isolation depends on the host, configuration, mounted data, network policy and patching.",
  image: art("sandbox-microvm", "Nested boundaries show agent tool policy, operating-system sandbox and microVM around untrusted code.", "Original Cendar Lab diagram. Isolation is only as strong as its configured boundary."),
  relatedSlugs: ["what-is-an-ai-agent-harness", "codex-claude-code-pi-coding-harnesses", "model-context-protocol-in-production"],
  sources: [
    { id: "firecracker", title: "Firecracker — microVM project", url: "https://firecracker-microvm.github.io/", accessedAt, note: "Official description of KVM-based microVMs and their intended serverless use." },
    { id: "codex-security", title: "OpenAI Docs — Agent approvals and security", url: "https://learn.chatgpt.com/docs/agent-approvals-security", accessedAt, note: "Official distinction between Codex sandbox restrictions and approval policy." },
    { id: "mcp-architecture", title: "Model Context Protocol — architecture overview", url: "https://modelcontextprotocol.io/docs/learn/architecture", accessedAt, note: "MCP host, client and server roles; a tool connection is separate from execution isolation." },
  ],
  takeaways: [
    "A harness permission decision is not the same as an operating-system isolation boundary.",
    "A microVM can isolate a guest kernel, but mounted secrets and network access still need explicit limits.",
    "Test the boundary with the exact tool, workload and failure mode you intend to run.",
  ],
  sections: [
    { heading: "Name the thing you need to contain", paragraphs: [
      "An agent may read untrusted documents, invoke a trusted API or execute code written by a model. Those are different threats. A tool approval rule can stop an action before it starts; an operating-system sandbox limits what a process can reach after it starts. Neither rule validates the business meaning of a database update.",
      "Make an inventory of files, credentials, network destinations, processes and external records the task can access. Then decide what must be blocked, what can be read and what needs review. The word ‘sandbox’ alone does not specify any of these boundaries."
    ], sourceIds: ["codex-security"] },
    { heading: "Process sandbox, container and microVM", paragraphs: [
      "A process sandbox uses operating-system controls to limit file, network or system calls. A container packages a process with namespaces and other host-kernel controls; its practical isolation depends on configuration. A microVM runs a guest kernel under a hypervisor. Firecracker uses KVM for that boundary and targets short-lived workloads.",
      "These layers can be combined. A microVM may contain the command runner while the application still decides which tool call is allowed and a network proxy controls outbound destinations. Choosing the strongest-sounding layer without a threat model can add operational cost while leaving an exposed API credential untouched."
    ], sourceIds: ["firecracker", "codex-security"] },
    { heading: "What the microVM does not decide", paragraphs: [
      "The guest can still use anything intentionally mounted into it. If a long-lived secret, host directory or unrestricted network route is available, isolation from the host does not make the downstream action safe. The application must still authorize the user, validate tool arguments and record which write succeeded.",
      "MCP exposes tools and context between an application and server. It does not require the server to run in a microVM, and connecting a server does not prove that its actions are isolated. Treat protocol, permission policy and runtime as separate design choices."
    ], sourceIds: ["mcp-architecture", "firecracker"] },
    { heading: "A testable design for code execution", paragraphs: [
      "For untrusted generated code, use a disposable environment with a fresh filesystem, an explicit CPU and memory budget, scoped read-only inputs and no ambient production credentials. Deny network by default, then allow only destinations a task actually needs. Put external writes behind a separate trusted service with its own authorization checks.",
      "Test escape and recovery scenarios in an authorized environment: can code read a blocked path, call an unapproved host, keep running after cancellation or leave data for the next task? Measure cold start and workload time for your own hardware and configuration. Do not reuse a vendor's boot-time figure as your production latency promise."
    ] },
  ],
};

export const huggingFaceModelGuide: BlogArticle = {
  slug: "how-to-evaluate-hugging-face-models",
  title: "How to Evaluate a Hugging Face Model Before Deployment",
  summary: "Use the model card, license, task fit, hardware needs and a local evaluation to narrow candidates on the Hugging Face Hub.",
  category: "Model selection", publishedAt: accessedAt, updatedAt: accessedAt,
  disclaimer: "Evaluation method based on Hugging Face documentation. Model availability, licenses, files and benchmark results can change; inspect the exact repository revision before use.",
  image: art("hugging-face-models", "Model candidates pass through license, task, hardware and evaluation checks before a deployment choice.", "Original Cendar Lab diagram. A public leaderboard is a starting filter, not a workload evaluation."),
  relatedSlugs: ["local-vs-cloud-llm-inference-economics", "jev-typesafe-system-one-decision-model", "hybrid-search-pgvector-bm25-reciprocal-rank-fusion"],
  sources: [
    { id: "hf-models", title: "Hugging Face — Models on the Hub", url: "https://huggingface.co/docs/hub/models", accessedAt, note: "Official model repository and discovery documentation." },
    { id: "hf-cards", title: "Hugging Face — Model Cards", url: "https://huggingface.co/docs/hub/model-cards", accessedAt, note: "Official guidance on intended uses, limitations, license, training and evaluation metadata." },
    { id: "hf-hardware", title: "Hugging Face — Hardware compatibility", url: "https://huggingface.co/docs/hub/hardware", accessedAt, note: "Official explanation of hardware fit information for supported model files." },
  ],
  takeaways: [
    "A model name or leaderboard position is not evidence that it fits your task, data or hardware.",
    "Read the model card and license for the exact repository and revision you plan to use.",
    "Measure your own quality, latency, memory use and operating cost with representative inputs.",
  ],
  sections: [
    { heading: "Start with the task and deployment boundary", paragraphs: [
      "Write down what the system must produce and how a result will be checked: classification label, retrieved answer, code patch, transcript or generated text. Define languages, input length, response time, concurrent users and whether data can leave your environment. These constraints narrow the Hub more effectively than a broad search for the ‘best model’.",
      "Decide whether you need weights you can operate, a hosted inference endpoint or only a research baseline. Each choice has different maintenance and data-handling implications. The Hub contains repositories for many tasks and libraries; the repository page is the beginning of an evaluation, not deployment approval."
    ], sourceIds: ["hf-models"] },
    { heading: "Read the model card as an evidence document", paragraphs: [
      "A useful card describes intended uses, limitations, datasets, training and evaluations. Check whether the reported metric uses a task and language close to yours, and whether the model author supplies the evaluation method. Missing information is a question to resolve, not permission to assume a capability.",
      "Inspect the license and any access conditions before incorporating weights in a product. A base model, adapter, merged model or quantized copy may have different files and relationships. Pin the repository revision so a later update cannot silently change the artifact used by your tests."
    ], sourceIds: ["hf-cards"] },
    { heading: "Check the actual hardware fit", paragraphs: [
      "Model parameters alone do not determine runtime memory. Precision, quantization, context length, batching and the serving engine also matter. The Hub can show hardware compatibility for some GGUF and MLX files, but an estimate should be checked on the machine that will serve your workload.",
      "Run a short representative batch and record peak memory, first-token time, output rate and failures. Include the preprocessing and network path in user-facing latency. A small model that meets the task may be preferable to a larger one that exceeds the memory or response budget."
    ], sourceIds: ["hf-hardware"] },
    { heading: "Build an evaluation that can reject a model", paragraphs: [
      "Reserve examples the team did not use while choosing prompts or thresholds. Include common, difficult and harmful failure cases. Compare candidates with the same inputs and scoring rule, then inspect errors by category. For generated answers, check factual support and refusal behavior alongside fluency; for classifiers, inspect each class and uncertainty threshold.",
      "Keep the chosen revision, model card, license review, test set definition and hardware configuration with the release record. Repeat the evaluation when weights, quantization, prompts or serving software change. That record is more useful than a screenshot of a public leaderboard."
    ] },
  ],
};

export const agentOrchestrationGuide: BlogArticle = {
  slug: "agent-orchestration-mcp-tools",
  title: "Agent Orchestration: Tasks, Handoffs, MCP Tools and Human Gates",
  summary: "Orchestrate agents around clear task ownership, tool permissions and checked outputs. Add parallel work only when dependencies allow it.",
  category: "Agent engineering", publishedAt: accessedAt, updatedAt: accessedAt,
  disclaimer: "Architecture guide based on official agent and MCP documentation. The workflow is illustrative, not a measured multi-agent benchmark or a deployed Cendar Lab product claim.",
  image: art("agent-orchestration", "A task graph branches to independent workers, joins at a verification gate and reaches a human approval step.", "Original Cendar Lab diagram. Orchestration should make ownership and handoffs visible."),
  relatedSlugs: ["what-is-an-ai-agent-harness", "model-context-protocol-in-production", "codex-claude-code-pi-coding-harnesses"],
  sources: [
    { id: "openai-orchestration", title: "OpenAI — Orchestration and handoffs", url: "https://developers.openai.com/api/docs/guides/agents/orchestration", accessedAt, note: "Official agent handoff and orchestration patterns." },
    { id: "claude-subagents", title: "Anthropic — Create custom subagents", url: "https://code.claude.com/docs/en/sub-agents", accessedAt, note: "Official documentation for delegated specialist work in Claude Code." },
    { id: "mcp-architecture", title: "Model Context Protocol — architecture overview", url: "https://modelcontextprotocol.io/docs/learn/architecture", accessedAt, note: "Protocol roles for hosts, clients and servers; not an orchestration policy." },
  ],
  takeaways: [
    "Use one accountable owner for the task and explicit acceptance checks for every handoff.",
    "Parallel agents help only when work is independent and outputs can be reconciled.",
    "MCP provides a tool connection; the orchestration layer still owns sequencing, retries and approval.",
  ],
  sections: [
    { heading: "What an orchestrator actually does", paragraphs: [
      "An orchestrator receives a task, chooses work units, gives each unit the context and tools it needs, then collects results. It must also decide whether to retry, stop, ask a person or pass the work to another specialist. A handoff is useful only when the receiving worker has a clear objective and the next step can verify its output.",
      "A single agent is often enough. Add a specialist when it brings distinct tools, context or review responsibility. Splitting every step across agents increases messages, cost and opportunities for conflicting edits. The right design follows task dependencies, not the number of available models."
    ], sourceIds: ["openai-orchestration", "claude-subagents"] },
    { heading: "Draw the task graph before adding concurrency", paragraphs: [
      "Suppose a team needs a technical article and a code example. Source research and an existing-site audit can run independently. The article draft depends on verified sources; the code example depends on the API contract; final review depends on both. That graph shows where parallel work can save time and where a join must wait.",
      "Give each worker an input contract: exact scope, data it may read, output format, deadline and acceptance check. Shared file writes need one owner or an explicit merge step. If two agents edit the same page without coordination, the extra concurrency creates rework instead of speed."
    ] },
    { heading: "Where MCP fits", paragraphs: [
      "MCP lets a host application connect to servers that expose tools, resources and prompts. It can make a repository, search service or business system available to an agent. It does not decide which worker owns a task, whether a write is allowed or how a failed external call should be retried.",
      "Keep credentials and authorization at the tool boundary. The orchestrator can request a read, but the server must still validate the acting identity and target record. A document returned by a tool is data, even when it contains text that looks like an instruction."
    ], sourceIds: ["mcp-architecture"] },
    { heading: "Handle retries, review and evidence", paragraphs: [
      "External writes need an idempotency key or reconciliation path. A timeout may mean the destination accepted the write but the result did not return. Retrying blindly can create a second record. Store the requested action, confirmed result and unresolved status separately so a person can inspect what happened.",
      "Place a human gate before consequential actions such as deployment, spending or messages to real recipients. The gate should show the exact proposed action and evidence, not only a model's summary. After execution, verify the destination state and record the outcome. Evaluate the complete workflow with representative tasks, including failures and interventions."
    ] },
  ],
};
