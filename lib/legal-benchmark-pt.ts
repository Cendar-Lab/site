// Placar em português do teste de 17/12/2026 (amostra v0.1). Os números são os da tabela do post em
// lib/blog-content/legal-benchmark.ts; legal-benchmark-pt.test.ts falha se os dois divergirem.
export const aiTestPath = "/pt/teste-ia-juridica";
export const aiTestQuestions = 240;

export const aiTestResults = [
  { id: "openai/gpt-6.2-sol", name: "GPT-6.2 Sol", correct: 155, overall: "64,6%", constitution: "83,3%", precedents: "48,3%", decisions: "78,3%" },
  { id: "google/gemini-4-hydrogen", name: "Gemini 4 Hydrogen", correct: 146, overall: "60,8%", constitution: "81,7%", precedents: "43,3%", decisions: "75,0%" },
  { id: "anthropic/claude-sonnet-5.5", name: "Claude Sonnet 5.5", correct: 123, overall: "51,2%", constitution: "71,7%", precedents: "31,7%", decisions: "70,0%" },
  { id: "deepseek/deepseek-v3.2", name: "DeepSeek V3.2", correct: 77, overall: "32,1%", constitution: "40,0%", precedents: "22,5%", decisions: "43,3%" },
];
