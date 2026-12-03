import { test, expect } from "@playwright/test";
import { marketingServices } from "../lib/marketing-services";
const landing = "/services/workflow-automation";

test("service page titles name Cendar Lab once across search and social metadata", async ({ page }) => {
  for (const service of marketingServices) {
    await page.goto(`/services/${service.slug}`);
    const pageTitle = await page.title();
    expect(pageTitle.match(/Cendar Lab/g)).toHaveLength(1);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", pageTitle);
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute("content", pageTitle);
  }
});

test("home explains broad engineering scope and preserves workflow and founder navigation", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Get found. Earn trust. Win the next conversation.");
  await expect(page).toHaveTitle("AEO, SEO & AI Automation for B2B | Cendar Lab");
  await expect(page.locator("#services")).toBeVisible();
  await expect(page.locator("#services")).toContainText("Agents, voice systems and inference infrastructure");
  await expect(page.getByRole("link", { name: "See all 29 field notes →" })).toHaveAttribute("href", "/blog");
  await expect(page.getByLabel("What would you like to build or improve?", { exact: true })).toBeVisible();
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await expect(page.locator("#work")).toContainText("not a Cendar client endorsement");
  await page.getByRole("link", { name: "Find your automation opportunity" }).click();
  await expect(page).toHaveURL(new RegExp(`${landing}$`));
  expect(errors).toEqual([]);
});

test("landing is readable at 320, 390, 768 and 1280px with an honest example", async ({ page }, info) => {
  await page.goto(landing);
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Move work forward without the manual handoffs.");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const name of ["Your name", "Work email", "Company name"]) {
      const input = page.getByLabel(name, { exact: true });
      expect(await input.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
    }
    await expect(page.getByRole("navigation", { name: "On this page" })).toBeVisible();
    for (const link of await page.getByRole("navigation", { name: "On this page" }).getByRole("link").all()) {
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await page.screenshot({ path: info.outputPath(`landing-${width}.png`), fullPage: true });
    await page.screenshot({ path: info.outputPath(`hero-${width}.png`) });
    const primaryCta = await page.locator('section[aria-labelledby="hero-heading"] a[data-track="contact_open"]').boundingBox();
    expect(primaryCta!.y + primaryCta!.height).toBeLessThanOrEqual(900);
    await page.locator("#contact").screenshot({ path: info.outputPath(`contact-${width}.png`) });
    await expect(page.getByRole("link", { name: "Skip to content" })).not.toBeInViewport();
    expect(await page.locator('.inquiry-form button[type="submit"]').evaluate(el => el.getBoundingClientRect().height)).toBeLessThanOrEqual(56);
  }
  await expect(page.locator("#sample-workflow")).toContainText("Illustrative example");
  await expect(page.locator("#sample-workflow li")).toHaveCount(5);
  await expect(page.locator("#group-work")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/Zero Hallucination|HIPAA|48 hours|booked client|\$490/);
  await expect(page.locator('[name="website"]')).toBeHidden();
});

