import { expect, test } from "@playwright/test";

test("public media has a bounded lifetime and retains security headers", async ({ request }) => {
  for (const path of ["/images/blog/aeo-and-seo.png", "/images/games/recife-828.webp", "/brand-elements/cendar-lab/busca.svg", "/system-sculpture.glb", "/social-card.png"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["cache-control"], path).toBe("public, max-age=86400");
    expect(response.headers()["x-content-type-options"], path).toBe("nosniff");
  }
});

test("media policy leaves pages, data and missing files alone", async ({ request }) => {
  for (const path of ["/", "/ai-catalog.json", "/images/missing.png"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(path.includes("missing") ? 404 : 200);
    expect(response.headers()["cache-control"], path).not.toBe("public, max-age=86400");
  }
});
