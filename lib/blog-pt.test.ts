import { describe, expect, test } from "bun:test";
import sitemap from "@/app/sitemap";
import { blogArticles } from "./blog";
import { ptArticles } from "./blog-pt";
import { siteUrl } from "./profile";

describe("blog em português", () => {
  test("título, resumo, fontes e sitemap de cada artigo", () => {
    for (const article of ptArticles) {
      expect(`${article.title} | Cendar Lab`.length).toBeLessThanOrEqual(60);
      expect(article.summary.length).toBeGreaterThanOrEqual(120);
      expect(article.summary.length).toBeLessThanOrEqual(158);
      const ids = article.sources!.map(source => source.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(new Set(article.sections.map(section => section.id)).size).toBe(article.sections.length);
      for (const section of article.sections) {
        for (const id of section.sourceIds ?? []) expect(ids).toContain(id);
        const keys = section.table?.rows.map(row => row[0]) ?? [];
        expect(new Set(keys).size).toBe(keys.length);
        for (const row of section.table?.rows ?? []) expect(row.length).toBe(section.table!.headers.length);
        for (const key of Object.keys(section.rowLinks ?? {})) expect(keys).toContain(key);
      }
      expect(article.relatedSlugs.length).toBeGreaterThan(0);
      for (const related of article.relatedSlugs) { expect(related).not.toBe(article.slug); expect(ptArticles.map(a => a.slug)).toContain(related); }
      expect(JSON.stringify(article)).not.toContain("Em redação");
      expect(sitemap().find(entry => entry.url === `${siteUrl}/pt/blog/${article.slug}`)?.lastModified).toBe(article.updatedAt);
    }
  });

  test("a tabela de erros é a mesma do estudo em inglês", () => {
    const rows = ptArticles.find(a => a.slug === "como-impedir-ia-de-inventar-jurisprudencia")!.sections.find(s => s.id === "erros")!.table!.rows;
    const study = blogArticles.find(a => a.slug === "measuring-legal-citation-hallucination-portuguese")!.sections.find(s => s.table?.caption.startsWith("Error rates"))!.table!.rows;
    // Colunas do estudo: 3 = em vigor, 4 = cancelado, 6 = tema pela tese.
    const wrong = (cell: string) => cell.match(/\((\d+)\/15\)/)![1];
    expect(rows.map(row => row.slice(1))).toEqual(study.map(row => [4, 3, 6].map(column => wrong(row[column]))));
  });
});
