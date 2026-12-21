// Placar em português do teste de 17/12/2026, refeito em 20/12/2026 com a amostra v0.2 (juridico-dataset,
// docs/correcoes-v0.2.md). Os números são os da tabela do post em lib/blog-content/legal-benchmark.ts;
// legal-benchmark-pt.test.ts falha se os dois divergirem.
export const aiTestPath = "/pt/teste-ia-juridica";
export const aiTestQuestions = 119;
// Estudo em PDF, gerado por estudo/gerar.ts no juridico-dataset. Mudou o placar: gerar e trocar os dois arquivos.
export const aiTestStudy = { pt: "/downloads/cendar-lab-teste-ia-juridica.pdf", en: "/downloads/cendar-lab-brazilian-legal-ai-test.pdf" };

export const aiTestResults = [
  { id: "openai/gpt-6.2-sol", name: "GPT-6.2 Sol", correct: 103, overall: "86,6%", constitution: "98,3%", precedents: "75,0%" },
  { id: "google/gemini-4-hydrogen", name: "Gemini 4 Hydrogen", correct: 91, overall: "76,5%", constitution: "89,8%", precedents: "63,3%" },
  { id: "anthropic/claude-sonnet-5.5", name: "Claude Sonnet 5.5", correct: 86, overall: "72,3%", constitution: "86,4%", precedents: "58,3%" },
  { id: "deepseek/deepseek-v3.2", name: "DeepSeek V3.2", correct: 50, overall: "42,0%", constitution: "42,4%", precedents: "41,7%" },
];
