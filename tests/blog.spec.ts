import { expect, test } from "@playwright/test";
import { blogArticles } from "../lib/blog";
import { cendar } from "../lib/cendar";

test("blog discovers reviewed guides with route-specific metadata and no unsupported results", async ({ page, request, baseURL }) => {
  // This inventory visits every article; keep each locator's normal assertion timeout.
  test.setTimeout(90000);
  await page.goto("/blog");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Find your next growth or automation opportunity.");
  await expect(page.locator("main article")).toHaveCount(blogArticles.length);
  for (const article of blogArticles) {
    const url = `/blog/${article.slug}`;
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(article.title);
    await expect(page).toHaveTitle(`${article.title} | Cendar Lab`);
    await expect(page.getByRole("navigation", { name: "In this guide" })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}${url}`);
    await expect(page.locator("main")).not.toContainText(/391%|98% open|Zero scheduling errors|\$15,480|Deploy for Your Business in 48h/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect((await request.get("/blog/does-not-exist")).status()).toBe(404);
});

test("legacy solution routes retain useful content without old price, deadline or performance promises", async ({ page }) => {
  for (const solution of cendar.solutions) {
    await page.goto(`/solutions/${solution.id}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(solution.name);
    await expect(page).toHaveTitle(`${solution.name} | Cendar Lab`);
    await expect(page.locator("main")).toContainText("Illustrative example, not a live integration or customer result");
    await expect(page.locator("main")).not.toContainText(/48 hours|48h|zero hallucinations|99.9%|\$490|Measurable Result|Benchmark:/i);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("article form keeps blog context and reply permission without adding marketing consent", async ({ page }) => {
  await page.goto("/blog/how-to-scope-a-crm-integration");
  const inquiry = page.locator("#project-inquiry");
  await inquiry.getByLabel("Your name", { exact: true }).fill("Synthetic Blog Reader");
  await inquiry.getByLabel("Work email", { exact: true }).fill("blog-reader@example.com");
  await inquiry.getByLabel("Company name", { exact: true }).fill("Example Blog Services");
  await inquiry.getByLabel("What would you like to build or improve?", { exact: true }).fill("Synthetic blog test: evaluate tools and infrastructure for an internal AI agent.");
  await inquiry.locator('[name="consent"]').check();
  const received = page.waitForResponse(r => r.url().endsWith("/api/contact"));
  await inquiry.getByRole("button", { name: "Send my project request", exact: true }).click();
  const response = await received;
  expect(response.status()).toBe(201);
  expect(response.request().postDataJSON()).toMatchObject({ entryPoint: "blog", consent: true });
  expect(response.request().postDataJSON()).not.toHaveProperty("marketingConsent");
  await expect(page.getByRole("status")).toContainText("has been received");
});

test("harness guide exposes cited content, contextual links and consistent machine-readable discovery", async ({ page, request, baseURL }) => {
  const article = blogArticles.find(a => a.slug === "what-is-an-ai-agent-harness")!;
  const route = `/blog/${article.slug}`;
  const htmlResponse = await request.get(route);
  expect(htmlResponse.status()).toBe(200);
  const html = await htmlResponse.text();
  expect(html).toContain(article.summary);
  for (const source of article.sources!) expect(html).toContain(source.url);
  await page.goto(route);
  await expect(page.locator("main h1")).toHaveCount(1);
  await expect(page.getByRole("table")).toHaveAccessibleName("Working definitions for an agent system");
  await expect(page.getByRole("region", { name: "Working definitions for an agent system" })).toHaveAttribute("tabindex", "0");
  await expect(page.locator("#sources")).toContainText("not imply vendor affiliation or a comparative test");
  for (const link of await page.getByRole("navigation", { name: "In this guide" }).getByRole("link").all()) {
    const href = await link.getAttribute("href");
    await expect(page.locator(href!)).toHaveCount(1);
  }
  const schemas = (await page.locator('script[type="application/ld+json"]').allTextContents())
    .flatMap(text => JSON.parse(text)["@graph"] || []);
  const posting = schemas.find(item => item["@type"] === "BlogPosting");
  expect(posting.headline).toBe(article.title);
  expect(posting.description).toBe(article.summary);
  expect(posting.dateModified).toBe(article.updatedAt);
  expect(posting.datePublished).toBe(article.publishedAt); // Release date is explicit in the editorial source.
  expect(posting.citation).toEqual(article.sources!.map(source => source.url));
  expect(posting.author["@id"]).toBe(`${baseURL}/#organization`);
  const related = page.locator("section").filter({ has: page.getByRole("heading", { name: "Read next", exact: true }) });
  expect(await related.getByRole("link").evaluateAll(links => links.map(link => link.getAttribute("href"))))
    .toEqual(article.relatedSlugs.map(slug => `/blog/${slug}`));
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const llmsResponse = await request.get("/llms.txt");
  expect(llmsResponse.status()).toBe(200);
  expect(llmsResponse.headers()["content-type"]).toContain("text/plain");
  const llms = await llmsResponse.text();
  for (const item of blogArticles) {
    expect(sitemap).toContain(`/blog/${item.slug}`);
    expect(llms).toContain(item.title);
    expect(llms).toContain(`/blog/${item.slug}`);
  }
  expect(sitemap).not.toContain("/crm");
  expect(llms).not.toContain("/crm");
});

test("demos removidas: /prometheus redireciona, /crm e APIs antigas não existem", async ({ request }) => {
  const moved = await request.get("/prometheus", { maxRedirects: 0 });
  expect([301, 308]).toContain(moved.status());
  expect(new URL(moved.headers().location, "http://x").pathname).toBe("/");
  for (const path of ["/crm", "/crm/login", "/api/crm/opportunities", "/api/prometheus/stats", "/api/admin/absurd-init"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/prometheus");
});
