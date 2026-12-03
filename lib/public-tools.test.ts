import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import * as ts from "typescript";

const brand = "Cendar Lab";
const tools = [
  { route: "aeo-checker", inquiry: "/services/aeo#project-inquiry", cta: "/services/aeo" },
  { route: "inference-calculator", inquiry: "/services/ai-workload-infrastructure#project-inquiry", cta: "/blog/local-vs-cloud-llm-inference-economics" },
] as const;

function source(file: string) {
  const text = readFileSync(path.join(process.cwd(), file), "utf8");
  return { text, ast: ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX) };
}

function property(object: ts.ObjectLiteralExpression, key: string): ts.Expression {
  const member = object.properties.find(item =>
    ts.isPropertyAssignment(item) && item.name.getText(object.getSourceFile()).replace(/^["']|["']$/g, "") === key,
  );
  if (!member || !ts.isPropertyAssignment(member)) throw new Error(`Missing metadata property: ${key}`);
  return member.initializer;
}

function object(expression: ts.Expression): ts.ObjectLiteralExpression {
  if (!ts.isObjectLiteralExpression(expression)) throw new Error("Expected literal metadata object");
  return expression;
}

function literal(expression: ts.Expression): string {
  if (!ts.isStringLiteral(expression)) throw new Error("Expected literal metadata string");
  return expression.text;
}

function metadata(ast: ts.SourceFile): ts.ObjectLiteralExpression {
  for (const statement of ast.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.name.text === "metadata" && declaration.initializer) {
        return object(declaration.initializer);
      }
    }
  }
  throw new Error("Missing exported metadata");
}

describe("public tool page contracts", () => {
  test("root title template composes each tool title with the brand once", () => {
    const layout = metadata(source("app/layout.tsx").ast);
    const template = literal(property(object(property(layout, "title")), "template"));
    expect(template).toBe("%s | Cendar Lab");
    expect(layout.properties.some(item => ts.isPropertyAssignment(item) && item.name.getText() === "robots")).toBe(true);

    for (const tool of tools) {
      const page = metadata(source(`app/tools/${tool.route}/page.tsx`).ast);
      const title = literal(property(page, "title"));
      const composed = template.replace("%s", title);
      expect(title).not.toContain(brand);
      expect(composed.match(/Cendar Lab/g)).toHaveLength(1);
      expect(literal(property(object(property(page, "alternates")), "canonical"))).toBe(`/tools/${tool.route}`);
      expect(page.properties.some(item => ts.isPropertyAssignment(item) && item.name.getText() === "robots")).toBe(false);

      for (const channel of ["openGraph", "twitter"] as const) {
        const social = object(property(page, channel));
        expect(literal(property(social, "title")).match(/Cendar Lab/g)).toHaveLength(1);
      }
      expect(literal(property(object(property(page, "openGraph")), "url"))).toBe(`/tools/${tool.route}`);
    }
  });

  test("AEO copy distinguishes search from training, with optional llms.txt and no guaranteed results", () => {
    const page = source("app/tools/aeo-checker/page.tsx").text;
    expect(page).toMatch(/search crawlers versus training crawlers/u);
    expect(page).toMatch(/Training crawlers[\s\S]*?different purpose/u);
    expect(page).toMatch(/\/llms\.txt[\s\S]*?It is optional, not a proven ranking factor or a guarantee of AI citations/u);
    expect(page).toMatch(/do not predict search rankings or AI citations/u);
    expect(page).not.toMatch(/silently removes your business|explicit crawl permissions|indexed table of contents|severe search penalties/iu);
    expect(page).toContain('source="tool-aeo-checker"');
  });

  test("calculator copy frames crossover as a simulation, not measured savings or automatic compliance", () => {
    const page = source("app/tools/inference-calculator/page.tsx").text;
    expect(page).toMatch(/simulated[\s\S]*?utilization/u);
    expect(page).toMatch(/there is no universal token cutoff/u);
    expect(page).toMatch(/regulatory compliance require separate design and verification/u);
    expect(page).not.toMatch(/exact monthly token volume|150M|300M|24x|zero.retention|full cryptographic data residency/iu);
  });

  test("tool routes and service calls to action remain intact", () => {
    for (const tool of tools) {
      const page = source(`app/tools/${tool.route}/page.tsx`).text;
      expect(page).toContain(`inquiry="${tool.inquiry}"`);
      expect(page).toContain(`href="${tool.cta}"`);
      expect(page).toContain(`<${tool.route === "aeo-checker" ? "AeoAnalyzer" : "InferenceCalculator"} />`);
      expect(page).toContain(`const url = \`\${siteUrl}/tools/${tool.route}\``);
    }
  });
});
