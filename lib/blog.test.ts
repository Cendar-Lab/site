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

  test("RRF guide attributes PostgreSQL FTS accurately and links its primary sources", () => {
    const article = blogArticles.find(a => a.slug === "hybrid-search-pgvector-bm25-reciprocal-rank-fusion")!;
    expect(article).toBeDefined();
    expect(article.serviceLink?.href).toBe("#project-inquiry");
    expect(article.disclaimer).toContain("synthetic");
    expect(article.disclaimer).toContain("not a customer benchmark");
    expect(article.disclaimer).toContain("not been benchmarked or executed");
    const fts = article.sections.find(section => section.heading === "PostgreSQL full-text search is not automatically BM25")!;
    expect(fts).toBeDefined();
    expect(fts.sourceIds).toContain("postgres-text-search");
    expect(fts.paragraphs.join(" ")).toContain("ts_rank_cd, based on cover density");
    expect(fts.paragraphs.join(" ")).toContain("A BM25 design needs an implementation that explicitly provides BM25");
    expect(article.sources?.find(source => source.id === "postgres-text-search")?.url)
      .toBe("https://www.postgresql.org/docs/16/textsearch-controls.html");
    expect(article.sources?.find(source => source.id === "pgvector-docs")?.url).toMatch(/^https:\/\//u);
    expect(article.sources?.find(source => source.id === "rrf-paper")?.url)
      .toBe("https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf");
    expect(article.sections.find(section => section.heading === "Why combine ranks instead of raw scores?")?.sourceIds)
      .toContain("rrf-paper");
  });

  test("RRF synthetic table uses k=60, correct reciprocal sums and no measured outcomes", () => {
    const article = blogArticles.find(a => a.slug === "hybrid-search-pgvector-bm25-reciprocal-rank-fusion")!;
    const example = article.sections.find(section => section.heading === "A worked Reciprocal Rank Fusion example")!;
    expect(example.sourceIds).toContain("rrf-paper");
    expect(example.table?.caption).toContain("Synthetic");
    expect(example.table?.headers).toEqual(["Candidate", "Vector rank", "Keyword rank", "RRF score (k = 60)"]);
    expect(example.table?.rows).toEqual([
      ["A", "2", "3", `1/62 + 1/63 = ${(1 / 62 + 1 / 63).toFixed(6)}`],
      ["B", "1", "Absent", `1/61 = ${(1 / 61).toFixed(6)}`],
      ["C", "Absent", "1", `1/61 = ${(1 / 61).toFixed(6)}`],
    ]);
    expect((1 / 62 + 1 / 63).toFixed(6)).toBe("0.032002");
    expect((1 / 61).toFixed(6)).toBe("0.016393");
    const editorial = [article.summary, article.disclaimer, ...(article.takeaways || []), ...article.sections.flatMap(section => [
      section.heading, ...(section.paragraphs || []), ...(section.steps || []), ...(section.table?.rows.flat() || []),
    ])].join(" ");
    expect(editorial).not.toMatch(/\b\d+(?:\.\d+)?\s*%/u);
    expect(editorial).not.toMatch(/\b\d+(?:\.\d+)?\s*(?:ms|milliseconds|x faster|times faster)\b/iu);
    expect(editorial).toContain("no measured recall improvement");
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
