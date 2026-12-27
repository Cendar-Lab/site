import { expect, test } from "@playwright/test";

test("the blog loads article data on selection, not while browsing the index", async ({ page }) => {
  const articles = new Set<string>();
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/blog/") && request.resourceType() === "fetch") articles.add(path);
  });

  await page.goto("/blog");
  await page.getByRole("button", { name: "No thanks" }).click();
  const link = page.getByRole("region", { name: "Where to start" }).locator('a[href^="/blog/"]').first();
  await link.scrollIntoViewIfNeeded();
  await expect(link).toBeVisible();
  const path = await link.getAttribute("href");
  if (!path) throw new Error("Missing article URL");
  await page.waitForLoadState("networkidle");
  expect([...articles]).toEqual([]);

  await link.click();
  await expect(page).toHaveURL(path);
  await expect(page.locator("main h1")).toBeVisible();
});
