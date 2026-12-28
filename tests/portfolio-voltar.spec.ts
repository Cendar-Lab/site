import { expect, test } from "@playwright/test";

/** Se falhar, quem toca numa pergunta no celular não vê a resposta, ou o voltar troca o endereço e não a tela. */
test("tocar numa pergunta mostra a resposta, e o voltar volta", async ({ page }) => {
  await page.goto("/pt/portfolio/agente-juridico");
  const pergunta = page.getByRole("region", { name: "Pergunta e resposta" }).getByRole("heading");
  const primeira = await pergunta.innerText();
  await page.locator('a[href="#a04"]').first().click();
  await expect(pergunta).not.toHaveText(primeira);
  await expect(pergunta).toBeInViewport();
  await page.goBack();
  await expect(pergunta).toHaveText(primeira);
  await page.goto("/pt/portfolio");
  const h1 = page.getByRole("heading", { level: 1 }), titulo = await h1.innerText();
  await page.locator('a[href="#pergunta"]').first().click();
  await page.locator('main a[href="/pt/portfolio/agente-juridico"]').first().click();
  await expect(h1).not.toHaveText(titulo);
  await page.goBack();
  await expect(h1).toHaveText(titulo);
});
