import { expect, test } from "@playwright/test";

for (const { path, h1, play, rpg } of [
  { path: "/games", h1: "Defend 15 regions of Brazil.", play: "Play Sentinela", rpg: "Play Pindorama" },
  { path: "/pt/jogos", h1: "Defenda 15 regiões do Brasil.", play: "Jogar Sentinela", rpg: "Jogar Pindorama" },
]) test(`${path}: play link, region switcher, images and no sideways scroll`, async ({ page }) => {
  await page.goto(path);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(h1);
  await expect(page.getByRole("link", { name: play })).toHaveAttribute("href", "https://sentinela.cendarlab.com");
  await expect(page.getByRole("link", { name: rpg })).toHaveAttribute("href", "https://pindorama.cendarlab.com");
  await page.getByRole("button", { name: "Cerrado" }).click();
  await expect(page.locator("figcaption strong")).toHaveText("Cerrado");
  await expect(page.getByRole("button", { name: "Cerrado" })).toHaveAttribute("aria-pressed", "true");
  for (const width of [320, 360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), String(width)).toBe(true);
  }
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => [...document.images].filter(i => i.complete && !i.naturalWidth).length)).toBe(0);
});
