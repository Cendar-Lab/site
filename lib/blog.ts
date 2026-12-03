import { articleTitles } from "./commercial-copy";
import { aeoAndSeo } from "./blog-content/aeo-and-seo";
import { aiSearchVisibilityAudit } from "./blog-content/ai-search-visibility-audit";
import { citationMeasurement } from "./blog-content/citation-measurement";
import { aeoReadiness } from "./blog-content/aeo-readiness";
import { aiCrawlers } from "./blog-content/ai-crawlers";
import { llmsTxtGuide } from "./blog-content/llms-txt";
import { aeoGeoSeo } from "./blog-content/aeo-geo-seo";
import { structuredDataAiGuide } from "./blog-content/structured-data-ai";
import { contentConsolidationGuide } from "./blog-content/content-consolidation";
import { searchConsoleAiGuide } from "./blog-content/search-console-ai";
import { whoOwnsTheAnswerGuide } from "./blog-content/who-owns-the-answer";
import { voiceAiLatencyGuide } from "./blog-content/voice-ai-latency";
import { mcpInProductionGuide } from "./blog-content/mcp-in-production";
import { inferenceFinOpsGuide } from "./blog-content/inference-finops";
import { hybridSearchRrfGuide } from "./blog-content/hybrid-search-rrf";
import { promptCachingFinOpsGuide } from "./blog-content/prompt-caching-finops";
import { septemberModelUpdates, jevDecisionModel, codingHarnessComparison, sandboxMicrovmGuide, huggingFaceModelGuide, agentOrchestrationGuide } from "./blog-content/agent-systems";

