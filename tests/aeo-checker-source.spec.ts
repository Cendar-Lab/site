import { expect, test } from "@playwright/test";

test("example, reference URL and pasted HTML remain distinct", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  let visits = 0;
  await page.route("https://report-label.invalid/**", route => { visits++; return route.abort(); });
  await page.goto("/tools/aeo-checker");
  await expect(page.getByText("Example result", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Embed AEO Badge/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Analyze my HTML" }).click();
  const html = page.getByLabel("Page HTML");
  await expect(html).toHaveValue("");
  await page.getByLabel("Reference URL").fill("https://report-label.invalid/");
  await html.fill("https://report-label.invalid/");
  await expect(page.getByRole("button", { name: "Export Markdown Report" })).toHaveCount(0);
  await html.fill("<h1>Test page</h1>");
  await expect(page.getByText("Result from your HTML", { exact: true })).toBeVisible();
  await expect(page.getByText("NOT SCORED", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Export Markdown Report" }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("Source: Result from your HTML (no live crawl)");
  await page.getByRole("button", { name: "Try an example" }).click();
  await page.getByLabel("Example page").selectOption("crawlerBlocked");
  await expect(page.getByText("AI Response Bot Crawl Lockout")).toBeVisible();
  await page.getByRole("button", { name: "Analyze my HTML" }).click();
  await expect(html).toHaveValue("<h1>Test page</h1>");
  await expect(page.getByLabel("Reference URL")).toHaveValue("https://report-label.invalid/");
  expect(visits).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
