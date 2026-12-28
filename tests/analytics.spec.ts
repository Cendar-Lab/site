import { expect, test, type Page } from "@playwright/test";

// Run only against a build with the explicitly synthetic NEXT_PUBLIC_GA_ID=G-TESTCENDAR.
// All external requests are intercepted before navigation. This verifies our commands,
// not Google's script behavior, account ownership or receipt in Analytics.
test.skip(process.env.CENDAR_GA_TEST !== "true", "Requires the isolated synthetic GA4 build");
const key = "cendar-analytics-consent-ga4-v1";
const commands = (page: Page) => page.evaluate(() =>
  ((window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer || []).map(item => Array.from(item)));
const eventCommands = async (page: Page) => (await commands(page)).filter(item => item[0] === "event");

test.beforeEach(async ({ context, baseURL }) => {
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin === baseURL) return route.continue();
    if (url.hostname === "www.googletagmanager.com" && url.pathname === "/gtag/js" && url.searchParams.get("id") === "G-TESTCENDAR") {
      return route.fulfill({ contentType: "application/javascript", body: "/* Google transport blocked: inspect the application's dataLayer contract only. */" });
    }
    return route.abort();
  });
});

test("fresh Google consent, no raw URL or PII, one page view per navigation and revocation", async ({ page }) => {
  const external: string[] = [];
  page.on("request", request => { if (new URL(request.url()).hostname !== "127.0.0.1") external.push(request.url()); });
  await page.addInitScript(() => localStorage.setItem("cendar-analytics-consent-v2", "yes"));
  await page.goto("/?utm_source=private@example.com&utm_campaign=private-customer&gclid=private-click#private-fragment");
  await expect(page.getByRole("complementary", { name: "Analytics preferences" })).toContainText("Google Analytics");
  await expect(page.locator('meta[name="google-site-verification"]')).toHaveAttribute("content", "synthetic-public-verification");
  expect(external).toEqual([]); // Old first-party consent does not authorize Google.
  await page.getByRole("button", { name: "No thanks", exact: true }).click();
  await page.reload();
  expect(external).toEqual([]);
  await page.getByRole("button", { name: "Analytics preferences", exact: true }).click();
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  await expect.poll(async () => (await eventCommands(page)).filter(item => item[1] === "page_view").length).toBe(1);
  const initialized = await commands(page);
  expect(initialized[0]).toEqual(["consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" }]);
  const config = initialized.find(item => item[0] === "config")!;
  expect(config[1]).toBe("G-TESTCENDAR");
  expect(config[2]).toMatchObject({ send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: "https://cendarlab.com/", page_referrer: "", source_category: "other" });
  expect(JSON.stringify(initialized)).not.toMatch(/private@example|private-customer|private-click|private-fragment/);
  expect(external).toEqual(["https://www.googletagmanager.com/gtag/js?id=G-TESTCENDAR"]);
  await page.getByRole("button", { name: "Analytics preferences", exact: true }).click();
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  expect((await eventCommands(page)).filter(item => item[1] === "page_view")).toHaveLength(1);
  await page.locator("footer").getByRole("link", { name: "Field notes", exact: true }).click();
  await expect.poll(async () => (await eventCommands(page)).filter(item => item[1] === "page_view").length).toBe(2);
  await page.locator("footer").getByRole("link", { name: "Marketing director’s background", exact: true }).click();
  await expect.poll(async () => (await eventCommands(page)).filter(item => item[1] === "page_view").length).toBe(3);
  await page.getByRole("button", { name: "Analytics preferences", exact: true }).click();
  await page.getByRole("button", { name: "No thanks", exact: true }).click();
  expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)["ga-disable-G-TESTCENDAR"])).toBe(true);
  const before = (await eventCommands(page)).length;
  await page.getByRole("link", { name: "← Back to portfolio", exact: true }).click();
  await page.locator("header").getByRole("link", { name: "Request a sample", exact: true }).click();
  expect(await eventCommands(page)).toHaveLength(before);
  await page.reload();
  expect(await commands(page)).toEqual([]);
  expect(external).toHaveLength(1);
});

test("confirmed inquiry produces one generate_lead, never form fields or a purchase", async ({ page }) => {
  await page.addInitScript(storageKey => localStorage.setItem(storageKey, "yes"), key);
  await page.goto("/");
  await expect.poll(async () => (await eventCommands(page)).length).toBe(1);
  await page.getByLabel("Your name", { exact: true }).fill("Synthetic Private Contact");
  await page.getByLabel("Work email", { exact: true }).fill("private-person@example.com");
  await page.getByLabel("Company name", { exact: true }).fill("Private Company Fixture");
  await page.getByLabel("Which data or agent do you need?", { exact: true }).fill("Private synthetic project details that must never reach analytics.");
  await page.locator('[name="consent"]').check();
  await page.getByRole("button", { name: "Send my project request", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("has been received");
  await expect.poll(async () => (await eventCommands(page)).filter(item => item[1] === "generate_lead").length).toBe(1);
  const data = JSON.stringify(await commands(page));
  expect(data).not.toMatch(/Synthetic Private Contact|private-person@example.com|Private Company Fixture|Private synthetic|submissionId|receiptId|purchase|currency/);
});

test("private and nonexistent routes never load Google despite existing consent", async ({ page }) => {
  const calls: string[] = [];
  page.on("request", request => { if (request.url().includes("googletagmanager") || request.url().endsWith("/api/events")) calls.push(request.url()); });
  await page.addInitScript(storageKey => localStorage.setItem(storageKey, "yes"), key);
  expect((await page.goto("/not-an-inventoried-public-page"))?.status()).toBe(404);
  await expect(page.getByRole("complementary", { name: "Analytics preferences" })).toHaveCount(0);
  expect(calls).toEqual([]);
});

test("unavailable preference storage fails closed", async ({ page }) => {
  const calls: string[] = [];
  page.on("request", request => { if (request.url().includes("googletagmanager") || request.url().endsWith("/api/events")) calls.push(request.url()); });
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException("Synthetic storage failure"); }; });
  await page.goto("/");
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  await expect(page.getByRole("complementary", { name: "Analytics preferences" }).getByRole("alert")).toContainText("Optional collection is off in this tab");
  expect(calls).toEqual([]);
});

test("revocation while the loader is pending discards buffered events", async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route("https://www.googletagmanager.com/**", async route => {
    await held;
    await route.fulfill({ contentType: "application/javascript", body: "/* Delayed isolated test transport. */" });
  });
  await page.goto("/");
  const loader = page.waitForRequest(request => request.url().includes("googletagmanager.com/gtag/js"));
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  await loader;
  await page.getByRole("button", { name: "Analytics preferences", exact: true }).click();
  await page.getByRole("button", { name: "No thanks", exact: true }).click();
  const loaded = page.waitForResponse(response => response.url().includes("googletagmanager.com/gtag/js"));
  release();
  await loaded;
  await expect(page.locator("#cendar-ga4")).toHaveAttribute("data-state", "loaded");
  await expect.poll(async () => page.evaluate(() => (window as unknown as Record<string, unknown>)["ga-disable-G-TESTCENDAR"])).toBe(true);
  expect(await eventCommands(page)).toEqual([]);
});
