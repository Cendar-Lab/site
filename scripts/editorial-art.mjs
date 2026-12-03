import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const output = fileURLToPath(new URL("../public/images/blog/", import.meta.url));
await mkdir(output, { recursive: true });

const escape = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const line = (x1, y1, x2, y2, color = "#ae6847") => `<path d="M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`;
const box = (x, y, w, h, label, sub = "", fill = "#f7f8f4") => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${fill}" stroke="#c7d5cd" stroke-width="2"/><text x="${x + 25}" y="${y + 45}" class="box-title">${escape(label)}</text>${sub ? `<text x="${x + 25}" y="${y + 77}" class="box-sub">${escape(sub)}</text>` : ""}</g>`;
const pill = (x, y, label) => `<g><rect x="${x}" y="${y}" width="${Math.max(105, label.length * 11 + 28)}" height="38" rx="19" fill="#e9eee8"/><text x="${x + 16}" y="${y + 25}" class="pill">${escape(label)}</text></g>`;

const designs = [
  {
    slug: "mcp-transport-2026", eyebrow: "MCP / PROTOCOL BOUNDARIES", title: "Connection is not policy", subtitle: "Stdio and Streamable HTTP connect a host to tools.",
    scene: `${box(70, 300, 292, 130, "Host + client", "Context · permission")}${line(362, 365, 410, 365)}${box(414, 300, 352, 130, "MCP transport", "Stdio · Streamable HTTP", "#e9eee8")}${line(766, 365, 814, 365)}${box(818, 300, 315, 130, "Tool server", "Auth · data · action")}`,
  },
  {
    slug: "september-model-updates", eyebrow: "MODEL RELEASES / SEPTEMBER 2026", title: "Choose by task", subtitle: "Jev, GPT-6 and Claude 5.1: claims to evaluate.",
    scene: `${box(70, 285, 310, 125, "Jev", "Typed decisions")}${box(445, 285, 310, 125, "GPT-6 Sol / Luna", "Coding and agents")}${box(820, 285, 310, 125, "Claude 5.1", "Work and coding")}${line(220, 410, 220, 435)}${line(600, 410, 600, 435)}${line(975, 410, 975, 435)}${box(300, 438, 600, 90, "Your evaluation", "Task · access · quality · cost", "#e9eee8")}`,
  },
  {
    slug: "jev-decision-model", eyebrow: "MODEL RELEASE / TYPESAFE AI", title: "Jev: typed decisions", subtitle: "State in. Bounded answers out. Action stays in code.",
    scene: `${box(72, 275, 236, 130, "Application state", "A real intake record")}${line(308, 340, 373, 340)}${box(375, 248, 320, 184, "Jev questions", "Choice · Score · Noul", "#e9eee8")}${line(695, 340, 755, 340)}${box(758, 275, 364, 130, "Code-owned gate", "Threshold · review · action")}`,
  },
  {
    slug: "coding-harnesses", eyebrow: "AGENT ENGINEERING / CODING TOOLS", title: "Compare the whole loop", subtitle: "Model, context, tools, permissions and review.",
    scene: `${box(70, 255, 290, 80, "Codex", "", "#f7f8f4")}${box(70, 350, 290, 80, "Claude Code", "", "#f7f8f4")}${box(70, 445, 290, 80, "Pi", "", "#f7f8f4")}${line(360, 294, 410, 294)}${line(360, 390, 410, 390)}${line(360, 484, 410, 484)}${box(414, 255, 344, 270, "Harness boundary", "Context · execution · state", "#e9eee8")}${line(758, 390, 810, 390)}${box(814, 337, 305, 106, "Review the diff", "Tests · permissions · cost")}`,
  },
  {
    slug: "sandbox-microvm", eyebrow: "AGENT INFRASTRUCTURE / ISOLATION", title: "Where is the boundary?", subtitle: "Policy, process and guest isolation answer different questions.",
    scene: `<rect x="75" y="248" width="1035" height="275" rx="30" fill="#e9eee8" stroke="#c7d5cd" stroke-width="3"/><text x="105" y="288" class="box-title">Host policy</text><rect x="196" y="310" width="790" height="180" rx="26" fill="#d5e2da" stroke="#adbcaf" stroke-width="3"/><text x="226" y="348" class="box-title">MicroVM guest</text>${box(345, 379, 490, 80, "Untrusted code", "", "#f7f8f4")}${pill(882, 267, "Network rules")}`,
  },
  {
    slug: "hugging-face-models", eyebrow: "MODEL SELECTION / HUGGING FACE", title: "Choose with evidence", subtitle: "A model card is the start of the evaluation.",
    scene: `${box(67, 300, 242, 130, "Task fit", "Input · output · language")}${line(309, 365, 341, 365)}${box(344, 300, 242, 130, "Model card", "Use · limits · license")}${line(586, 365, 619, 365)}${box(622, 300, 242, 130, "Hardware", "Memory · latency · load")}${line(864, 365, 896, 365)}${box(899, 300, 242, 130, "Your eval", "Errors · cost · revision")}`,
  },
  {
    slug: "agent-orchestration", eyebrow: "AGENT SYSTEMS / TASK GRAPHS", title: "Handoffs with ownership", subtitle: "Parallelize independent work; verify where paths meet.",
    scene: `${box(67, 314, 220, 104, "Task owner", "Scope · acceptance")}${line(287, 365, 363, 303)}${line(287, 365, 363, 427)}${box(366, 255, 250, 96, "Worker A", "Source research")}${box(366, 381, 250, 96, "Worker B", "Implementation")}${line(616, 303, 694, 365)}${line(616, 427, 694, 365)}${box(697, 314, 200, 104, "Join + check", "Evidence first", "#e9eee8")}${line(897, 365, 927, 365)}${box(930, 314, 220, 104, "Human gate", "Approve action")}`,
  },
  {
    slug: "voice-ai-service", eyebrow: "SERVICE / VOICE AI SYSTEMS", title: "Make the handoff explicit", subtitle: "Conversation, verified action and human fallback.",
    scene: `${box(68, 305, 245, 120, "Caller audio", "Telephony input")}${line(313, 365, 350, 365)}${box(354, 305, 245, 120, "Voice pipeline", "Listen · decide · speak", "#e9eee8")}${line(599, 365, 636, 365)}${box(640, 305, 245, 120, "Checked tool", "Confirm the write")}${line(885, 365, 922, 365)}${box(926, 305, 222, 120, "Human fallback", "When needed")}`,
  },
  {
    slug: "ai-workload-service", eyebrow: "SERVICE / MODEL INFRASTRUCTURE", title: "Size from the workload", subtitle: "Traffic, model fit, deployment and measured cost.",
    scene: `${box(68, 305, 245, 120, "Real prompts", "Volume · concurrency")}${line(313, 365, 350, 365)}${box(354, 305, 245, 120, "Candidate model", "Quality · memory", "#e9eee8")}${line(599, 365, 636, 365)}${box(640, 305, 245, 120, "Serving path", "API or dedicated")}${line(885, 365, 922, 365)}${box(926, 305, 222, 120, "Operations", "Latency · cost")}`,
  },
  {
    slug: "sre-agent-service", eyebrow: "SERVICE / SRE AGENTS", title: "Investigate before acting", subtitle: "Evidence and a human gate around production changes.",
    scene: `${box(68, 305, 245, 120, "Telemetry", "Logs · traces · alerts")}${line(313, 365, 350, 365)}${box(354, 305, 245, 120, "Investigation", "Read-only tools", "#e9eee8")}${line(599, 365, 636, 365)}${box(640, 305, 245, 120, "Proposal", "Evidence + runbook")}${line(885, 365, 922, 365)}${box(926, 305, 222, 120, "Human gate", "Approve change")}`,
  },
];

