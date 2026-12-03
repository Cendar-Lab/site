import { describe, expect, test } from "bun:test";
import { marketingServices } from "./marketing-services";
import { defaultInquiryCopy, getInquiryCopy, serviceInquiryCopy, workflowInquiryCopy } from "./inquiry-copy";

const slugs = ["aeo", "seo", "email-marketing", "voice-ai-systems", "ai-workload-infrastructure", "autonomous-sre-agents"];

describe("inquiry presentation copy", () => {
  test("covers only the AEO page and every marketing service slug", () => {
    expect(Object.keys(serviceInquiryCopy).sort()).toEqual(slugs.slice().sort());
    expect(marketingServices.map(service => service.slug).sort()).toEqual(slugs.filter(slug => slug !== "aeo").sort());
    for (const slug of slugs) {
      const copy = getInquiryCopy("home", slug);
      expect(copy).toBe(serviceInquiryCopy[slug as keyof typeof serviceInquiryCopy]);
      expect(copy.label.length).toBeGreaterThan(10);
      expect(copy.help.length).toBeGreaterThan(20);
      expect(copy.example.length).toBeGreaterThan(20);
    }
    expect(getInquiryCopy("home", "aeo").label).not.toBe(getInquiryCopy("home", "seo").label);
    expect(getInquiryCopy("home", "email-marketing").help).toContain("does not subscribe");
    expect(getInquiryCopy("home", "ai-workload-infrastructure").example).toContain("dedicated");
  });

  test("home, blog and workflow defaults retain their label, help and example", () => {
    expect(getInquiryCopy()).toBe(defaultInquiryCopy);
    expect(getInquiryCopy("home")).toEqual({
      label: "What would you like to build or improve?",
      help: "Share the goal, environment and constraints. AEO, SEO, email marketing, AI, cloud and software questions are welcome.",
      example: "“We want clearer answers about our services in search and AI discovery. Where should we improve our content and technical setup first?”",
    });
    expect(getInquiryCopy("blog")).toBe(defaultInquiryCopy);
    expect(getInquiryCopy("workflow")).toBe(workflowInquiryCopy);
    expect(getInquiryCopy("workflow").label).toBe("What do you copy, chase, or check manually?");
    expect(getInquiryCopy("workflow").help).toBe("For example: A signed deal in our CRM needs a project, an owner, and an onboarding checklist.");
    expect(getInquiryCopy("workflow").example).toBe("“We copy each won deal into a project sheet, then email the delivery team. Can we connect those steps?”");
  });

  test("unrecognized strings, query-like strings and prototype names never become UI copy", () => {
    for (const slug of ["unknown", "SEO", "seo?message=hello", "__proto__", "constructor", "toString", "?service=seo", ""]) {
      expect(getInquiryCopy("home", slug)).toBe(defaultInquiryCopy);
    }
    expect(getInquiryCopy("blog", "seo")).toBe(defaultInquiryCopy);
    expect(getInquiryCopy("workflow", "seo")).toBe(workflowInquiryCopy);
  });
});
