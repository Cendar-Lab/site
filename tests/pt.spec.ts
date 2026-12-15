import { expect, test } from "@playwright/test";

const pages = [
  { path: "/pt", h1: "Dado jurídico que se confere, agente que cita a fonte." },
  { path: "/pt/agentes/juridico", h1: "Agente de IA que cita a fonte em cada resposta." },
  { path: "/pt/agentes/setor-publico", h1: "Análise de edital com cada exigência ligada ao item." },
];

test("páginas em português: idioma, título, canônica e sem rolagem lateral", async ({ page, baseURL }) => {
  for (const item of pages) {
    await page.goto(item.path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(item.h1);
    await expect(page.locator('div[lang="pt-BR"]').first()).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}${item.path}`);
    await expect(page.getByLabel("O que o agente precisa fazer?", { exact: true })).toBeVisible();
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
