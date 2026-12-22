export const events = ["page_view", "work_open", "project_open", "resume_view", "resume_download", "github_click", "linkedin_click", "email_click", "contact_open", "form_start", "lead_sent", "game_open"] as const;
export const consentVersion = "project-inquiry-2026-09-14";
export const budgetRanges = ["", "under-3000", "3000-10000", "over-10000", "not-sure"] as const;
export function sourceCategory(value: unknown) {
  const source = typeof value === "string" ? value.toLowerCase() : "";
  return ["linkedin", "github", "base", "direct", "google", "meta", "instagram", "facebook", "imprensa", "email"].includes(source) ? source : "other";
}
export type Lead = {
  name: string; email: string; phone: string; company: string; role: string; message: string;
  companyWebsite: string; tools: string; timeline: string; budgetRange: string;
  source: string; consent: true; consentVersion: string; entryPoint?: "home" | "workflow" | "blog" | "pt" | "legal" | "teste";
};
export class FieldError extends Error {
  constructor(public field: string, message: string) { super(message); }
}
const string = (value: unknown) => typeof value === "string" ? value.trim() : "";
export function parsePhone(raw: unknown): string {
  const value = string(raw);
  if (!value) return "";
  const digits = (value.match(/\d/g) ?? []).length;
  if (value.length > 32 || digits < 7 || digits > 15 || !/^[+()\d\s.-]+$/.test(value))
    throw new FieldError("phone", "Please check the phone number, or leave it blank.");
  return value;
}
function companyUrl(raw: unknown) {
  const value = string(raw);
  if (!value) return "";
  try {
    if (value.length > 500) throw new Error();
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || !url.hostname.includes(".")) throw new Error();
    return url.href;
  } catch { throw new FieldError("companyWebsite", "Enter a company website using http or https, or leave it blank."); }
}
export function parseLead(value: unknown): Lead {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid form");
  const v = value as Record<string, unknown>;
  if (string(v.website)) throw new Error("Unable to accept this submission.");
  const lead: Lead = {
    name: string(v.name), email: string(v.email), company: string(v.company), message: string(v.message),
    phone: parsePhone(v.phone), role: string(v.role), companyWebsite: companyUrl(v.companyWebsite),
    tools: string(v.tools), timeline: string(v.timeline), budgetRange: string(v.budgetRange),
    source: sourceCategory(v.source), consent: true, consentVersion,
  };
  if (v.entryPoint !== undefined) {
    if (!["home", "workflow", "blog", "pt", "legal", "teste"].includes(String(v.entryPoint))) throw new Error("Invalid entry point");
    lead.entryPoint = v.entryPoint as Lead["entryPoint"];
  }
  if (!lead.name || lead.name.length > 100) throw new FieldError("name", "Enter your name (up to 100 characters).");
  if (lead.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) throw new FieldError("email", "Enter a valid email address.");
  if (!lead.company || lead.company.length > 140) throw new FieldError("company", "Enter your company name (up to 140 characters).");
  if (lead.message.length < 10 || lead.message.length > 3000) throw new FieldError("message", "Please describe the data or agent you need (10–3000 characters).");
  for (const [field, max] of [["role", 140], ["tools", 500], ["timeline", 200]] as const)
    if (lead[field].length > max) throw new FieldError(field, `Use no more than ${max} characters.`);
  if (!(budgetRanges as readonly string[]).includes(lead.budgetRange)) throw new FieldError("budgetRange", "Choose a budget option, or leave it blank.");
  if (v.consent !== true) throw new FieldError("consent", "Please allow us to respond to your project inquiry.");
  return lead;
}
export const isSubmissionId = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
export function parseEvent(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid event");
  const v = value as Record<string, unknown>;
  if (v.consent !== true || typeof v.event !== "string" || !events.includes(v.event as typeof events[number])) throw new Error("Invalid event");
  return { event: v.event, source: sourceCategory(v.source), project: ["atlas", "logos", "gateway", "artemis", "arquimedes"].includes(string(v.project)) ? string(v.project) : null };
}
