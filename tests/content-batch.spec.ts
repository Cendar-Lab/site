import { expect, test } from "@playwright/test";
import { blogArticles } from "../lib/blog";
import { marketingServices } from "../lib/marketing-services";
import { getInquiryCopy } from "../lib/inquiry-copy";

for (const slug of ["what-is-aeo-and-how-it-relates-to-seo", "how-to-measure-ai-citations", "aeo-readiness-checklist",
  "which-ai-crawlers-should-you-allow", "does-llms-txt-do-anything", "aeo-vs-geo-vs-seo"]) {
  test(`${slug}: long-form article, images, metadata and commercial next step`, async ({ page, request, baseURL }, info) => {
    const article = blogArticles.find(item => item.slug === slug)!;
    const response = await page.goto(`/blog/${slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(article.title);
    const paragraphs = await page.locator("#article-body section > p:not([class])").allTextContents();
    expect(paragraphs).toEqual(article.sections.flatMap(section => section.paragraphs));
    expect(paragraphs.join(" ").trim().split(/\s+/u).length).toBeGreaterThan(2500);
    const cover = page.getByRole("img", { name: article.image!.alt });
    await expect(cover).toBeVisible();
    expect(await cover.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", `${baseURL}${article.image!.socialSrc}`);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    const graph = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap(text => JSON.parse(text)["@graph"] || []);
    expect(graph.find(item => item["@type"] === "BlogPosting").image).toBe(`${baseURL}${article.image!.socialSrc}`);
    for (const asset of [article.image!.src, article.image!.socialSrc]) {
      const imageResponse = await request.get(asset);
      expect(imageResponse.status()).toBe(200);
      expect(imageResponse.headers()["content-type"]).toContain("image/");
    }
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (width === 390 || width === 1280) await page.screenshot({ path: info.outputPath(`${slug}-${width}.png`) });
    }
    await page.getByRole("link", { name: article.serviceLink!.label }).click();
    await expect(page).toHaveURL(new RegExp(`${article.serviceLink!.href}$`));
  });
}

for (const service of marketingServices) {
  test(`${service.slug}: distinct B2B landing and preserved project inquiry contract`, async ({ page, request, baseURL }, info) => {
    const route = `/services/${service.slug}`;
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(service.title.endsWith(" | Cendar Lab") ? service.title : `${service.title} | Cendar Lab`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${service.headline} ${service.accent}`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}${route}`);
    const image = page.getByRole("img", { name: service.image.alt });
    expect(await image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    const graph = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap(text => JSON.parse(text)["@graph"] || []);
    const schema = graph.find(item => item["@type"] === "Service");
    const faq = graph.find(item => item["@type"] === "FAQPage");
    expect(faq.mainEntity.map((item: { name: string }) => item.name)).toEqual(service.faqs.map(([question]) => question));
    expect(faq.mainEntity.map((item: { acceptedAnswer: { text: string } }) => item.acceptedAnswer.text)).toEqual(service.faqs.map(([, answer]) => answer));
    expect(schema.name).toBe(service.name);
    expect(schema.description).toBe(service.description);
    expect(schema.provider["@id"]).toBe(`${baseURL}/#organization`);
    expect(schema).not.toHaveProperty("aggregateRating");
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (width === 390 || width === 1280) await page.screenshot({ path: info.outputPath(`${service.slug}-${width}.png`) });
    }
    await page.getByRole("link", { name: service.cta, exact: true }).click();
    await expect(page.getByLabel("Your name", { exact: true })).toBeInViewport();
    await page.getByLabel("Your name", { exact: true }).fill("Synthetic Marketing Reader");
    await page.getByLabel("Work email", { exact: true }).fill("marketing-reader@example.com");
    await page.getByLabel("Company name", { exact: true }).fill("Example B2B Company");
    await page.getByLabel(getInquiryCopy("home", service.slug).label, { exact: true }).fill(`Synthetic local ${service.slug} project inquiry. No external messages.`);
    await page.locator('[name="consent"]').check();
    const received = page.waitForResponse(r => r.url().endsWith("/api/contact"));
    await page.getByRole("button", { name: "Send my project request", exact: true }).click();
    const receipt = await received;
    expect(receipt.status()).toBe(201);
    expect(receipt.request().postDataJSON()).toMatchObject({ entryPoint: "home", consent: true });
    expect(receipt.request().postDataJSON()).not.toHaveProperty("marketingConsent");
    await expect(page.getByRole("status")).toContainText("has been received");
    for (const discoveryRoute of ["/sitemap.xml", "/llms.txt"]) {
      expect(await (await request.get(discoveryRoute)).text()).toContain(route);
    }
    for (const link of service.readings) expect((await request.get(link.href.split("#")[0])).status()).toBe(200);
    expect((await request.get(service.image.socialSrc)).status()).toBe(200);
    expect((await request.get("/services/not-a-real-service")).status()).toBe(404);
  });
}
