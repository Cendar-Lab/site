import { expect, test } from "@playwright/test";
import { aeo } from "../lib/aeo";
import { defaultInquiryCopy, getInquiryCopy, serviceInquiryCopy, workflowInquiryCopy } from "../lib/inquiry-copy";
import { marketingServices } from "../lib/marketing-services";
import { workflow } from "../lib/workflow";

test.beforeEach(async ({ page }) => {
  // UI-only checks: allow loopback GET/HEAD, never submissions or external requests.
  await page.route("**/*", route => {
    const request = route.request();
    const local = ["127.0.0.1", "localhost", "[::1]"].includes(new URL(request.url()).hostname);
    return local && ["GET", "HEAD"].includes(request.method()) ? route.continue() : route.abort();
  });
});

for (const slug of ["aeo", ...marketingServices.map(service => service.slug)]) {
  test(`${slug}: inquiry copy matches the service without changing its form`, async ({ page }) => {
    const route = `/services/${slug}`;
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    const copy = getInquiryCopy("home", slug);
    expect(copy).toEqual(serviceInquiryCopy[slug as keyof typeof serviceInquiryCopy]);
    const service = marketingServices.find(item => item.slug === slug);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(service ? `${service.headline} ${service.accent}`.trim() : "Make your expertise the answer buyers find.");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", service?.description ?? aeo.description);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${route}$`));
    await expect(page.locator("#project-inquiry")).toHaveAttribute("aria-labelledby", "inquiry-heading");
    await expect(page.locator("#contact #inquiry-heading")).toHaveText(service?.closingHeading ?? "Give buyers a clearer reason to choose your business.");
    await expect(page.locator(`a[href="#project-inquiry"]`).first()).toBeAttached();
    await expect(page.locator("#contact").getByText(copy.example, { exact: true })).toBeVisible();
    const message = page.getByRole("textbox", { name: copy.label, exact: true });
    await expect(message).toHaveValue("");
    const help = await message.getAttribute("aria-describedby");
    expect(help).toBeTruthy();
    await expect(page.locator(`[id=${JSON.stringify(help!.split(" ")[0])}]`)).toHaveText(copy.help);
    await expect(page.locator('textarea[name="message"]')).not.toHaveAttribute("placeholder", /.+/);
    await expect(page.locator('input[name="consent"]')).not.toBeChecked();
    expect(await page.locator("#project-inquiry form").evaluate((form: HTMLFormElement) =>
      Array.from(new FormData(form).keys()))).toEqual(["name", "email", "company", "message", "companyWebsite", "tools", "timeline", "budgetRange", "website"]);
  });
}

test("home ignores query parameters and keeps the original default", async ({ page }) => {
  await page.goto("/?service=seo&message=do-not-use-this");
  await expect(page.getByRole("textbox", { name: defaultInquiryCopy.label, exact: true })).toHaveValue("");
  await expect(page.locator("#contact").getByText(defaultInquiryCopy.example, { exact: true })).toBeVisible();
  await expect(page.locator("#contact").getByText(defaultInquiryCopy.help, { exact: true })).toBeVisible();
  await expect(page.locator("#project-inquiry")).toHaveAttribute("aria-labelledby", "inquiry-heading");
  await expect(page.locator("#contact")).not.toContainText("do-not-use-this");
});

test("workflow retains its original question, help and example", async ({ page }) => {
  await page.goto(workflow.path);
  await expect(page.getByRole("textbox", { name: workflowInquiryCopy.label, exact: true })).toHaveValue("");
  await expect(page.locator("#contact").getByText(workflowInquiryCopy.help, { exact: true })).toBeVisible();
  await expect(page.locator("#contact").getByText(workflowInquiryCopy.example, { exact: true })).toBeVisible();
  await expect(page.locator("#project-inquiry")).toHaveAttribute("aria-labelledby", "inquiry-heading");
});
