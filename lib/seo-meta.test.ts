import { describe, expect, test } from "bun:test";
import { blogArticles } from "./blog";
import { blogSeo, datasetSeoDescriptions } from "./seo-meta";
import { openDatasets } from "./datasets";
import { readFileSync } from "node:fs";
import path from "node:path";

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

  test("dataset pages fit the limits", () => {
    for (const dataset of openDatasets) {
      const description = datasetSeoDescriptions[dataset.slug] ?? dataset.description;
      expect(`${dataset.name}${suffix}`.length, dataset.slug).toBeLessThanOrEqual(60);
      expect(description.length, dataset.slug).toBeGreaterThanOrEqual(120);
      expect(description.length, dataset.slug).toBeLessThanOrEqual(158);
    }
  });
});

describe("document language and social image wiring", () => {
  const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");
  test("/pt has its own root layout with lang pt-BR; the rest stays en", () => {
    expect(read("app/pt/layout.tsx")).toContain('lang="pt-BR"');
    expect(read("app/(en)/layout.tsx")).toContain('lang="en"');
    expect(read("app/global-not-found.tsx")).toContain('lang="en"');
  });
  test("blog posts without their own art fall back to the site social card for og:image and twitter:image", () => {
    const page = read("app/(en)/blog/[slug]/page.tsx");
    expect(page).toContain('socialSrc: "/social-card.png"');
    expect(page).toContain("original.image || brandImage");
    expect(page).toMatch(/openGraph:[^\n]*images:/u);
    expect(page).toMatch(/twitter:[^\n]*images:/u);
  });
});
