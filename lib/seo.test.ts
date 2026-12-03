import { describe, expect, test } from "bun:test";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { siteUrl } from "./profile";
import { cendar } from "./cendar";
import { blogArticles } from "./blog";
import { marketingServices } from "./marketing-services";

describe("technical SEO contracts", () => {
  test("sitemap lists all public canonical routes without duplicates", () => {
    const entries = sitemap();
    expect(entries.length).toBeGreaterThanOrEqual(30);

    const urls = entries.map(e => e.url);
    expect(new Set(urls).size).toBe(urls.length);

    for (const entry of entries) {
      expect(entry.url.startsWith(siteUrl)).toBe(true);
      expect(entry.url).not.toContain(" ");
      expect(entry.url).not.toContain("//blog//");
    }

    // Key hubs and landings
    expect(urls).toContain(`${siteUrl}`);
    expect(urls).toContain(`${siteUrl}/services/aeo`);
    expect(urls).toContain(`${siteUrl}/services/workflow-automation`);
    expect(urls).toContain(`${siteUrl}/solutions`);
    expect(urls).toContain(`${siteUrl}/blog`);
    expect(urls).toContain(`${siteUrl}/resume`);
    expect(urls).toContain(`${siteUrl}/privacy`);

    // Marketing services
    for (const service of marketingServices) {
      expect(urls).toContain(`${siteUrl}/services/${service.slug}`);
    }

    // Solutions
    for (const solution of cendar.solutions) {
      expect(urls).toContain(`${siteUrl}/solutions/${solution.id}`);
    }

    // Blog articles have lastModified dates
    for (const article of blogArticles) {
      const entry = entries.find(e => e.url === `${siteUrl}/blog/${article.slug}`);
      expect(entry).toBeDefined();
      expect(entry?.lastModified).toBe(article.updatedAt);
    }
  });

  test("robots configuration declares sitemap and protects private API surface", () => {
    const config = robots();
    expect(config.sitemap).toBe(`${siteUrl}/sitemap.xml`);

    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    expect(rules.length).toBeGreaterThanOrEqual(2);

    const wildcardRule = rules.find(r => r.userAgent === "*");
    expect(wildcardRule).toBeDefined();
    const isProd = process.env.LOCAL_PREVIEW !== "true" && siteUrl.startsWith("https://");
    if (isProd) {
      expect(wildcardRule?.disallow).toContain("/api/");
    } else {
      expect(wildcardRule?.disallow).toBe("/");
    }
  });

});
