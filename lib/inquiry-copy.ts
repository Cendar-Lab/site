// Presentation copy only.
export type InquiryEntryPoint = "home" | "blog" | "pt" | "legal" | "teste";
export type Locale = "en" | "pt";
export type InquiryCopy = { label: string; help: string; example: string; submit?: string; messageError?: string };

export const inquiryCopy: InquiryCopy = {
  label: "Which data or agent do you need?",
  help: "Share the domain, language, training stage (pre-training, post-training, RL or RAG) and rough volume. Do not send credentials or private data.",
  example: "“We need Portuguese legal-reasoning data with checkable answers for RL. Can you share a sample and the license terms?”",
};

export const inquiryCopyPt: InquiryCopy = {
  label: "O que o agente precisa fazer?",
  help: "Conte a tarefa, o volume por mês e onde estão os documentos hoje. Não envie senhas nem documentos de clientes.",
  example: "“Somos 18 advogados. Queremos um agente que responda dúvidas sobre os nossos modelos de contrato, citando a cláusula.”",
};

/** Every visible string of the project form, per language. Server-side validation stays in English; pt maps it by field. */
export const formCopy = {
  en: {
    name: "Your name", email: "Work email", company: "Company name", required: "Required", optional: "Optional",
    checkField: "Please check the highlighted field.", checkList: "Please check the following:",
    invalid: "Unable to accept this submission. Please check the form.", legend: "Your project inquiry",
    details: "Add project details (optional)", website: "Company website", tools: "Tools you use today", timeline: "Timing or deadline",
    budget: "Budget range (USD, optional)", budgetOptions: ["Select an option", "Under $3,000", "$3,000–$10,000", "Over $10,000", "Not sure yet"],
    noSecrets: "Please do not send passwords, API keys, confidential documents, or sensitive personal information.",
    consent: "You may use these details to respond to my project inquiry.", privacy: "Privacy notice",
    sending: "Sending...", retry: "Retry this inquiry", submit: "Send my project request", another: "Discuss another project",
    sent: "Thanks — your project inquiry has been received. We will review it and contact you using the details you provided.",
    uncertain: "We could not confirm receipt. Your message is still here. Retry to confirm the same inquiry without creating a second submission. Keep this page open while we confirm receipt.",
    errors: {} as Record<string, string>,
  },
  pt: {
    name: "Seu nome", email: "E-mail de trabalho", company: "Escritório ou empresa", required: "Obrigatório", optional: "Opcional",
    checkField: "Confira o campo destacado.", checkList: "Confira:",
    invalid: "Não foi possível enviar. Confira o formulário.", legend: "Seu pedido de diagnóstico",
    details: "Mais detalhes (opcional)", website: "Site", tools: "Sistemas que vocês usam hoje", timeline: "Prazo",
    budget: "Orçamento (opcional)", budgetOptions: ["Escolha uma opção", "Até R$ 15 mil", "R$ 15 mil a R$ 50 mil", "Acima de R$ 50 mil", "Ainda não sei"],
    noSecrets: "Não envie senhas, chaves de acesso, documentos de clientes ou dados pessoais sensíveis.",
    consent: "Vocês podem usar estes dados para responder ao meu pedido.", privacy: "Aviso de privacidade (em inglês)",
    sending: "Enviando...", retry: "Tentar de novo", submit: "Pedir meu diagnóstico", another: "Enviar outro pedido",
    sent: "Recebido. Vamos ler o seu pedido e responder pelo e-mail informado.",
    uncertain: "Não conseguimos confirmar o recebimento. Sua mensagem continua aqui: tente de novo, sem risco de enviar duas vezes.",
    errors: {
      name: "Informe seu nome (até 100 caracteres).", email: "Informe um e-mail válido.",
      company: "Informe o escritório ou a empresa (até 140 caracteres).", message: "Descreva o que o agente precisa fazer (10 a 3.000 caracteres).",
      phone: "Confira o telefone, ou deixe em branco.", companyWebsite: "Informe um site com http ou https, ou deixe em branco.",
      budgetRange: "Escolha uma opção de orçamento, ou deixe em branco.", consent: "Marque a autorização para podermos responder.",
      role: "Use no máximo 140 caracteres.", tools: "Use no máximo 500 caracteres.", timeline: "Use no máximo 200 caracteres.",
    } as Record<string, string>,
  },
} as const;

/** Teste de IA jurídica: a conversa começa pela IA que o escritório já usa. */
const aiTestInquiryCopy: InquiryCopy = {
  label: "Que IA vocês usam, e para quê?",
  help: "Diga a ferramenta, a área e um exemplo de tarefa. Não envie senhas nem documentos de clientes.",
  example: "“Somos 22 advogados, área trabalhista. Usamos o ChatGPT para resumir processos e queremos saber quanto ele erra.”",
  submit: "Pedir o teste",
  messageError: "Conte que IA vocês usam e para quê (10 a 3.000 caracteres).",
};

/** Dataset jurídico. */
const legalInquiryCopy: Record<Locale, InquiryCopy> = {
  en: {
    label: "Which legal task are you training or evaluating?",
    help: "Share the layer (Constitution, precedents or decisions), the task, the training stage and the rough volume. Do not send credentials or private data.",
    example: "“We are evaluating a Portuguese legal model on STJ precedents. Can you share the sample, the schema and the license terms?”",
    submit: "Request the sample",
  },
  pt: {
    label: "Que tarefa jurídica você vai treinar ou avaliar?",
    help: "Conte a camada (Constituição, precedentes ou decisões), a tarefa e o volume. Não envie senhas nem dados de clientes.",
    example: "“Vamos avaliar um modelo jurídico em português com os temas do STJ. Podem mandar a amostra, o esquema e a licença?”",
    submit: "Pedir a amostra",
    messageError: "Descreva a tarefa jurídica (10 a 3.000 caracteres).",
  },
};

/** A pergunta, o exemplo e o botão mudam por página; o resto do formulário é o mesmo. */
export function inquiryCopyFor(entryPoint: InquiryEntryPoint, locale: Locale): InquiryCopy {
  if (entryPoint === "legal") return legalInquiryCopy[locale];
  if (entryPoint === "teste") return aiTestInquiryCopy;
  return locale === "pt" ? inquiryCopyPt : inquiryCopy;
}
