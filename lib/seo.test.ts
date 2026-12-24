import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { readFileSync } from "node:fs";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { siteUrl } from "./profile";
import { archivedSlugs, listedArticles } from "./blog";
import { openDatasets } from "./datasets";

describe("technical SEO contracts", () => {
  test("sitemap lists all public canonical routes without duplicates", () => {
    const entries = sitemap();
    expect(entries.length).toBeGreaterThanOrEqual(20);

    const urls = entries.map(e => e.url);
    expect(new Set(urls).size).toBe(urls.length);

    for (const entry of entries) {
      expect(entry.url.startsWith(siteUrl)).toBe(true);
      expect(entry.url).not.toContain(" ");
      expect(entry.url).not.toContain("//blog//");
    }

    // Key hubs
    expect(urls).toContain(`${siteUrl}`);
    expect(urls).toContain(`${siteUrl}/blog`);
    expect(urls).toContain(`${siteUrl}/resume`);
    expect(urls).toContain(`${siteUrl}/privacy`);
    expect(urls).toContain(`${siteUrl}/tools/inference-calculator`);
    expect(urls).toContain(`${siteUrl}/datasets`);
    expect(urls).toContain(`${siteUrl}/agents`);
    for (const path of ["/pt", "/pt/teste-ia-juridica", "/pt/agentes/juridico", "/pt/agentes/setor-publico", "/pt/dados-juridicos", "/datasets/brazilian-legal-data", "/blog/brazilian-legal-data-official-sources"]) expect(urls).toContain(`${siteUrl}${path}`);
    for (const dataset of openDatasets) {
      const entry = entries.find(e => e.url === `${siteUrl}/datasets/${dataset.slug}`);
      expect(entry?.lastModified).toBe(dataset.measuredAt);
    }

    // Retired on 2026-12-15 and redirected in next.config.ts
    for (const url of urls) expect(url).not.toMatch(/\/(services|solutions)(\/|$)|aeo-checker/);

    // Blog articles have lastModified dates
    for (const article of listedArticles) {
      const entry = entries.find(e => e.url === `${siteUrl}/blog/${article.slug}`);
      expect(entry).toBeDefined();
      expect(entry?.lastModified).toBe(article.updatedAt);
    }

    // Archived AEO guides and the founder's past projects stay online but are not promoted
    for (const slug of archivedSlugs) expect(urls).not.toContain(`${siteUrl}/blog/${slug}`);
    for (const url of urls) expect(url).not.toContain("/work/");
  });

  test("every page that sets openGraph also sets its image", () => {
    let checked = 0;
    for (const file of new Glob("app/**/page.tsx").scanSync()) {
      const source = readFileSync(file, "utf8");
      for (const match of source.matchAll(/openGraph:\s*\{/g)) {
        // Next replaces the layout's openGraph with the page's, so the image has to be repeated here.
        let depth = 1, end = match.index + match[0].length;
        while (depth && end < source.length) { if (source[end] === "{") depth++; else if (source[end] === "}") depth--; end++; }
        expect(source.slice(match.index, end), file).toMatch(/\bimages\b/);
        checked++;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(18);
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
