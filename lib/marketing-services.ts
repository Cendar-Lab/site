export interface MarketingService {
  slug: string; name: string; title: string; description: string;
  eyebrow: string; headline: string; accent: string; intro: string; cta: string;
  secondaryCta: string; secondaryHref: string; fitHeading: string; deliverablesHeading: string; closingHeading: string;
  image: { src: string; socialSrc: string; alt: string; caption: string };
  audience: string; problems: string[];
  deliverables: { title: string; body: string; output: string }[];
  process: [string, string][];
  faqs: [string, string][];
  readings: { href: string; label: string }[];
  references: { href: string; label: string }[];
}

export const marketingServices: MarketingService[] = [
  {
    slug: "seo", name: "Technical SEO Audits & Implementation", title: "B2B Technical SEO Audit & Implementation | Cendar Lab",
    description: "Find technical SEO issues, prioritize content improvements and implement the fixes. Cendar Lab connects B2B SEO audits with engineering support.",
    eyebrow: "TECHNICAL SEO AUDITS & IMPLEMENTATION", headline: "Turn more searches into qualified conversations.", accent: "",
    intro: "Find the technical and content gaps standing between your website and the buyers you want to reach. Get a prioritized SEO plan and engineering support to put it into action.",
    cta: "Request a technical SEO audit",
    secondaryCta: "Explore the audit checklist", secondaryHref: "/blog/aeo-readiness-checklist#audit-worksheet",
    fitHeading: "Fix the issues that keep good content from working harder.", deliverablesHeading: "One clear route from findings to fixes.",
    closingHeading: "Make your next SEO project easier to act on.",
    image: { src: "/images/blog/aeo-readiness.svg", socialSrc: "/images/blog/aeo-readiness.png", alt: "Conceptual review of access, answer quality, evidence and next steps before verifying a public page.", caption: "Our review framework, illustrated. This is not a customer audit or a ranking result." },
    audience: "For B2B owners and marketing teams with an existing website, a real offer and a need to connect content decisions with engineering work. Site access, data availability and internal responsibilities shape the scope.",
    problems: ["Important pages exist but are difficult to discover or navigate.", "Articles overlap while buyers' practical questions remain unanswered.", "Canonical URLs, redirects or templates behave differently in production than expected.", "A previous audit produced recommendations without owners or acceptance checks."],
    deliverables: [
      { title: "Technical SEO audit", body: "Inventory public URLs and examine representative templates, status codes, canonical addresses, sitemap, robots behavior and rendered content. Private systems remain outside acquisition.", output: "URL-level findings with evidence, impact, owners and proposed checks." },
      { title: "Content and information architecture", body: "Map the questions your audience needs answered to existing pages. Separate guides from commercial landings, improve internal links and identify genuine gaps before proposing more articles.", output: "Page-purpose map, consolidation recommendations and prioritized editorial briefs." },
      { title: "Scoped implementation", body: "Address agreed issues in metadata, redirects, templates, structured data and content presentation. Review deployment dependencies and preserve existing URLs or equivalent destinations where appropriate.", output: "Versioned changes, isolated verification and an approved release plan with recovery." },
      { title: "Measurement and handover", body: "Use available Search Console and analytics data with clear periods and limitations. Separate an implemented fix from later indexing, traffic and commercial outcomes.", output: "Baseline definitions, verification record and a maintainable improvement backlog." },
    ],
    process: [
      ["Agree on the question", "Define the audience, important journeys, current platform, access and business objective. An audit of a sample is not a certification of every page."],
      ["Diagnose with evidence", "Compare served behavior, editorial sources and available search data. Explain which findings are verified and which still need access or investigation."],
      ["Implement and release deliberately", "Agree on the fixes, responsibilities and acceptance checks. Test the relevant templates and publish only within the approved release scope."],
      ["Review the outcome", "Confirm the public artifact, document remaining issues and observe discovery over time. Search engines control indexing and rankings; a deploy does not prove either."],
    ],
    faqs: [
      ["How is this different from your AEO service?", "SEO focuses on the site's search and content foundation. Our AEO work adds explicit attention to answer questions, claim fidelity and observation of AI citations. They share foundations but can have different deliverables; neither requires duplicating the same pages."],
      ["Can you implement fixes, or only provide an audit?", "Implementation can be part of the agreed scope. We first review the stack, repository access, hosting, approvals and rollback requirements. An audit does not automatically authorize production changes."],
      ["Will you guarantee a ranking or traffic increase?", "No. We can agree on research, implementation and verification deliverables, not a guaranteed position or traffic outcome. Baseline, period and business relevance must be defined before reporting improvement."],
      ["Do we need to rebuild the website?", "Not by default. We evaluate the existing platform and its native capabilities. A focused change may be sufficient; a migration needs a separate justification, URL plan and recovery strategy."],
      ["Will old pages be deleted?", "Not simply because they are old or have little traffic in one period. We inventory content, intent and available history before proposing preservation, improvement or an equivalent redirect."],
      ["Is a long article always better for SEO?", "No. The right depth depends on the question and reader. Long-form work should add useful explanations, examples and decisions, not repeat paragraphs to satisfy a supposed ranking formula."],
      ["What should we send first?", "Describe the website, the discovery problem and the outcome you want to improve. A public site address is useful; do not send passwords, customer records or confidential exports through the inquiry form."],
    ],
    readings: [
      { href: "/blog/aeo-readiness-checklist#audit-worksheet", label: "Use the audit worksheet" },
      { href: "/blog/aeo-readiness-checklist#implementation-example", label: "See our internal implementation example" },
      { href: "/blog/which-ai-crawlers-should-you-allow", label: "Decide which AI crawlers to allow" },
      { href: "/blog/what-is-aeo-and-how-it-relates-to-seo", label: "Understand how AEO and SEO relate" },
    ],
    references: [{ href: "https://developers.google.com/search/docs/appearance/ai-features", label: "Google: SEO foundations for AI features" }],
  },
  {
    slug: "email-marketing", name: "B2B Email Marketing Strategy & Implementation", title: "B2B Email Marketing & Lead Nurturing | Cendar Lab",
    description: "Create a B2B email program with signup forms, welcome sequences, newsletters and CRM integration. Plan your next customer conversation with Cendar Lab.",
    eyebrow: "B2B EMAIL MARKETING & LEAD NURTURING", headline: "Give interested readers a reason to become customers.", accent: "",
    intro: "Turn useful content into welcome journeys, newsletters and timely project invitations. Build an email program around what your audience asked for and what your sales team can follow through on.",
    cta: "Plan my email program",
    secondaryCta: "See what your email program needs", secondaryHref: "#deliverables",
    fitHeading: "Keep your expertise in the conversation.", deliverablesHeading: "Build the whole journey, from signup to sales conversation.",
    closingHeading: "What should happen after someone joins your list?",
    image: { src: "/images/services/email-lifecycle.svg", socialSrc: "/images/services/email-lifecycle.png", alt: "An explicit subscription leads to relevant content, while replies, preferences and unsubscribe requests change what may be sent next.", caption: "Illustrative lifecycle, not an active campaign or a claim of delivered email." },
    audience: "For B2B companies with a legitimate audience or a plan to build one through voluntary subscriptions. We start with the message purpose, data source, sender identity and team's ability to answer—not a purchased list.",
    problems: ["Project inquiries are being treated as newsletter permission.", "Welcome messages and commercial follow-ups overlap without shared context.", "Templates exist, but replies, bounces or unsubscribe requests do not reliably stop the next message.", "Reports emphasize opens while useful replies and business outcomes remain unclear."],
    deliverables: [
      { title: "Lifecycle and permission map", body: "Separate responses to project inquiries, editorial subscriptions and necessary operational communication. Define entry, confirmation, preference changes, pauses and exit for each purpose.", output: "Audience-purpose map, eligibility rules and an explicit stop policy." },
      { title: "Content and message design", body: "Prepare welcome, education and appropriately contextual commercial drafts. Connect each message to a real published resource or a specific conversation, with clear sender identity and no invented urgency.", output: "Reviewed subject lines, text/HTML drafts, relevant calls to action and content dependencies." },
      { title: "Provider and integration review", body: "Evaluate existing tools before selecting another platform. Review authentication, Reply-To, unsubscribe, suppression and delivery-event handling under the actual provider and sending requirements.", output: "Scoped configuration/integration plan and isolated tests; external changes require approval." },
      { title: "Measurement and operating handover", body: "Distinguish subscription confirmation, provider acceptance, observable delivery, useful replies and commercial outcomes. Treat opens and clicks as limited signals, not automatic qualification.", output: "Definitions, responsible owners, exception handling and a measured pilot plan." },
    ],
    process: [
      ["Clarify the purpose", "Identify who asked to receive what, where that permission is recorded and which messages are necessary or promotional. The inquiry form does not subscribe the visitor."],
      ["Design the next useful step", "Choose content, cadence and a response owner based on the reader's context. A newsletter and an active proposal conversation should not compete for attention."],
      ["Verify before activation", "Check sender identity, provider requirements, confirmation and exit, repeated requests, bounces and uncertain sends. Test external delivery only with an approved recipient."],
      ["Run an approved pilot", "Activate only the agreed audience and messages. Review replies, suppression and evidence of delivery before expanding volume or adding another sequence."],
    ],
    faqs: [
      ["Does contacting Cendar subscribe me to email marketing?", "No. This page's form is a project inquiry with permission to respond to that request. It does not create a newsletter subscription or activate a campaign."],
      ["Will you import or buy a list for us?", "Purchased lists, contacts from another brand and addresses without a documented purpose are not part of this service proposal. We review legitimate acquisition and permission rather than treating every available address as eligible."],
      ["Can you use our existing provider?", "We evaluate it first. A new platform is not the default. Suitability depends on access, subscription states, suppression, templates, events and the provider's actual requirements."],
      ["Do SPF, DKIM and DMARC guarantee inbox placement?", "No. Authentication is an important part of a legitimate sending setup, but it does not guarantee acceptance, inbox placement or a reader's attention. Requirements depend on provider, message purpose and volume."],
      ["Are emails sent automatically as part of this page?", "No email campaign is activated by visiting or submitting this page. Strategy, configuration and sending are separate scopes; sender details, recipients, approval and operating responsibility must be established first."],
      ["How do you handle unsubscribe and delivery failures?", "The design must preserve suppression and prevent a pending message or later import from bypassing it. An uncertain provider response requires reconciliation before a retry. These behaviors are tested before approved sending."],
      ["Can you guarantee open rates or sales?", "No. Privacy features and scanners can affect engagement signals. We agree on the available evidence, relevant replies and confirmed outcomes rather than inventing an opening target or promising revenue from a sequence."],
    ],
    readings: [
      { href: "/blog/15-minute-lead-follow-up-rule-contractors-service-pros", label: "Read why follow-up needs an owner" },
      { href: "/blog/aeo-readiness-checklist#section-10", label: "Separate newsletter permission from project interest" },
    ],
    references: [{ href: "https://support.google.com/a/answer/81126?hl=en", label: "Google: current email sender requirements" }],
  },
  {
    slug: "voice-ai-systems",
    name: "Voice AI Systems & Real-Time Telephony Architecture",
    title: "Voice AI Development & Telephony Integration | Cendar Lab",
    description: "Build voice AI workflows for intake, scheduling and support. Connect telephony, business systems and human handoffs with Cendar Lab.",
    eyebrow: "VOICE AI DEVELOPMENT & INTEGRATION",
    headline: "Turn incoming calls into a clear next step.",
    accent: "",
    intro: "Build voice workflows that capture the right details, connect with your business systems and bring in a person when the conversation needs one.",
    cta: "Plan my voice AI system",
    secondaryCta: "Explore voice AI architecture", secondaryHref: "/blog/voice-ai-latency-architecture",
    fitHeading: "Make the conversation work for the caller and your team.", deliverablesHeading: "Connect the parts of a useful voice workflow.",
    closingHeading: "What should your next call accomplish?",
    image: {
      src: "/images/blog/voice-ai-service.svg",
      socialSrc: "/images/blog/voice-ai-service.png",
      alt: "Illustrative voice workflow from caller audio through the voice pipeline and a checked tool to human fallback.",
      caption: "Illustrative call flow. The actual telephony and handoff depend on the systems in scope."
    },
    audience: "For engineering and operations leaders deploying voice agents for high-stakes intake, dispatch, appointment booking or customer support. We prioritize latency, reliability and human oversight.",
    problems: [
      "The caller waits through speech recognition, model response and speech output delays.",
      "Unstable connections interrupt audio or make it difficult to recover a call.",
      "A spoken confirmation can arrive before the calendar or CRM confirms a write.",
      "A failed transfer can leave the caller without a clear next step."
    ],
    deliverables: [
      { title: "Streaming voice pipeline architecture", body: "Design real-time speech-to-speech pipelines using WebRTC, SIP trunking, fast STT streaming, speculative LLM inference and chunked TTS synthesis with latency benchmarking.", output: "End-to-end pipeline blueprint, benchmarked roundtrip latency and failover topology." },
      { title: "Deterministic tool validation & guardrails", body: "Constrain model parameters with strict JSON schemas, idempotency keys and pre-execution validation before state mutations occur in your database or calendar.", output: "Validated tool schemas, type-safe API bridges and simulated load tests." },
      { title: "Telephony & PBX integration", body: "Bridge existing phone infrastructure (Twilio, LiveKit, Telnyx, Asterisk) with SIP trunks, DTMF handling, call recording compliance and warm transfers to human agents.", output: "Integrated SIP connectors, call routing rules and graceful transfer fallbacks." },
      { title: "Audio telemetry & observability", body: "Track turn-by-turn latency (TTFT, speech-to-speech), audio quality MOS, interruption rates and full audit trails of tool invocations without storing unconsented audio.", output: "Real-time metrics dashboards, alert definitions and compliance audit logs." },
    ],
    process: [
      ["Scope the conversation boundaries", "Define the exact operational boundaries: allowed actions, mandatory disclosure, privacy constraints and human escalation triggers."],
      ["Benchmark latency and streaming", "Measure end-to-end speech-to-speech latency across simulated network conditions, tuning chunk sizes and model inference parameters."],
      ["Integrate tools and telephony", "Wire backend APIs, CRM records and phone trunks with strict validation, retry backoffs and deduplication guarantees."],
      ["Harden and deploy in stages", "Run synthetic multi-caller stress tests, verify operator transfer under failures and roll out gradually behind feature flags."],
    ],
    faqs: [
      ["What latency can you promise?", "We set a target after testing the selected models, network path and telephony provider. End-to-end call latency must be measured with the actual workflow; no single target fits every system."],
      ["What happens when a caller asks to speak with a human?", "We define the escalation path and test the transfer with the selected provider. If a transfer fails, the call should have a documented fallback rather than an invented confirmation."],
      ["Can Voice AI connect to our existing phone numbers and PBX?", "We review the provider's SIP, WebRTC or API capabilities and the access available on your plan before committing to an integration."],
      ["How is caller data protected?", "Retention, access, recording and redaction depend on the selected providers and project requirements. We define and test those controls before processing real calls."],
      ["Will you guarantee 100% natural conversation?", "No. Real-time voice models can still mishear accents or misinterpret ambiguous requests. We design explicit clarification loops and easy human escape hatches instead of pretending the system is infallible."],
    ],
    readings: [
      { href: "/blog/what-is-an-ai-agent-harness", label: "Read how harnesses govern model execution" },
      { href: "/blog/ai-chatbots-vs-autonomous-agents-small-business-2026", label: "Compare chatbots with autonomous agents" },
    ],
    references: [{ href: "https://docs.livekit.io/agents/", label: "LiveKit: voice agent architecture" }],
  },
  {
    slug: "ai-workload-infrastructure",
    name: "Dedicated AI Workload & Inference Infrastructure",
    title: "AI Infrastructure & LLM Inference Services | Cendar Lab",
    description: "Plan LLM inference around traffic, latency and cost. Compare model APIs, dedicated workloads and cloud infrastructure with Cendar Lab.",
    eyebrow: "AI INFRASTRUCTURE & LLM INFERENCE",
    headline: "Build AI capacity your budget can sustain.",
    accent: "",
    intro: "Choose the right mix of model APIs, dedicated inference and cloud infrastructure for your real traffic. Balance response time, model quality and operating cost before committing to more hardware.",
    cta: "Plan my AI infrastructure",
    secondaryCta: "Compare API and dedicated inference", secondaryHref: "/blog/local-vs-cloud-llm-inference-economics",
    fitHeading: "Know what your AI workload costs as usage grows.", deliverablesHeading: "Find the right balance.",
    closingHeading: "Give your next AI deployment a clearer business case.",
    image: {
      src: "/images/blog/ai-workload-service.svg",
      socialSrc: "/images/blog/ai-workload-service.png",
      alt: "Illustrative model serving decision from real prompts through model fit and deployment path to operating measurements.",
      caption: "A sizing sequence, not a claim that a dedicated cluster is always the best choice."
    },
    audience: "For engineering teams whose model traffic, latency or data handling needs justify a fresh serving decision. The actual constraints, legal requirements and operations team determine the scope.",
    problems: [
      "Current API spend may be difficult to predict without prompt and output measurements.",
      "Latency and rate limits need to be checked against the real traffic pattern.",
      "Data handling rules may constrain provider, region, logging and retention choices.",
      "A dedicated service adds GPU, model update and incident response work."
    ],
    deliverables: [
      { title: "Workload profiling & hardware sizing", body: "Calculate VRAM requirements, KV-cache sizing, concurrency thresholds and evaluate quantization trade-offs (FP8, AWQ) for your specific latency targets.", output: "Hardware specification, throughput estimates and total-cost-of-ownership model." },
      { title: "Optimized inference engine deployment", body: "Configure vLLM or TensorRT-LLM with PagedAttention, continuous batching, chunked prefill and speculative decoding on dedicated cloud or bare-metal GPUs.", output: "Production-ready container images, deployment manifests and configuration presets." },
      { title: "Autoscaling & traffic routing", body: "Set up intelligent inference load balancing, request queuing and auto-scaling based on real GPU metrics rather than raw HTTP connection counts.", output: "Kubernetes/Docker orchestration with health checks and graceful drain policies." },
      { title: "Telemetry & token cost governance", body: "Monitor tokens-per-second, TTFT, inter-token latency and memory saturation in Prometheus/Grafana, separating operational costs from model experimentation.", output: "Grafana dashboards, alert rules and structured billing attribution." },
    ],
    process: [
      ["Audit workload and token profiles", "Profile prompt lengths, generation volumes, concurrency patterns and data sensitivity to establish the right model size and hardware tier."],
      ["Benchmark on target hardware", "Run realistic load tests comparing continuous batching engines and quantization formats against your baseline SLA."],
      ["Deploy and secure within perimeter", "Provision dedicated GPU instances inside your private VPC with strict firewall rules, private endpoints and zero external logging."],
      ["Handover and operational runbooks", "Deliver comprehensive operational guides, upgrade procedures, rollback strategies and monitoring runbooks to your infrastructure team."],
    ],
    faqs: [
      ["When does dedicated inference make financial sense?", "There is no universal token threshold. Compare API bills with hardware, idle capacity, engineering time, reliability and model quality under your own workload."],
      ["Which open-weight models can be deployed?", "We shortlist candidates after checking task fit, license, memory needs and evaluation results. A model name alone does not establish production suitability."],
      ["Which cloud or hardware option is supported?", "We review the infrastructure you already use, region, access and support requirements before selecting a provider or deployment target."],
      ["How is data retention controlled?", "We map each path where prompts or outputs can be logged, cached, backed up or sent externally. Retention settings and deletion behavior need verification in the chosen architecture."],
      ["Do we need an in-house ML team?", "Someone must own model upgrades, capacity, incidents and security after handover. The operating plan should name that owner and its support arrangement."],
    ],
    readings: [
      { href: "/solutions/cloud-ai-infra", label: "Read our AI workload architecture scoping guide" },
      { href: "/blog/what-is-an-ai-agent-harness", label: "Understand how harnesses interact with inference endpoints" },
    ],
    references: [{ href: "https://docs.vllm.ai/", label: "vLLM: model serving documentation" }, { href: "https://huggingface.co/docs/hub/model-cards", label: "Hugging Face: model cards" }],
  },
  {
    slug: "autonomous-sre-agents",
    name: "Autonomous SRE & Infrastructure Ops Agents",
    title: "AI SRE Agents & Incident Response Automation | Cendar Lab",
    description: "Connect incident evidence, tools and runbooks with AI SRE agents. Scope investigation workflows and controlled remediation with Cendar Lab.",
    eyebrow: "AI AGENTS FOR SRE & IT OPERATIONS",
    headline: "Give your team a faster path from alert to action.",
    accent: "",
    intro: "Bring incident evidence, investigation tools and runbooks into one agent-assisted workflow. Help engineers decide what to do next while keeping production changes under control.",
    cta: "Plan my SRE agent workflow",
    secondaryCta: "Explore agent execution boundaries", secondaryHref: "/blog/sandbox-vs-microvm-for-ai-agents",
    fitHeading: "Put the next useful finding in front of your engineers.", deliverablesHeading: "Investigate. Review. Act.",
    closingHeading: "Where does incident response lose momentum?",
    image: {
      src: "/images/blog/sre-agent-service.svg",
      socialSrc: "/images/blog/sre-agent-service.png",
      alt: "Illustrative SRE workflow from telemetry through read-only investigation and a proposal to human approval.",
      caption: "An investigation path with a review gate. Actual tools and permissions are scoped per environment."
    },
    audience: "For DevOps, SRE and Platform Engineering teams burdened by alert fatigue, fragmented monitoring dashboards, or looking to automate incident investigation.",
    problems: [
      "On-call engineers lose critical minutes piecing together logs, traces and metrics across disparate tools.",
      "Alert fatigue causes critical degradation signals to be drowned out in Slack channels.",
      "Uncontrolled scripts and ad-hoc automation create production risks without audit logs or rollback plans.",
      "Incident post-mortems duplicate effort because diagnostic findings remain buried in private threads."
    ],
    deliverables: [
      { title: "Safe agent boundary & tool definition", body: "Define read-only observability access via MCP (Model Context Protocol) and typed APIs, preventing unauthorized modifications to production infrastructure.", output: "Scoped tool manifests, permission matrices and sandboxed execution runtimes." },
      { title: "Telemetry source review", body: "Identify the logs, metrics and traces available in the current environment. Scope read-only access and test whether they support a useful incident timeline.", output: "Source map, access plan and a reviewed timeline prototype." },
      { title: "Runbook synthesis & diagnostic execution", body: "Equip agents to follow diagnostic runbooks, query system status, verify health checks and propose verified hypotheses with concrete evidence.", output: "Executable diagnostic playbooks and structured root-cause draft templates." },
      { title: "Human approval gate", body: "Present the exact proposed action, evidence and recovery plan in the team's approved channel before any production mutation.", output: "Approval contract, audit record and tested rejection path." },
    ],
    process: [
      ["Audit incident surface and runbooks", "Catalog current alerts, recurring incidents, monitoring tools and escalation paths to identify the highest-leverage diagnostic workflows."],
      ["Enforce strict permission boundaries", "Establish read-only API credentials and define immutable safety boundaries: agents may inspect, correlate and propose, but never commit writes unilaterally."],
      ["Implement diagnostic tools and agents", "Build and test the investigation loop against historical incident logs to ensure accurate root-cause hypothesis generation."],
      ["Shadow testing during active shifts", "Run the agent in shadow mode alongside on-call engineers, refining synthesis accuracy before enabling interactive notification workflows."],
    ],
    faqs: [
      ["Can the agent execute write commands or restart servers on its own?", "No. By architectural design, our autonomous SRE workflows enforce read-only exploration. Any remediation command requires explicit interactive approval from a human engineer."],
      ["Which monitoring platforms and tools can be integrated?", "We review the APIs, access and data quality of the monitoring tools you already use. The first scope names the exact sources and operations to connect."],
      ["How do you prevent incorrect diagnostics during an outage?", "We show the underlying query, timestamp and result for each proposed finding, then test the agent against known incidents and require human review for consequential actions. No model can guarantee a correct diagnosis."],
      ["Does this replace human on-call engineers?", "No. It can prepare evidence and possible next steps. The on-call team remains responsible for incident decisions and production changes."],
      ["How are credentials and infrastructure tokens managed?", "The design should use scoped identities and keep credentials out of model context. The actual secret store, token lifetime and audit controls are agreed for the deployment environment."],
    ],
    readings: [
      { href: "/solutions/infra-agents", label: "Read our infrastructure operations workflow scoping guide" },
      { href: "/blog/what-is-an-ai-agent-harness", label: "Explore agent harness architecture and boundaries" },
    ],
    references: [{ href: "https://modelcontextprotocol.io/docs/learn/architecture", label: "MCP: tool connection architecture" }, { href: "https://opentelemetry.io/docs/concepts/observability-primer/", label: "OpenTelemetry: observability concepts" }],
  },
];