for (const design of designs) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title desc"><title id="title">${escape(design.title)}</title><desc id="desc">${escape(design.subtitle)}</desc><style>text{font-family:Arial,Helvetica,sans-serif}.eyebrow{font-size:19px;letter-spacing:3px;font-weight:700;fill:#ae6847}.title{font-size:56px;font-weight:700;fill:#243c36;letter-spacing:-2px}.subtitle{font-size:25px;fill:#52685d}.box-title{font-size:25px;font-weight:700;fill:#243c36}.box-sub{font-size:19px;fill:#52685d}.pill{font-size:16px;font-weight:700;fill:#243c36}.footer{font-size:18px;fill:#52685d}</style><rect width="1200" height="630" fill="#f7f8f4"/><path d="M0 0H1200V12H0Z" fill="#ae6847"/><text x="68" y="65" class="eyebrow">${escape(design.eyebrow)}</text><text x="68" y="143" class="title">${escape(design.title)}</text><text x="68" y="190" class="subtitle">${escape(design.subtitle)}</text>${design.scene}<path d="M68 560H1132" stroke="#c7d5cd" stroke-width="2"/><text x="68" y="596" class="footer">Cendar Lab · Field notes</text><text x="1072" y="597" class="footer">cl.</text></svg>`;
  await Bun.write(`${output}${design.slug}.svg`, svg);
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(`${output}${design.slug}.png`);
  console.log(design.slug);
}
