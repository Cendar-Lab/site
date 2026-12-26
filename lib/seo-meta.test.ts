import { describe, expect, test } from "bun:test";
import { blogArticles } from "./blog";
import { blogSeo, datasetSeoDescriptions } from "./seo-meta";
import { openDatasets } from "./datasets";
import { gamesCopy } from "./games";

const suffix = " | Cendar Lab";

describe("search result copy limits", () => {
  test("every blog post fits title (60) and description (120-158) once the brand suffix is added", () => {
    for (const article of blogArticles) {
      const seo = blogSeo[article.slug];
      const title = `${seo?.title ?? article.title}${suffix}`;
      const description = seo?.description ?? article.summary;
      expect(title.length, article.slug).toBeLessThanOrEqual(60);
      expect(description.length, article.slug).toBeGreaterThanOrEqual(120);
      expect(description.length, article.slug).toBeLessThanOrEqual(158);
    }
    for (const slug of Object.keys(blogSeo)) expect(blogArticles.some(a => a.slug === slug), slug).toBe(true);
  });

  test("dataset and game pages fit the limits", () => {
    const pages = [
      ...openDatasets.map(({ slug, name, description }) => ({ slug, title: name, description: datasetSeoDescriptions[slug] ?? description })),
      ...Object.entries(gamesCopy).map(([slug, { title, description }]) => ({ slug, title, description })),
    ];
    for (const { slug, title, description } of pages) {
      expect(`${title}${suffix}`.length, slug).toBeLessThanOrEqual(60);
      expect(description.length, slug).toBeGreaterThanOrEqual(120);
      expect(description.length, slug).toBeLessThanOrEqual(158);
    }
  });
});
