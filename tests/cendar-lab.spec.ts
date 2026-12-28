import { test, expect } from "@playwright/test";
import { listedArticles } from "../lib/blog";
const landing = "/";

test("home presents datasets and domain agents, with founder and field notes", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Brazilian law, as data you can verify.");
  await expect(page).toHaveTitle("Brazilian Legal Training Data & AI Agents | Cendar Lab");
  await expect(page.locator("#datasets article")).toHaveCount(3);
  for (const slug of ["brazil-constitution-1988-lean", "brazil-election-2026-lean", "obm-lean"])
    await expect(page.locator(`#datasets a[href="/datasets/${slug}"]`)).toBeVisible();
  await expect(page.locator("#uses li")).toHaveCount(5);
  await expect(page.locator("#agents")).toContainText("Arandu");
  await expect(page.getByRole("link", { name: `See all ${listedArticles.length} field notes →` })).toHaveAttribute("href", "/blog");
  await expect(page.getByLabel("Which data or agent do you need?", { exact: true })).toBeVisible();
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await expect(page.locator("#work")).toContainText("not a Cendar client endorsement");
  await expect(page.locator("main")).not.toContainText(/AEO|email marketing|workflow automation/i);
  expect(errors).toEqual([]);
});

test("home ignores query parameters in the inquiry copy", async ({ page }) => {
  await page.goto("/?service=seo&message=do-not-use-this");
  await expect(page.getByLabel("Which data or agent do you need?", { exact: true })).toHaveValue("");
  await expect(page.locator("#contact")).not.toContainText("do-not-use-this");
});

test("home is readable at 320, 390, 768 and 1280px", async ({ page }, info) => {
  await page.goto(landing);
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Brazilian law, as data you can verify.");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const name of ["Your name", "Work email", "Company name"]) {
      const input = page.getByLabel(name, { exact: true });
      expect(await input.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
    }
    await page.screenshot({ path: info.outputPath(`landing-${width}.png`), fullPage: true });
    await page.screenshot({ path: info.outputPath(`hero-${width}.png`) });
    const primaryCta = await page.locator('main a.button[data-track="contact_open"]').first().boundingBox();
    expect(primaryCta!.y + primaryCta!.height).toBeLessThanOrEqual(900);
    await page.locator("#contact").screenshot({ path: info.outputPath(`contact-${width}.png`) });
    await expect(page.getByRole("link", { name: "Skip to content" })).not.toBeInViewport();
    expect(await page.locator('.inquiry-form button[type="submit"]').evaluate(el => el.getBoundingClientRect().height)).toBeLessThanOrEqual(56);
  }
  await expect(page.locator("#group-work")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/Zero Hallucination|HIPAA|48 hours|booked client|\$490/);
  await expect(page.locator('[name="website"]')).toBeHidden();
});

test("metadata and machine-readable content describe datasets and agents", async ({ page, request, baseURL }) => {
  await page.goto(landing);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", baseURL!);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const graph = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap(text => JSON.parse(text)["@graph"] || []);
  const organizations = graph.filter(item => item["@type"] === "Organization");
  expect(organizations).toHaveLength(1);
  expect(organizations[0].description).toContain("verified datasets");
  expect(organizations[0].sameAs).toContain("https://github.com/Cendar-Lab");
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("verified datasets");
  expect(llms).not.toMatch(/\/services\/|\/solutions/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toMatch(/\/services\/|\/solutions|aeo-checker/);
});

test("retired marketing URLs redirect permanently", async ({ request }) => {
  const moves: [string, string][] = [
    ["/services/aeo", "/"], ["/services/workflow-automation", "/agents"], ["/services/autonomous-sre-agents", "/agents"], ["/services/seo", "/"], ["/solutions", "/agents"], ["/solutions/ai-receptionist", "/agents"],
    ["/tools/aeo-checker", "/blog/aeo-readiness-checklist"], ["/tools/agent-readiness", "/blog/aeo-readiness-checklist"],
    ["/blog/how-dental-clinic-booked-43-appointments-ai-receptionist", "/blog"], ["/blog/how-to-scope-a-crm-integration", "/blog"],
  ];
  for (const [from, to] of moves) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect([301, 308], from).toContain(response.status());
    expect(new URL(response.headers().location, "http://x").pathname, from).toBe(to);
  }
});

test("skip link, optional details and errors are keyboard accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(landing);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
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
  // Build do CI tem um ID fictício do Google: responde aqui mesmo, sem sair para a rede.
  await page.route("https://www.googletagmanager.com/**", route => route.fulfill({ contentType: "application/javascript", body: "" }));
  page.on("request", request => {
    if (request.url().includes("/api/events")) calls.push(request.postData() || "");
    if (/google-analytics|googletagmanager|facebook\.net|api\.msccompany/.test(request.url())) external.push(request.url());
  });
  await page.goto(`${landing}?utm_source=person@example.com`);
  await page.getByRole("button", { name: "No thanks", exact: true }).click();
  await page.locator("header").getByRole("link", { name: "Request a sample", exact: true }).click();
  await page.reload(); expect(calls).toHaveLength(0); expect(external).toEqual([]);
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
  // Com Google no build: um carregamento por página aberta com o sim, nenhum depois do não.
  const google = "https://www.googletagmanager.com/gtag/js?id=G-TESTCENDAR";
  expect(calls).toHaveLength(2); expect(external).toEqual(process.env.CENDAR_GA_TEST === "true" ? [google, google] : []);
  expect(calls.join(" ")).not.toContain("person@example.com");
});

test("home CTAs lead to the real inquiry and section links resolve on mobile", async ({ page }) => {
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
  const ctas = page.locator('a[href="#project-inquiry"][data-track="contact_open"]');
  await expect(ctas).toHaveCount(2);
  for (const link of await ctas.all()) {
    await link.click();
    await expect(page.getByLabel("Your name", { exact: true })).toBeInViewport();
    await settleScroll();
    await expect(page.getByLabel("Your name", { exact: true })).toBeInViewport();
  }
  await page.getByRole("link", { name: "See the legal dataset" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Brazilian law, with an answer you can check.");
});

test("key text and CTAs meet AA contrast on their rendered solid backgrounds", async ({ page }) => {
  await page.goto(landing);
  const results = await page.locator('h1, h1 em, #datasets h2, #datasets h3, #datasets p, #datasets a, .inquiry-form label, .inquiry-form button[type="submit"]').evaluateAll(elements => {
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
