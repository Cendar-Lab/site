import { expect, test } from "bun:test";
import { legalBenchmarkGuide } from "./blog-content/legal-benchmark";
import { aiTestQuestions, aiTestResults } from "./legal-benchmark-pt";

test("o placar em português repete os números do post em inglês", () => {
  const rows = legalBenchmarkGuide.sections.find(section => section.table?.headers.includes("Overall"))!.table!.rows;
  expect(aiTestResults.map(result => result.id)).toEqual(rows.map(([model]) => model.replace(/ \(.*/, "")));
  aiTestResults.forEach((result, i) => {
    const en = (value: string) => value.replace(",", ".");
    const [, overall, , constitution, precedents, decisions] = rows[i];
    expect([`${en(result.overall)} (${result.correct})`, en(result.constitution), en(result.precedents), en(result.decisions)], result.id)
      .toEqual([overall, constitution, precedents, decisions]);
    expect(Math.abs((result.correct / aiTestQuestions) * 100 - parseFloat(en(result.overall))), result.id).toBeLessThanOrEqual(0.0501);
  });
});
