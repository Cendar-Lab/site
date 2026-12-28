import { expect, test, type Page } from "@playwright/test";

const semRolarDeLado = async (page: Page) => {
  for (const width of [320, 360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), String(width)).toBe(true);
  }
};

/** Se falhar, quem abre o link compartilhado não consegue responder à pergunta nem ver a lei. */
for (const { path, h1, errada, veredito, oficial, agente } of [
  { path: "/pt/portfolio", h1: "A IA fala. O código confere.", errada: "44 horas", veredito: "Não confere. A lei diz 42.", oficial: "Ler a lei na Câmara", agente: "Ver as outras perguntas" },
  { path: "/portfolio", h1: "AI talks. Code checks.", errada: "44 hours", veredito: "It does not check out. The law says 42.", oficial: "Open the official text", agente: "See the other questions, in Portuguese" },
]) test(`${path}: the visitor answers, the law shows up and nothing scrolls sideways`, async ({ page }) => {
  await page.goto(path);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(h1);
  await expect(page.getByText(veredito)).toHaveCount(0);
  await page.getByRole("button", { name: errada, exact: true }).click();
  await expect(page.getByText(veredito)).toBeVisible();
  await expect(page.getByRole("link", { name: oficial })).toHaveAttribute("href", /^https:\/\/www2\.camara\.leg\.br\/.*emendaconstitucional-141/);
  await expect(page.locator('main a[data-track="game_open"]')).toHaveCount(2);
  await semRolarDeLado(page);
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => [...document.images].filter(i => i.complete && !i.naturalWidth).length)).toBe(0);
  await page.getByRole("link", { name: agente }).click();
  await expect(page).toHaveURL(/\/pt\/portfolio\/agente-juridico$/);
});

test("the legal agent: a question has its own link, its mistake is shown, and pasted text is checked against the law", async ({ page }) => {
  await page.goto("/pt/portfolio/agente-juridico#d15");
  const cartao = page.getByRole("region", { name: "Pergunta e resposta" });
  await expect(cartao.getByRole("heading")).toContainText("aluguel de poucos dias por aplicativo");
  await expect(cartao).toContainText("Resposta errada");
  await expect(cartao).toContainText("Por que falhou:");
  await page.getByRole("link", { name: "Hoje, qual é o máximo de horas normais de trabalho por semana, sem contar hora extra?" }).click();
  await expect(cartao).toContainText("42 (quarenta e duas) horas semanais");
  await cartao.getByRole("button", { name: "De memória" }).click();
  await expect(cartao).toContainText("Resposta errada");
  await page.getByLabel("Resposta do chatbot, petição ou qualquer texto com artigos").fill("Vale o art. 5º, LXXXII, da Constituição. Vale também o art. 7º, XIII, da Constituição.");
  await page.getByRole("button", { name: "Conferir os artigos" }).click();
  await expect(page.locator("form").last()).toContainText("2 artigos ou temas: 1 existe, 1 não existe.");
  await semRolarDeLado(page);
});
