import { expect, test } from "@playwright/test";

const pages: { path: string; h1: string; label?: string }[] = [
  { path: "/pt", h1: "Dado jurídico que se confere, agente que cita a fonte." },
  { path: "/pt/teste-ia-juridica", h1: "Testamos 4 IAs na lei brasileira.", label: "Que IA vocês usam, e para quê?" },
  { path: "/pt/agentes/juridico", h1: "Agente de IA que cita a fonte em cada resposta." },
  { path: "/pt/agentes/setor-publico", h1: "Análise de edital com cada exigência ligada ao item." },
  { path: "/pt/blog/como-impedir-ia-de-inventar-jurisprudencia", h1: "Como impedir a IA de inventar jurisprudência", label: "Que IA vocês usam, e para quê?" },
];

test("páginas em português: idioma, título, canônica e sem rolagem lateral", async ({ page, baseURL }) => {
  for (const item of pages) {
    await page.goto(item.path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(item.h1);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}${item.path}`);
    await expect(page.getByLabel(item.label ?? "O que o agente precisa fazer?", { exact: true })).toBeVisible();
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
  await page.goto("/");
  await expect(page.locator('link[rel="alternate"][hreflang="pt-BR"]')).toHaveAttribute("href", `${baseURL}/pt`);
  await expect(page.getByRole("link", { name: "Português" })).toHaveAttribute("href", "/pt");
});

test("formulário em português envia com origem pt e mostra erro em português", async ({ page }) => {
  await page.goto("/pt/agentes/juridico");
  const form = page.locator("#project-inquiry");
  await form.getByRole("button", { name: "Pedir meu diagnóstico", exact: true }).click();
  await expect(form.getByRole("alert")).toContainText("Informe seu nome");
  await form.getByLabel("Seu nome", { exact: true }).fill("Teste Sintético");
  await form.getByLabel("E-mail de trabalho", { exact: true }).fill("teste-pt@example.com");
  await form.getByLabel("Escritório ou empresa", { exact: true }).fill("Escritório Exemplo");
  await form.getByLabel("O que o agente precisa fazer?", { exact: true }).fill("Teste sintético: responder dúvidas sobre modelos de contrato.");
  await form.locator('[name="consent"]').check();
  const received = page.waitForResponse(r => r.url().endsWith("/api/contact"));
  await form.getByRole("button", { name: "Pedir meu diagnóstico", exact: true }).click();
  const response = await received;
  expect(response.status()).toBe(201);
  expect(response.request().postDataJSON()).toMatchObject({ entryPoint: "pt", consent: true });
  await expect(page.getByRole("status")).toContainText("Recebido");
});

test("teste de IA jurídica: placar, acerto por área e pedido com página e origem", async ({ page }) => {
  await page.goto("/pt/teste-ia-juridica?utm_source=google");
  await expect(page.locator("figure li")).toHaveCount(4);
  const table = page.getByRole("region", { name: "Acerto por área" });
  await expect(table).toBeHidden();
  await page.getByText("Ver o acerto por área").click();
  await expect(table.getByRole("row")).toHaveCount(5);
  await page.setViewportSize({ width: 320, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // O anúncio continua sendo a origem mesmo se a pessoa passear pelo menu antes de pedir.
  const menu = page.getByRole("navigation", { name: "Navegação do site" });
  await menu.getByRole("link", { name: "Agentes jurídicos" }).click();
  await expect(page).toHaveURL(/\/pt\/agentes\/juridico$/);
  await menu.getByRole("link", { name: "Teste das IAs" }).click();
  await expect(page).toHaveURL(/\/pt\/teste-ia-juridica$/);
  const form = page.locator("#project-inquiry");
  await form.getByLabel("Seu nome", { exact: true }).fill("Teste Sintético");
  await form.getByLabel("E-mail de trabalho", { exact: true }).fill("teste-ia@example.com");
  await form.getByLabel("Escritório ou empresa", { exact: true }).fill("Escritório Exemplo");
  await form.getByLabel("Que IA vocês usam, e para quê?", { exact: true }).fill("curto");
  await form.locator('[name="consent"]').check();
  await form.getByRole("button", { name: "Pedir o teste", exact: true }).click();
  await expect(form.getByRole("alert")).toContainText("Conte que IA vocês usam");
  await form.getByLabel("Que IA vocês usam, e para quê?", { exact: true }).fill("Teste sintético: ChatGPT para resumir processos.");
  const received = page.waitForResponse(r => r.url().endsWith("/api/contact"));
  await form.getByRole("button", { name: "Pedir o teste", exact: true }).click();
  const response = await received;
  expect(response.status()).toBe(201);
  expect(response.request().postDataJSON()).toMatchObject({ entryPoint: "teste", source: "google", consent: true });
  await expect(page.getByRole("status")).toContainText("Recebido");
});
