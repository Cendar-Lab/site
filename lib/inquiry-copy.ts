// Presentation copy only.
export type InquiryEntryPoint = "home" | "blog";
export type InquiryCopy = { label: string; help: string; example: string };

export const inquiryCopy: InquiryCopy = {
  label: "Which data or agent do you need?",
  help: "Share the domain, language, training stage (pre-training, post-training, RL or RAG) and rough volume. Do not send credentials or private data.",
  example: "“We need Portuguese legal-reasoning data with checkable answers for RL. Can you share a sample and the license terms?”",
};
