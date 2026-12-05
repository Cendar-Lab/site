import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { SQL } from "bun";
const landing = "/services/workflow-automation";
async function fillInquiry(page: Page) {
  await page.getByLabel("Your name", { exact: true }).fill("Synthetic Test Owner");
  await page.getByLabel("Work email", { exact: true }).fill("owner@example.com");
  await page.getByLabel("Company name", { exact: true }).fill("Example Services");
  await page.getByLabel("What do you copy, chase, or check manually?", { exact: true }).fill("Synthetic local test. We copy CRM records into spreadsheets.");
  await page.locator('input[name="consent"]').check();
}
async function stored(id: string) {
  if (process.env.CENDAR_TEST_DATABASE_URL) {
    const url = new URL(process.env.CENDAR_TEST_DATABASE_URL);
    if (url.hostname !== "127.0.0.1" || url.port !== "5468" || url.pathname !== "/cendar_test") throw new Error("Not a test database");
    url.username = "postgres";
    const sql = new SQL({ url: url.href, max: 1 });
    try { const rows = await sql`select data from portfolio.leads where id = ${id}::uuid`; expect(rows).toHaveLength(1); return rows[0].data; }
    finally { await sql.close(); }
  }
  return JSON.parse(await readFile(`.local-data/e2e/leads/${id}.json`, "utf8")).data;
}

test("founder resume and case studies remain intact and downloadable", async ({ page }) => {
  await page.goto("/resume");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Moisés Costa");
  for (const pdf of ["/moises-costa-resume.pdf", "/moises-costa-curriculo-pt.pdf"]) {
    const download = await page.request.get(pdf); expect(download.status()).toBe(200); expect(download.headers()["content-type"]).toContain("pdf");
  }
  await page.goto("/work/atlas");
  await expect(page.getByRole("heading", { name: "The evidence" })).toBeVisible();
  await page.getByRole("link", { name: "Back to selected work", exact: false }).click();
  await expect(page.locator("#work")).toBeVisible();
});

test("form persists all fields with a flexible budget, and emits no PII", async ({ page }) => {
  const analytics: string[] = [];
  page.on("request", r => { if (r.url().includes("/api/events")) analytics.push(r.postData() || ""); });
  await page.goto(`${landing}?utm_source=google`);
  const viewReceived = page.waitForResponse(r => r.url().endsWith("/api/events"));
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  expect((await viewReceived).status()).toBe(204);
  await fillInquiry(page);
  await page.getByText("Add project details (optional)", { exact: true }).click();
  await page.getByLabel("Company website", { exact: true }).fill("example.com");
  await page.getByLabel("Tools you use today", { exact: true }).fill("CRM and spreadsheets");
  await page.getByLabel("Timing or deadline", { exact: true }).fill("To be discussed");
  await page.getByLabel("Budget range (USD, optional)", { exact: true }).selectOption("under-3000");
  const response = page.waitForResponse(r => r.url().endsWith("/api/contact"));
  const eventReceived = page.waitForResponse(r => r.url().endsWith("/api/events") && r.request().postDataJSON()?.event === "lead_sent");
  await page.getByRole("button", { name: "Send my project request", exact: true }).click();
  const receipt = await (await response).json();
  await expect(page.getByRole("status")).toContainText("your project inquiry has been received");
  const data = await stored(receipt.receiptId);
  expect((await eventReceived).status()).toBe(204);
  expect(data).toMatchObject({ companyWebsite: "https://example.com/", tools: "CRM and spreadsheets", timeline: "To be discussed", budgetRange: "under-3000", consent: true, consentVersion: "project-inquiry-2026-09-14", source: "google" });
  await expect.poll(() => analytics.filter(x => JSON.parse(x).event === "lead_sent").length).toBe(1);
  for (const pii of ["owner@example.com", "Example Services", "CRM and spreadsheets", receipt.receiptId]) expect(analytics.join(" ")).not.toContain(pii);
});

test("a lost response after real persistence retries the same inquiry without a second record", async ({ page }) => {
  await page.goto(landing); await fillInquiry(page);
  const payloads: string[] = [];
  await page.route("**/api/contact", async route => {
    payloads.push(route.request().postData() || "");
    if (payloads.length === 1) {
      const response = await route.fetch(); expect(response.status()).toBe(201);
      await route.abort("failed"); // Real server write succeeded; browser never received confirmation.
    } else await route.continue();
  });
  await page.getByRole("button", { name: "Send my project request", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("We could not confirm receipt");
  await expect(page.getByLabel("Work email", { exact: true })).toHaveValue("owner@example.com");
  const response = page.waitForResponse(r => r.url().endsWith("/api/contact"));
  await page.getByRole("button", { name: "Retry this inquiry", exact: true }).click();
  expect((await response).status()).toBe(200);
  await expect(page.getByRole("status")).toContainText("has been received");
  expect(payloads).toHaveLength(2); expect(payloads[0]).toBe(payloads[1]);
  expect((await stored(JSON.parse(payloads[0]).submissionId)).budgetRange).toBe("");
});

test("2xx without a persistence receipt and non-JSON failures never produce success", async ({ page }) => {
  await page.goto(landing); await fillInquiry(page);
  let attempts = 0;
  await page.route("**/api/contact", route => {
    attempts++;
    return route.fulfill(attempts === 1 ? { status: 200, json: { ok: true } } : { status: 503, contentType: "text/html", body: "Unavailable" });
  });
  await page.getByRole("button", { name: "Send my project request", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("We could not confirm receipt");
  await page.getByRole("button", { name: "Retry this inquiry", exact: true }).click();
  await expect(page.getByRole("status")).not.toContainText("has been received");
  await expect(page.getByLabel("Company name", { exact: true })).toHaveValue("Example Services");
  expect(attempts).toBe(2);
});

test("API rejects cross-origin, missing consent, honeypot and public data access", async ({ request, baseURL }) => {
  const origin = baseURL!;
  const data = { submissionId: crypto.randomUUID(), name: "Synthetic Owner", email: "owner@example.com", company: "Example Services", message: "Synthetic integration request.", consent: true };
  const denied = await request.post("/api/contact", { headers: { origin: "https://foreign.example" }, data }); expect(denied.status()).toBe(403);
  for (const change of [{ consent: false }, { website: "spam.example" }, { company: "" }]) {
    const invalid = await request.post("/api/contact", { headers: { origin }, data: { ...data, ...change } }); expect(invalid.status()).toBe(400);
  }
  for (const route of ["/api/leads", "/admin/leads", "/.local-data/leads.jsonl"]) expect((await request.get(route)).status()).toBe(404);
});
