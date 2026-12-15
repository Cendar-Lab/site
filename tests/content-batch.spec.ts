import { expect, test } from "@playwright/test";
import { blogArticles } from "../lib/blog";

for (const slug of ["what-is-aeo-and-how-it-relates-to-seo", "how-to-measure-ai-citations", "aeo-readiness-checklist",
  "which-ai-crawlers-should-you-allow", "does-llms-txt-do-anything", "aeo-vs-geo-vs-seo"]) {
  test(`${slug}: long-form article, images and metadata`, async ({ page, request, baseURL }, info) => {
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
  });
}
