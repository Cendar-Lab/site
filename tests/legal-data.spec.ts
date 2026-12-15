import { expect, test } from "@playwright/test";

const pages = [
  { path: "/datasets/brazilian-legal-data", lang: "en", h1: "Brazilian law, with an answer you can check.", other: "/pt/dados-juridicos", name: "Your name", cta: "Request the sample" },
  { path: "/pt/dados-juridicos", lang: "pt-BR", h1: "Direito brasileiro em dados, com resposta que se confere.", other: "/datasets/brazilian-legal-data", name: "Seu nome", cta: "Pedir a amostra" },
];

for (const p of pages) {
  test(`legal dataset page ${p.path} renders, links its pair and fits small screens`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(p.path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.h1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${p.path}$`));
    await expect(page.locator(`link[rel="alternate"][hreflang="pt-BR"]`)).toHaveAttribute("href", /\/pt\/dados-juridicos$/);
    await expect(page.locator(`main a[href="${p.other}"]`)).toBeVisible();
    // Os números do STJ aparecem uma vez, na camada de precedentes.
    await expect(page.locator("#layers")).toContainText("41");
    const types = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(types.join(" ")).toContain('"Dataset"');
    expect(types.join(" ")).toContain('"FAQPage"');
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.getByRole("link", { name: p.cta }).first().click();
    await expect(page.getByLabel(p.name, { exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("formulário do dataset jurídico pergunta a tarefa e envia com origem legal", async ({ page }) => {
  await page.goto("/pt/dados-juridicos");
  const form = page.locator("#project-inquiry");
  await form.getByRole("button", { name: "Pedir a amostra", exact: true }).click();
  await expect(form.getByRole("alert")).toContainText("Informe seu nome");
  await form.getByLabel("Seu nome", { exact: true }).fill("Teste Sintético");
  await form.getByLabel("E-mail de trabalho", { exact: true }).fill("teste-juridico@example.com");
  await form.getByLabel("Escritório ou empresa", { exact: true }).fill("Laboratório Exemplo");
  await form.getByLabel("Que tarefa jurídica você vai treinar ou avaliar?", { exact: true }).fill("Teste sintético: avaliar um modelo com os temas repetitivos do STJ.");
  await form.locator('[name="consent"]').check();
  const received = page.waitForResponse(r => r.url().endsWith("/api/contact"));
  await form.getByRole("button", { name: "Pedir a amostra", exact: true }).click();
  const response = await received;
  expect(response.status()).toBe(201);
  expect(response.request().postDataJSON()).toMatchObject({ entryPoint: "legal", consent: true });
  await expect(page.getByRole("status")).toContainText("Recebido");
});