test("metadata and machine-readable content describe a service, not a subscription", async ({ page, request, baseURL }) => {
  await page.goto(landing);
  await expect(page).toHaveTitle("Workflow Automation & CRM Integration | Cendar Lab");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}${landing}`);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
  const text = schemas.join(" ");
  expect(text).toContain('"@type":"Service"');
  expect(text).not.toContain("SoftwareApplication");
  expect(text).not.toContain("priceCurrency");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200); expect(await sitemap.text()).toContain(landing);
  const llms = await request.get("/llms.txt");
  expect(await llms.text()).toContain(landing); expect(await llms.text()).not.toContain("sub-500ms");
  expect((await request.get("/services/does-not-exist")).status()).toBe(404);
});

test("FAQ, skip link, optional details and errors are keyboard accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(landing);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  const faq = page.locator("#project-faq summary").filter({ hasText: "Do we need AI for this?" });
  await faq.focus(); await expect(faq).toBeFocused(); await page.keyboard.press("Enter");
  await expect(page.getByText(/No\. Moving agreed fields between tools/)).toBeVisible();
  await page.getByRole("button", { name: "Send my project request", exact: true }).click();
  await expect(page.getByLabel("Your name", { exact: true })).toBeFocused();
  await expect(page.getByLabel("Your name", { exact: true })).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("form").getByRole("alert")).toContainText("Enter your name");
  const optional = page.getByText("Add project details (optional)", { exact: true });
  await optional.focus(); await page.keyboard.press("Enter");
  await expect(page.getByLabel("Company website", { exact: true })).toBeVisible();
});

test("consent refusal, acceptance, repeated acceptance, revocation and reload", async ({ page }) => {
  const calls: string[] = [], external: string[] = [];
  page.on("request", request => {
    if (request.url().includes("/api/events")) calls.push(request.postData() || "");
    if (/google-analytics|googletagmanager|facebook\.net|api\.msccompany/.test(request.url())) external.push(request.url());
  });
  await page.goto(`${landing}?utm_source=person@example.com`);
  await page.getByRole("button", { name: "No thanks", exact: true }).click();
  await page.getByRole("link", { name: "Plan my workflow automation", exact: true }).first().click();
  await page.reload(); expect(calls).toHaveLength(0);
  await page.getByRole("button", { name: "Analytics preferences", exact: true }).click();
  await expect(page.getByRole("button", { name: "Allow analytics", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  await expect.poll(() => calls.length).toBe(1);
  expect(JSON.parse(calls[0])).toEqual({ event: "page_view", source: "other", consent: true });
  await page.getByRole("button", { name: "Analytics preferences", exact: true }).click();
  await page.getByRole("button", { name: "Allow analytics", exact: true }).click();
  expect(calls).toHaveLength(1);
  await page.reload(); await expect.poll(() => calls.length).toBe(2);
  await page.getByRole("button", { name: "Analytics preferences", exact: true }).click();
  await page.getByRole("button", { name: "No thanks", exact: true }).click();
  await page.reload();
  await page.getByLabel("Your name", { exact: true }).fill("Synthetic owner");
  expect(calls).toHaveLength(2); expect(external).toEqual([]);
  expect(calls.join(" ")).not.toContain("person@example.com");
});

test("landing CTAs lead to the real inquiry and section links resolve on mobile", async ({ page }) => {
  // Visibility can become true before a native smooth scroll has finished. Starting the
  // next automated click then races its own scroll-into-view with the previous animation.
  // Observe settling instead of disabling motion, forcing a target or sleeping a fixed time.
  const settleScroll = () => page.evaluate(() => new Promise<void>(resolve => {
    let previous = window.scrollY, stableFrames = 0;
    function check() {
      const current = window.scrollY;
      stableFrames = Math.abs(current - previous) < 0.5 ? stableFrames + 1 : 0;
      previous = current;
      if (stableFrames >= 4) resolve(); else requestAnimationFrame(check);
    }
    requestAnimationFrame(check);
  }));
  await page.goto(landing);
  const ctas = page.getByRole("link", { name: "Plan my workflow automation", exact: true });
  await expect(ctas).toHaveCount(3);
  for (const link of await ctas.all()) {
    await expect(link).toHaveAttribute("href", "#project-inquiry");
    await link.click();
    await expect(page.getByLabel("Your name", { exact: true })).toBeInViewport();
    await settleScroll();
    await expect(page.getByLabel("Your name", { exact: true })).toBeInViewport();
  }
  await page.getByRole("link", { name: "See a sales-to-delivery workflow" }).click();
  await expect(page.getByRole("heading", { name: "From signed deal to first task." })).toBeInViewport();
  await settleScroll();
  for (const link of await page.getByRole("navigation", { name: "On this page" }).getByRole("link").all()) {
    const href = await link.getAttribute("href");
    await link.click();
    await expect(page.locator(href!)).toBeInViewport();
    await settleScroll();
    await expect(page.locator(href!)).toBeInViewport();
  }
  await expect(page.getByRole("figure")).toContainText("Illustrative example. Not a live integration.");
});

test("key text and CTAs meet AA contrast on their rendered solid backgrounds", async ({ page }) => {
  await page.goto(landing);
  const results = await page.locator('h1, h1 em, #sample-workflow h2, #sample-workflow h3, #sample-workflow p, #sample-workflow a, .inquiry-form label, .inquiry-form button[type="submit"]').evaluateAll(elements => {
    const rgb = (value: string) => value.match(/[\d.]+/g)!.map(Number);
    const luminance = (values: number[]) => values.slice(0, 3).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
    return elements.filter(el => (el as HTMLElement).offsetHeight > 0).map(el => {
      const style = getComputedStyle(el);
      let parent: Element | null = el, background = [255, 255, 255];
      while (parent) {
        const color = rgb(getComputedStyle(parent).backgroundColor);
        if (color.length === 3 || color[3] === 1) { background = color; break; }
        parent = parent.parentElement;
      }
      const foreground = luminance(rgb(style.color)), behind = luminance(background);
      const size = parseFloat(style.fontSize), weight = parseInt(style.fontWeight);
      return { text: el.textContent?.trim().slice(0, 55), ratio: (Math.max(foreground, behind) + .05) / (Math.min(foreground, behind) + .05), minimum: size >= 24 || (size >= 18.67 && weight >= 700) ? 3 : 4.5 };
    });
  });
  expect(results.length).toBeGreaterThan(10);
  for (const result of results) expect(result.ratio, result.text).toBeGreaterThanOrEqual(result.minimum);
});

test("existing solution and blog URLs remain available pending editorial reconciliation", async ({ request }) => {
  for (const route of ["/solutions", "/solutions/ai-receptionist", "/solutions/specialist-agents", "/blog", "/blog/how-dental-clinic-booked-43-appointments-ai-receptionist"])
    expect((await request.get(route)).status()).toBe(200);
});
