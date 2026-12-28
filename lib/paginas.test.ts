import { expect, test } from "bun:test";
import { Glob } from "bun";
import type { Metadata } from "next";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import InferenceCalculatorPage from "../app/(en)/tools/inference-calculator/page";
import { siteUrl } from "./profile";
import { metadata as root } from "./root-metadata";

// Opens every page file and reads the metadata Next publishes for it, including one entry per blog post, dataset and project.
type Page = {
  metadata?: Metadata;
  generateMetadata?: (props: { params: Promise<object> }) => Promise<Metadata>;
  generateStaticParams?: () => object[] | Promise<object[]>;
};

const pages: { route: string; metadata: Metadata }[] = [];
for (const file of new Glob("app/**/page.tsx").scanSync()) {
  // The /pt catch-all only answers "not found": it publishes no address.
  if (file.includes("[...")) continue;
  const page = await import(`../${file}`) as Page;
  for (const params of page.generateStaticParams ? await page.generateStaticParams() : [{}]) {
    let route = file.replace(/\\/g, "/").replace(/^app|\/\([^)]+\)|\/page\.tsx$/g, "");
    for (const [name, value] of Object.entries(params)) route = route.replace(`[${name}]`, String(value));
    pages.push({ route, metadata: page.metadata ?? await page.generateMetadata!({ params: Promise.resolve(params) }) });
  }
}

test("the calculator page opens with the tool, and Request a sample leads to the form on the home page", () => {
  const html = renderToStaticMarkup(createElement(InferenceCalculatorPage));
  expect(html).toContain('type="range"');
  expect(html).toContain('href="/#project-inquiry"');
});

test("every page publishes its own address, a share image and the brand only once", () => {
  expect(pages.length).toBeGreaterThan(20);
  const { template } = root.title as { template: string };
  for (const { route, metadata: { title, alternates, openGraph, twitter } } of pages) {
    expect(alternates?.canonical, route).toBe(route || siteUrl);
    expect(openGraph?.url, route).toBe(route || siteUrl);
    // Next replaces the layout's openGraph with the page's: without its own image, the shared link has none.
    const image = [openGraph?.images].flat()[0];
    expect(image, route).toBeTruthy();
    if (route.startsWith("/blog/")) expect(twitter?.images, route).toEqual([(image as { url: string }).url]);
    const shown = typeof title === "string" ? template.replace("%s", title) : (title as { absolute: string }).absolute;
    expect(shown.split("Cendar Lab"), route).toHaveLength(2);
  }
});
