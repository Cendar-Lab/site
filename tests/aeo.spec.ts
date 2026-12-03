import { expect, test } from "@playwright/test";
import { aeo } from "../lib/aeo";

const path = "/services/aeo";

test("AEO service is discoverable, scoped and honest about measurement", async ({ page, request, baseURL }, info) => {
  const response = await request.get(path);
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain("Answer Engine Optimization");
  expect(html).toContain("B2B email marketing");
  await page.goto(path);
  await expect(page).toHaveTitle("AEO Services for B2B & AI Search Visibility | Cendar Lab");
  await expect(page.locator("main h1")).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}${path}`);
  await expect(page.getByRole("heading", { name: "Know what to fix. Have a team that can build it." })).toBeVisible();
  await expect(page.locator("main")).toContainText("No provider can guarantee that an AI system will cite a page");
  await expect(page.locator("main")).toContainText("a contact form is not newsletter permission");
  await expect(page.locator("main")).not.toContainText(/#1 rankings|guaranteed citations|certified AEO|3 slots/i);
  const graph = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap(text => JSON.parse(text)["@graph"] || []);
  const service = graph.find(item => item["@type"] === "Service");
  expect(service.name).toBe("AEO Services & Technical Implementation");
  expect(service.description).toBe(aeo.description);
  expect(service.url).toBe(`${baseURL}${path}`);
  expect(service.provider["@id"]).toBe(`${baseURL}/#organization`);
  expect(service).not.toHaveProperty("aggregateRating");
  // Every published question and answer must exist on the page itself, not only in the markup.
  const faq = graph.find(item => item["@type"] === "FAQPage");
  expect(faq.mainEntity.map((item: { name: string }) => item.name)).toEqual(aeo.faqs.map(([question]) => question));
  for (const [question, answer] of aeo.faqs) {
    await expect(page.locator("#main")).toContainText(question);
    await expect(page.locator("#main")).toContainText(answer);
  }
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width === 390 || width === 1280) await page.screenshot({ path: info.outputPath(`aeo-${width}.png`), fullPage: true });
  }
  await page.getByRole("link", { name: "Request an AEO audit", exact: true }).click();
  await expect(page.getByLabel("Your name", { exact: true })).toBeInViewport();
  for (const route of ["/sitemap.xml", "/llms.txt"]) {
    const discovery = await request.get(route);
    expect(discovery.status()).toBe(200);
    expect(await discovery.text()).toContain(path);
  }
  await page.goto("/");
  await page.getByRole("link", { name: "Explore AEO services", exact: true }).first().click();
  await expect(page).toHaveURL(new RegExp(`${path}$`));
});
