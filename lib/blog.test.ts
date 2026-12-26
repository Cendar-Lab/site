import { describe, expect, test } from "bun:test";
import { blogArticles } from "./blog";
import { readFileSync } from "node:fs";
import path from "node:path";


describe("editorial content contracts", () => {

  test("audit worksheet download matches the visible columns and contains only a blank record", () => {
    const article = blogArticles.find(a => a.slug === "aeo-readiness-checklist")!;
    const worksheet = article.sections.find(section => section.id === "audit-worksheet")!;
    expect(worksheet.table!.caption).toContain("fictional");
    expect(worksheet.download!.href).toBe("/downloads/aeo-audit-worksheet.csv");
    const csv = readFileSync(path.join(process.cwd(), "public", worksheet.download!.href), "utf8").trimEnd().split(/\r?\n/u);
    expect(csv).toEqual([worksheet.table!.headers.join(","), ",,,,,,"]);
    expect(article.sections[9].heading).toContain("newsletter permission");
    expect(article.sections[9].id).toBeUndefined();
    expect(article.sections.find(section => section.id === "implementation-example")!.paragraphs.join(" "))
      .toContain("No ranking, citation or conversion improvement was measured");
  });

  test("slugs, contextual recommendations and citations resolve without self-links", () => {
    const slugs = blogArticles.map(a => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const article of blogArticles) {
      expect(article.relatedSlugs?.length).toBeGreaterThan(0);
      for (const related of article.relatedSlugs || []) {
        expect(slugs).toContain(related);
        expect(related).not.toBe(article.slug);
      }
      const anchors = article.sections.map((section, i) => section.id ?? `section-${i + 1}`);
      expect(new Set(anchors).size).toBe(anchors.length);
      for (const anchor of anchors) {
        expect(anchor).toMatch(/^[a-z][a-z0-9-]*$/u);
        expect(["main", "article-body", "sources", "sources-heading", "project-inquiry"]).not.toContain(anchor);
      }
      const sources = article.sources || [];
      expect(new Set(sources.map(s => s.id)).size).toBe(sources.length);
      for (const source of sources) {
        expect(new URL(source.url).protocol).toBe("https:");
        expect(source.accessedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
      for (const section of article.sections) {
        for (const citation of section.sourceIds || []) {
          expect(sources.some(source => source.id === citation)).toBe(true);
        }
        for (const row of section.table?.rows || []) {
          expect(row.length).toBe(section.table!.headers.length);
        }
      }
    }
  });
});
