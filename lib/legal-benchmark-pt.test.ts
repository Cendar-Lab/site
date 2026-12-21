import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { legalBenchmarkGuide } from "./blog-content/legal-benchmark";
import { aiTestQuestions, aiTestResults, aiTestStudy } from "./legal-benchmark-pt";

const en = (value: string) => value.replace(",", ".");

test("o placar em português repete os números do post em inglês", () => {
  const table = legalBenchmarkGuide.sections.find(section => section.table?.headers.includes("Overall"))!.table!;
  expect(table.headers.slice(0, 4)).toEqual(["Model", "Overall", "CF/88 (59)", "STJ themes (60)"]);
  expect(aiTestResults.map(result => result.id)).toEqual(table.rows.map(([model]) => model.replace(/ \(.*/, "")));
  aiTestResults.forEach((result, i) => {
    expect([`${en(result.overall)} (${result.correct})`, en(result.constitution), en(result.precedents)], result.id)
      .toEqual(table.rows[i].slice(1, 4));
  });
});

test("os links do estudo abrem PDFs de 12 páginas, como o texto diz", () => {
  expect(legalBenchmarkGuide.sections.flatMap(section => section.download?.href ?? [])).toEqual([aiTestStudy.en]);
  for (const href of Object.values(aiTestStudy)) {
    const pdf = readFileSync(path.join(process.cwd(), "public", href), "latin1");
    expect(pdf.slice(0, 5), href).toBe("%PDF-");
    expect(pdf.match(/\/Type \/Page\b(?!s)/g)?.length, href).toBe(12);
  }
});

test("o total de cada IA é a soma dos acertos nas 59 perguntas da Constituição e nas 60 do STJ", () => {
  expect(aiTestQuestions).toBe(59 + 60);
  for (const { id, correct, overall, constitution, precedents } of aiTestResults) {
    const hits = (percent: string, of: number) => Math.round((parseFloat(en(percent)) * of) / 100);
    expect(hits(constitution, 59) + hits(precedents, 60), id).toBe(correct);
    expect(((correct / aiTestQuestions) * 100).toFixed(1), id).toBe(en(overall).replace("%", ""));
  }
});
