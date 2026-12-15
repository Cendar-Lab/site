import { expect, test } from "@playwright/test";
import { openDatasets, githubUrl } from "../lib/datasets";

const graphOf = async (page: import("@playwright/test").Page) =>
  (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap(text => JSON.parse(text)["@graph"] || []);

test("datasets index lists every open dataset in a data catalog", async ({ page, baseURL }) => {
  await page.goto("/datasets");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Domain data for pre-training, post-training, RL and RAG.");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}/datasets`);
  await expect(page.locator("#open article")).toHaveCount(openDatasets.length);
  const catalog = (await graphOf(page)).find(item => item["@type"] === "DataCatalog");
  expect(catalog.dataset.map((item: { "@id": string }) => item["@id"])).toEqual(openDatasets.map(dataset => `${baseURL}/datasets/${dataset.slug}#dataset`));
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

for (const dataset of openDatasets) {
  test(`${dataset.slug}: figures, limits, Dataset markup and source link`, async ({ page, baseURL }) => {
    const path = `/datasets/${dataset.slug}`;
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(dataset.name);
    await expect(page).toHaveTitle(`${dataset.name} | Cendar Lab`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}${path}`);
    for (const limit of dataset.limits) await expect(page.getByText(limit, { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "View on GitHub" })).toHaveAttribute("href", githubUrl(dataset));
    const schema = (await graphOf(page)).find(item => item["@type"] === "Dataset");
    expect(schema).toMatchObject({ name: dataset.name, description: dataset.description, license: "https://opensource.org/licenses/MIT", isAccessibleForFree: true, sameAs: githubUrl(dataset) });
    expect(schema.description.length).toBeGreaterThanOrEqual(50);
    expect(schema.distribution[0].contentUrl).toBe(`${githubUrl(dataset)}/archive/refs/heads/main.zip`);
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}

test("agents page explains the process and is discoverable", async ({ page, request, baseURL }) => {
  await page.goto("/agents");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Agents that stay inside one domain.");
  await expect(page.locator("#process li")).toHaveCount(4);
  await expect(page.locator("#research")).toContainText("no public demo");
  expect((await graphOf(page)).find(item => item["@type"] === "Service").provider["@id"]).toBe(`${baseURL}/#organization`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const llms = await (await request.get("/llms.txt")).text();
  for (const path of ["/datasets", "/agents", ...openDatasets.map(dataset => `/datasets/${dataset.slug}`)]) {
    expect(sitemap).toContain(`${baseURL}${path}`);
    expect(llms).toContain(`${baseURL}${path}`);
  }
});

test("unknown dataset is a 404", async ({ request }) => {
  expect((await request.get("/datasets/not-a-dataset")).status()).toBe(404);
});

test("each dataset links to its field note, and removed articles redirect", async ({ page, request }) => {
  for (const dataset of openDatasets.filter(item => item.article)) {
    await page.goto(`/datasets/${dataset.slug}`);
    await page.getByRole("link", { name: dataset.article!.title }).click();
    await expect(page).toHaveURL(new RegExp(`/blog/${dataset.article!.slug}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  const moved = await request.get("/blog/aeo-vs-geo-vs-seo", { maxRedirects: 0 });
  expect(moved.status()).toBe(308);
  expect(moved.headers().location).toBe("/blog/what-is-aeo-and-how-it-relates-to-seo");
});
