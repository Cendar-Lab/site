import { expect, test } from "@playwright/test";

const checklist = "/blog/aeo-readiness-checklist";
const download = "/downloads/aeo-audit-worksheet.csv";

test.beforeEach(async ({ page, baseURL }) => {
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    return url.origin === baseURL ? route.continue() : route.abort();
  });
});

test("audit worksheet is served as accessible HTML, usable with a keyboard and downloadable without a form", async ({ page, request, baseURL }, info) => {
  const response = await request.get(checklist);
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html.includes('id="audit-worksheet"')).toBe(true);
  expect(html.includes(download)).toBe(true);
  await page.goto(checklist);
  await expect(page.getByRole("navigation", { name: "In this guide" })).toBeVisible();
  await page.getByRole("navigation", { name: "In this guide" }).getByRole("link", { name: "Use the audit worksheet" }).click();
  await expect(page.locator("#audit-worksheet")).toBeInViewport();
  const region = page.getByRole("region", { name: "AEO audit worksheet — fictional example, not a site audit", exact: true });
  await expect(region.getByRole("columnheader")).toHaveText(["URL", "Finding", "Evidence", "Impact / priority", "Owner", "Proposed fix", "Acceptance check"]);
  await region.focus();
  await expect(region).toBeFocused();
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await region.scrollIntoViewIfNeeded();
    await region.focus();
    await region.evaluate(element => { element.scrollLeft = 0; });
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    if (width === 390 || width === 1280) await page.screenshot({ path: info.outputPath(`worksheet-${width}.png`) });
  }
  const link = page.getByRole("link", { name: "Download the blank audit worksheet (CSV)", exact: true });
  await expect(link).toHaveAttribute("href", download);
  await expect(link).toHaveAttribute("download", "");
  const csv = await request.get(download);
  expect(csv.status()).toBe(200);
  expect(csv.headers()["content-type"]).toContain("text/csv");
  const lines = (await csv.text()).trimEnd().split(/\r?\n/u);
  expect(lines[0].split(",")).toEqual(["URL", "Finding", "Evidence", "Impact / priority", "Owner", "Proposed fix", "Acceptance check"]);
  expect(lines[1]).toBe(",,,,,,");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}${checklist}`);
  // Preserve the pre-existing permission-section deep link (already linked from outside).
  await expect(page.locator("#section-10 h2")).toContainText("newsletter permission");
});