export interface BlogArticle {
  slug: string; title: string; summary: string; category: string; updatedAt: string; publishedAt?: string;
  takeaways: string[]; disclaimer?: string;
  relatedSlugs: string[];
  image?: { src: string; socialSrc: string; width: number; height: number; alt: string; caption: string };
  serviceLink?: { href: string; label: string };
  sources?: { id: string; title: string; url: string; accessedAt: string; note?: string }[];
  sections: {
    id?: string; heading: string; paragraphs: string[]; items?: string[]; steps?: string[]; sourceIds?: string[];
    download?: { href: string; label: string };
    table?: { caption: string; headers: string[]; rows: string[][] };
  }[];
}
const articleContent: BlogArticle[] = [
  aiSearchVisibilityAudit,
  septemberModelUpdates, jevDecisionModel, codingHarnessComparison, sandboxMicrovmGuide, huggingFaceModelGuide, agentOrchestrationGuide,
  promptCachingFinOpsGuide, hybridSearchRrfGuide, aeoAndSeo, aiCrawlers, llmsTxtGuide, structuredDataAiGuide, contentConsolidationGuide, searchConsoleAiGuide, whoOwnsTheAnswerGuide, voiceAiLatencyGuide, mcpInProductionGuide, inferenceFinOpsGuide, aeoGeoSeo, citationMeasurement, aeoReadiness,
  {
    slug: "what-is-an-ai-agent-harness", title: "What Is an AI Agent Harness?", category: "Agent engineering", publishedAt: "2026-09-16", updatedAt: "2026-09-16",
    summary: "An AI agent harness is the software around a model that manages context, tool execution, and the loop between actions and results.",
    disclaimer: "An editorial explanation based on official documentation, not a product benchmark or a customer result. The workflow below is illustrative. Product capabilities depend on version and configuration.",
    relatedSlugs: ["ai-chatbots-vs-autonomous-agents-small-business-2026", "how-to-scope-a-crm-integration"],
    sources: [
      { id: "claude-code", title: "Anthropic — How Claude Code works", url: "https://code.claude.com/docs/en/how-claude-code-works", accessedAt: "2026-09-15", note: "Living documentation: agentic loop, tools, context, sessions and permissions." },
      { id: "pi", title: "Pi — coding-agent README, v0.85.1", url: "https://github.com/earendil-works/pi/blob/v0.85.1/packages/coding-agent/README.md", accessedAt: "2026-09-15", note: "Version-pinned documentation: a minimal terminal coding harness and its execution boundaries." },
      { id: "mcp", title: "Model Context Protocol — Architecture overview", url: "https://modelcontextprotocol.io/docs/learn/architecture", accessedAt: "2026-09-15", note: "Living documentation: hosts, clients, servers, tools, resources and prompts." },
    ],
    takeaways: [
      "The model proposes an answer or tool call; software outside the model executes the operation and returns its result.",
      "A harness is not automatically a sandbox. Inspect the actual permissions, credentials, network access and execution environment.",
      "MCP can connect tools and context to an application, but it is not the whole agent loop and is not required by every harness.",
      "Evaluate the complete system on your task. Changing the model, tools or permissions changes what a comparison means.",
    ],
    sections: [
      {
        heading: "What does a harness add to a language model?",
        paragraphs: [
          "A model call receives input and returns output. In a tool-enabled application, that output may include a request to read a file, query a service or run a command. The model does not independently execute that request: application code must interpret it, apply the relevant controls, run the operation and return the result.",
          "The harness coordinates that interaction. It assembles context, exposes tools, handles responses and continues or stops the loop. Session storage, context compaction, user interaction and permission controls may also live there. The exact boundary varies by product; ‘harness’ is an architectural description, not a certification or a fixed feature checklist.",
          "Anthropic explicitly describes Claude Code as the agentic harness around Claude. Pi describes itself as a minimal terminal coding harness. Both descriptions separate the model from the surrounding software, without implying that the two products have identical capabilities or controls.",
        ], sourceIds: ["claude-code", "pi"],
      },
      {
        heading: "Model, agent, harness, tool and runtime: what is the difference?",
        paragraphs: ["These terms overlap in everyday product language. The following working definitions make it easier to ask where a capability, failure or security boundary actually lives."],
        table: {
          caption: "Working definitions for an agent system",
          headers: ["Component", "Responsibility", "What it does not establish"],
          rows: [
            ["Model", "Generates responses and may propose tool calls from the context it receives.", "That an action ran, was authorized or produced a correct result."],
            ["Harness", "Coordinates context, model calls, tool execution and the continuing interaction.", "That execution is isolated or every tool call needs human approval."],
            ["Agent", "The system pursuing a task through model decisions and available actions.", "A particular autonomy level or permission to change external systems."],
            ["Tool", "Exposes an operation, such as reading a file or calling an API.", "That all inputs, identities and target records are safe."],
            ["Runtime / environment", "The process, machine or container in which software and commands run.", "Isolation from the host, network or credentials unless configured and tested."],
            ["MCP", "A protocol through which applications exchange tools and context with servers.", "The application's complete reasoning loop or business authorization policy."],
          ],
        }, sourceIds: ["claude-code", "pi", "mcp"],
      },
      {
        heading: "How the loop works: a small coding example",
        paragraphs: [
          "Consider a request to fix a date-parsing bug in a disposable repository with synthetic fixtures. The following sequence is an illustrative design, not a recorded Claude Code or Pi benchmark. A real run may skip, repeat or rearrange steps.",
          "Conceptually: user task → harness assembles context → model proposes an action → execution controls evaluate the request → tool runs in its environment → result returns to the harness and model. The loop continues until it stops, reaches a limit or needs a person's decision.",
        ],
        steps: [
          "Gather context: expose the task, relevant project instructions and available tools. The model requests the source file and failing test.",
          "Observe the failure: a tool runs the agreed test in the isolated project. Its exit status and output become evidence in the conversation.",
          "Propose and apply a change: the application processes the model's edit request according to its configured permissions and the operating environment.",
          "Verify: run the relevant test again and inspect the diff. A model saying ‘fixed’ is not a substitute for that output; passing one test is not proof of every behavior.",
          "Stop and report: show the change, checks and remaining uncertainty. Committing, pushing or deploying is a separate action requiring the applicable authorization.",
        ], sourceIds: ["claude-code"],
      },
      {
        heading: "Where Claude Code and Pi fit",
        paragraphs: [
          "Claude Code's documentation describes a loop of gathering context, taking action and verifying results, supported by tools and context management. Its permission mechanisms are part of the application around the model. This explains its role as a harness; it does not prove the quality of any particular generated patch.",
          "Pi's v0.85.1 README describes a minimal terminal harness with read, write, edit and bash as its default model tools. It also documents saved sessions and context compaction. Its philosophy explicitly does not provide built-in permission popups or built-in MCP support. Do not mistake a minimal toolset for a sandbox or assume another product's approval behavior applies to Pi.",
          "This is a documentation-based distinction, not a head-to-head recommendation. Before selecting either product, check the version you will run, the actual configured tools, how access is restricted and how you will review results. Extensions and surrounding infrastructure can change the effective system.",
        ], sourceIds: ["claude-code", "pi"],
      },
      {
        heading: "Is MCP the same as an agent harness?",
        paragraphs: [
          "No. MCP defines how a host application connects through clients to servers that expose tools, resources and prompts. Its architecture documentation says that the protocol does not dictate how applications use language models or manage the provided context.",
          "A harness can integrate an MCP client as one way of making capabilities available. It can also use built-in tools, command-line programs or direct API integrations. An MCP server may call an existing API underneath; choosing MCP does not remove that API's credentials, permissions or failure modes.",
          "Exposing a tool is not blanket authorization to use it on any record. Validate inputs and the acting user's access where the operation executes. A retrieved document, repository file or tool response is data, not permission to bypass those checks.",
        ], sourceIds: ["mcp", "pi"],
      },
      {
        heading: "What a harness does not guarantee",
        paragraphs: [
          "A useful loop can still make a wrong decision. Context can be incomplete; compaction can lose detail; a command can fail; a remote service can time out after accepting a write. The surrounding application needs a policy for these outcomes, not just a longer prompt.",
          "A confirmation dialog is not operating-system isolation. Likewise, a container is not automatically private if it mounts credentials or retains broad network access. Inspect the real execution boundary and test it with synthetic data before granting access to sensitive resources.",
          "Conversation history is useful for debugging, but it may contain source code, tool output or personal data. Decide what is retained, who can access it and what must never enter the context. Do not publish raw agent sessions as evidence without reviewing and authorizing their contents.",
        ],
        items: [
          "Use the smallest permissions and toolset that can complete the task.",
          "Keep high-impact actions, external writes and production changes behind an explicit approval process.",
          "Treat unknown repositories and third-party extensions as executable code to review, not trusted instructions.",
          "Separate action requests, confirmed execution, verified results and recovery procedures.",
        ], sourceIds: ["claude-code", "pi"],
      },
      {
        heading: "How to evaluate a harness without confusing it with the model",
        paragraphs: [
          "Start from a representative task and a known repository state. Record the product version, model, tool configuration, context, permissions and runtime. Keep the task and acceptance checks stable across trials, and use repeated runs rather than presenting a single successful patch as general performance.",
          "Where possible, hold the model and its configuration constant. If products cannot use the same model, report a comparison of complete systems, not evidence that one harness caused the difference. Report unsuccessful attempts and human intervention alongside successful results.",
          "Useful observations include whether the patch meets the acceptance checks, whether unrelated files changed, what access was needed and whether the system recovered from a tool failure. Cost and duration need actual measurement with the provider's billing scope and test environment stated. This guide contains no measured ranking or cost comparison.",
        ],
      },
      {
        heading: "When do you need a harness?",
        paragraphs: [
          "A plain chat interface may be enough to explain a concept or discuss a code snippet that you provide. A fixed workflow may be easier to test when every action and branch is already known. A harness becomes useful when the task requires an ongoing interaction between a model, changing context and tools.",
          "Choose it for the work it must coordinate, not because ‘agentic’ sounds more advanced. The next questions are what the system may read, what it may change, how results will be checked and who owns the failures after the demonstration ends.",
        ],
      },
    ],
  },
  {
    relatedSlugs: ["native-connector-vs-custom-integration", "what-is-an-ai-agent-harness"],
    slug: "how-to-scope-a-crm-integration", title: "How to scope a CRM integration", category: "Systems integration", updatedAt: "2026-09-14",
    summary: "Define the trigger, field ownership, permissions, and failure cases before asking for a connector or a quote.",
    takeaways: ["Start with one event and one destination, not a list of every tool you use.", "Agree which system owns each field and how conflicting updates are handled.", "Make duplicate triggers, missing data, and access failures part of acceptance testing."],
    sections: [
      { heading: "Name the handoff before naming the technology", paragraphs: ["‘Connect our CRM to operations’ leaves too much undecided. A more useful starting point is: when an approved deal is marked won, create a project record for the delivery team using the agreed client and scope fields.", "That statement identifies a trigger, a destination, and the people affected. It does not yet confirm that either tool exposes the necessary API or that the current subscription includes it."] },
      { heading: "Write down which system owns each field", paragraphs: ["A two-way integration is not just a connector running in both directions. If someone changes a deadline in the CRM while another person changes it in the project tool, a rule must decide which update wins."], items: ["Client identity: use a stable record ID, not a display name that may change.", "Scope: decide whether the project receives a snapshot or future amendments.", "Owner: map users deliberately; do not assign the first account returned by the API.", "Dates: document time zones and the meaning of each date, such as delivery deadline versus next review."] },
      { heading: "Define what should happen when the handoff cannot finish", paragraphs: ["A successful example is only one part of the scope. APIs become unavailable, required fields are missing, and event providers may deliver the same event again.", "A repeated event should be recognizable without treating a second project from the same customer as a duplicate. Store an event or submission reference, confirm the destination write, and expose unresolved outcomes to the responsible person."], items: ["Missing information goes to review rather than receiving a guessed value.", "Retries reuse the original event identity.", "An uncertain response is reconciled before another write is attempted.", "An alert failure does not erase an already-created project."] },
      { heading: "Ask for acceptance checks you can observe", paragraphs: ["The proposal should say how the agreed workflow will be demonstrated with synthetic data. One event creates the correct record; a repeated event does not create another; the wrong account cannot read it; and a failed connection is visible.", "Also name the handover: access, documentation, who monitors failures, and what maintenance or third-party costs are outside the initial build. These details make a project quote more useful than a promise to ‘automate everything’."] },
    ],
  },
  {
    relatedSlugs: ["how-to-scope-a-crm-integration", "client-onboarding-automation-human-review"],
    slug: "native-connector-vs-custom-integration", title: "Native connector or custom integration?", category: "Buying decisions", updatedAt: "2026-09-14",
    summary: "Check what your current tools can already do. Build custom code for a specific gap, not simply because an API exists.",
    takeaways: ["An existing connector is the first option to evaluate, not something to replace by default.", "Check field coverage, permissions, error visibility, and total operating costs.", "Custom development still needs an owner, maintenance, and a clear handover."],
    sections: [
      { heading: "Test the connector against your actual process", paragraphs: ["A product listing that says ‘CRM integration’ does not establish that it supports your custom fields or approval steps. Write down one complete handoff and test it using synthetic records.", "Check the direction of updates. A connector that creates a contact may not update a project, handle deleted records, or distinguish a new engagement from an existing one."] },
      { heading: "Look past the successful first run", paragraphs: ["Compare how each option deals with changes and failures. Native configuration can be the simpler, more maintainable choice when it covers the process. A custom build may be justified when the gap is explicit and important."], items: ["Fields and events: are the required data and triggers available on your current plan?", "Access: can the integration run with the permissions it actually needs?", "Failure handling: can your team see and reconcile an uncertain result?", "Volume: what limits or usage charges apply?", "Ownership: who maintains mappings when a field or API changes?"] },
      { heading: "Custom code is not a way to escape every dependency", paragraphs: ["A custom connector still depends on vendor APIs, credentials, and deployment infrastructure. It may need changes when a provider changes its contract.", "Ask for those dependencies to be named in the proposal. Separate implementation, licenses, hosting, and ongoing support rather than comparing only the initial development fee with a software subscription."] },
      { heading: "Choose the smallest change that covers the gap", paragraphs: ["Sometimes the answer is configuration inside a tool you already use. Sometimes a short workflow on an automation platform is enough. Sometimes a dedicated service is needed to validate records, apply permissions, and coordinate several writes.", "The useful question is not ‘Which option is more advanced?’ It is ‘Which option meets the agreed requirements, and can our team operate it afterward?’"] },
    ],
  },
  {
    relatedSlugs: ["how-to-scope-a-crm-integration", "ai-chatbots-vs-autonomous-agents-small-business-2026"],
    slug: "client-onboarding-automation-human-review", title: "Client onboarding: automate the handoff, keep the review", category: "Client operations", updatedAt: "2026-09-14",
    summary: "Separate routine record creation from the decisions that need a person, including scope changes, missing information, and access approval.",
    takeaways: ["A submitted form is an input, not approval to start every downstream action.", "Make missing information and its owner visible.", "Test access boundaries and repeated submissions with synthetic clients."],
    sections: [
      { heading: "Separate collecting information from accepting it", paragraphs: ["An onboarding form can validate required fields and create a record. That does not mean the scope is approved, the contract is signed, or the information is complete enough to begin delivery.", "Name those states separately. Your team should be able to tell whether it is waiting for the client, an internal reviewer, or a third-party system."] },
      { heading: "Automate the repeatable steps", paragraphs: ["A defined workflow can map approved details into a project record, assign an owner, and prepare a checklist. The exact tools and rules should be confirmed during scoping."], items: ["Use a submission reference so a retry does not create a second onboarding project.", "Record where each required piece of information came from.", "Assign review tasks rather than filling missing fields with plausible values.", "Keep alerts separate from the authoritative record: a missed notification should not mean lost intake."] },
      { heading: "Keep consequential decisions with the right person", paragraphs: ["Changes to scope, commercial terms, or a client's access deserve explicit review. An uploaded document or a message containing ‘approved’ is not always enough evidence.", "If AI helps extract information from documents, validate the extracted fields and preserve the review step. A confident answer from a model is not proof that the document author authorized an action."] },
      { heading: "Test the boundary between two clients", paragraphs: ["A portal needs server-side access checks. Hiding another client's record in the interface is not a security control.", "Use two synthetic clients to exercise read and write access, revoked accounts, and links opened without a session. Add retry and connection-failure checks before inviting real clients. The handover should explain who handles exceptions after launch."] },
    ],
  },
  {
    relatedSlugs: ["client-onboarding-automation-human-review", "15-minute-lead-follow-up-rule-contractors-service-pros"],
    slug: "how-dental-clinic-booked-43-appointments-ai-receptionist", title: "Appointment intake: what to validate before automation", category: "Implementation checklist", publishedAt: "2026-09-08", updatedAt: "2026-09-14",
    summary: "Calendar access, appointment status, privacy, and human review must be defined before an intake assistant handles real requests.",
    disclaimer: "Implementation checklist, not a clinic case study or measured result. This retained URL previously described an illustrative scenario; unsupported appointment and revenue figures have been removed.",
    takeaways: ["A request, a confirmed booking, and an attended appointment are different events.", "Calendar integration does not by itself prevent every scheduling error.", "Clinical decisions and sensitive records need requirements beyond a generic contact form."],
    sections: [
      { heading: "Begin with administrative boundaries", paragraphs: ["Name the appointments and information the workflow may handle, the staff who review requests, and the actions that must remain manual. Medical advice and emergency triage do not belong in a generic booking workflow; clinical escalation needs qualified review."] },
      { heading: "Confirm the calendar write before announcing a booking", paragraphs: ["Checking availability and writing a booking are separate operations. Test concurrent requests, time zones, cancellation rules, and retries. Only a confirmed write should produce a booking confirmation; a notification provider accepting a message does not prove delivery."] },
      { heading: "Minimize the information collected", paragraphs: ["Do not use a public project inquiry form for patient records, insurance identifiers, or clinical documents. Review the applicable privacy requirements, access permissions, retention, and vendor arrangements before a real implementation."] },
      { heading: "Measure the process you actually run", paragraphs: ["Track received requests, staff review, confirmed appointments, attendance, and financial outcomes separately. Without an observed baseline and a defined period, an appointment scenario cannot support a revenue or accuracy claim."] },
    ],
  },
  {
    relatedSlugs: ["what-is-an-ai-agent-harness", "native-connector-vs-custom-integration"],
    slug: "ai-chatbots-vs-autonomous-agents-small-business-2026", title: "Chatbot, workflow, or AI agent: choose by the task", category: "Applied AI", publishedAt: "2026-09-05", updatedAt: "2026-09-14",
    summary: "Answering a question, moving a record, and deciding which tool to call are different jobs. Start with the one you need to improve.",
    takeaways: ["Rules-based automation can be sufficient for structured handoffs.", "Retrieval and guardrails reduce some risks; they do not guarantee zero hallucinations.", "Tool access needs validation, least privilege, and explicit approval boundaries."],
    sections: [
      { heading: "Start with the required action", paragraphs: ["A search interface can help people find an answer. A workflow can move agreed fields between systems. An agent can choose among available actions based on context. These categories overlap, and the label does not establish reliability or commercial value."] },
      { heading: "Do not add reasoning where a rule is enough", paragraphs: ["If the task is to copy approved CRM fields to a project tool, explicit mappings and validation may be easier to test than a model deciding what to do. Consider AI for a genuine requirement, such as extracting information from unstructured text, with an evaluation that can fail."] },
      { heading: "Treat tool calls as requests to validate", paragraphs: ["A model proposing an API call is not authorization to execute it. Check input, the actor's permissions, and the intended record on the server. Approval steps, duplicate handling, and a visible error path still matter.", "Retrieval from company documents does not eliminate unsupported answers. Design a way to decline or ask for review instead of treating confidence as evidence."] },
      { heading: "Demonstrate a workflow, not a conversion promise", paragraphs: ["Use synthetic examples to test successful requests, missing information, unauthorized access, and failed connections. Conversion and cost outcomes require measurement in the actual operation; a conversational interface alone does not prove them."] },
    ],
  },
  {
    relatedSlugs: ["client-onboarding-automation-human-review", "how-dental-clinic-booked-43-appointments-ai-receptionist"],
    slug: "15-minute-lead-follow-up-rule-contractors-service-pros", title: "Lead follow-up needs an owner, not just a timer", category: "Sales operations", publishedAt: "2026-09-02", updatedAt: "2026-09-14",
    summary: "Build an inbound process around permission, a responsible person, and a next action. Stop follow-ups when the conversation changes.",
    takeaways: ["Receipt of a form is not a human response or a qualified opportunity.", "A reply, opt-out, hard bounce, or changed stage must interrupt pending follow-ups.", "Silence is not proof of a price objection or permission to send a newsletter."],
    sections: [
      { heading: "Make the first handoff visible", paragraphs: ["Persist the request, assign a responsible person, and record the next action. A receipt email can acknowledge submission, but it is not the first human response. Do not publish a response-time promise until the team can support it."] },
      { heading: "Base the next message on the current conversation", paragraphs: ["Before a follow-up, check whether the prospect replied, requested another date, received a proposal, or asked to stop. A schedule prepared yesterday may no longer be appropriate today.", "The first response should ask only for missing details. Do not repeat a long qualification questionnaire when the prospect has already described the process and tools."] },
      { heading: "Treat suppression as durable state", paragraphs: ["Record requests to stop and confirmed hard bounces so a new import or project does not silently restart proactive email. Responding to an inquiry, sending a newsletter, and outbound prospecting are separate purposes.", "When a provider times out, reconcile the result before sending again. A retry must not turn uncertainty into duplicate messages."] },
      { heading: "Measure contracts and receipts separately", paragraphs: ["Count valid inquiries, qualification, proposals, signed agreements, and payments as distinct occurrences. Email opens do not prove interest or authorize a stage change. No universal follow-up timer guarantees a sale; measure the operation you actually run."] },
    ],
  },
];
export const blogArticles: BlogArticle[] = articleContent.map(article => ({
  ...article, title: articleTitles[article.slug] ?? article.title,
}));

export function readingMinutes(article: BlogArticle) {
  const words = [article.summary, ...article.takeaways, ...article.sections.flatMap(s => [s.heading, ...s.paragraphs, ...(s.items || []), ...(s.steps || []), s.table?.caption || "", ...(s.table?.headers || []), ...(s.table?.rows.flat() || [])])].join(" ").split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}
