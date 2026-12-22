import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import sitemap from "@/app/sitemap";
import { siteUrl } from "./profile";
import { gamesCopy, gamesPaths, regions, towers } from "./games";

describe("games pages", () => {
  test("titles and descriptions fit the search result limits", () => {
    for (const { title, description } of Object.values(gamesCopy)) {
      expect(`${title} | Cendar Lab`.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeGreaterThanOrEqual(120);
      expect(description.length).toBeLessThanOrEqual(158);
    }
  });
  test("both languages are in the sitemap, which also enables measurement", () => {
    const urls = sitemap().map(entry => entry.url);
    for (const path of Object.values(gamesPaths)) expect(urls).toContain(`${siteUrl}${path}`);
  });
  test("every image the page asks for exists", () => {
    const files = ["og.jpg", "pindorama-mesa.webp", ...towers.map(t => `torre-${t.id}.webp`),
      ...regions.flatMap(r => [240, 828, 1600].map(width => `${r.id}-${width}.webp`))];
    for (const file of files) expect(existsSync(`public/images/games/${file}`), file).toBe(true);
  });
});
