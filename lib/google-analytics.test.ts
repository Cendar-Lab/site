import { expect, test } from "bun:test";
import { deniedConsent, googleEvent, validMeasurementId, isMeasurementOrigin } from "./google-analytics";

const paths = ["/", "/services/aeo", "/services/seo", "/blog/aeo-readiness-checklist"];

test("GA4 identifier fails closed without a configured web measurement ID", () => {
  for (const invalid of [undefined, "", "550078694", "AW-1234567890", "GTM-123456", "G-TESTCENDAR?email=private@example.com"]) {
    expect(validMeasurementId(invalid)).toBeNull();
  }
  expect(validMeasurementId("G-TESTCENDAR")).toBe("G-TESTCENDAR");
});

test("a preview or foreign host cannot send data into the production origin", () => {
  expect(isMeasurementOrigin("https://cendarlab.com")).toBe(true);
  for (const origin of ["http://127.0.0.1:3260", "https://preview.cendarlab.com", "https://cendarlab.com.foreign.example", "http://cendarlab.com"]) expect(isMeasurementOrigin(origin)).toBe(false);
});

test("only an inventoried public route and an existing event can become GA4 data", () => {
  for (const route of ["/crm", "/crm/login", "/api/contact", "/missing/private-person", "/services/aeo?email=private@example.com", "/services/aeo#private"]) {
    expect(googleEvent("page_view", route, paths, "direct")).toBeNull();
  }
  expect(googleEvent("purchase", "/", paths, "direct")).toBeNull();
  expect(googleEvent("unknown_event", "/", paths, "direct")).toBeNull();
});

test("received inquiry maps once to generate_lead without money or contact data", () => {
  const result = googleEvent("lead_sent", "/services/aeo", paths, "private@example.com")!;
  expect(result.name).toBe("generate_lead");
  expect(result.params).toMatchObject({ page_location: "https://cendarlab.com/services/aeo", page_referrer: "", page_title: "Cendar Lab", source_category: "other" });
  expect(result.params).not.toHaveProperty("value");
  expect(result.params).not.toHaveProperty("currency");
  expect(result.params).not.toHaveProperty("user_id");
  expect(JSON.stringify(result)).not.toContain("private@example.com");
  expect(googleEvent("contact_open", "/", paths, "google")!.name).toBe("contact_open");
  expect(deniedConsent).toEqual({ analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
});
