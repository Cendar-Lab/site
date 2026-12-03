import { test, expect } from "bun:test";
import { readRequest, requestError } from "./request";
import { siteUrl } from "./profile";
const origin = new URL(siteUrl).origin;
const request = (sentOrigin: string, body = "{}", type = "application/json") => new Request(`${origin}/api/contact`, { method: "POST", headers: { origin: sentOrigin, "content-type": type }, body });
test("origin requires the configured host and port, without localhost prefix bypass", async () => {
  expect(await readRequest(request(origin), "contact")).toEqual({});
  for (const foreign of ["https://foreign.example", "http://127.0.0.1:1", "http://localhost:3210@foreign.example", "null"])
    await expect(readRequest(request(foreign), "contact")).rejects.toThrow("origin");
});
test("request rejects oversized, non-JSON and malformed bodies", async () => {
  await expect(readRequest(request(origin, "x".repeat(17000)), "contact")).rejects.toThrow("size");
  await expect(readRequest(request(origin, "{}", "text/plain"), "contact")).rejects.toThrow("type");
  await expect(readRequest(request(origin, "{"), "contact")).rejects.toThrow();
  expect(requestError(new Error("origin")).status).toBe(403);
  expect(requestError(new Error("size")).status).toBe(413);
  expect(requestError(new Error("rate")).headers.get("Retry-After")).toBe("60");
  expect(requestError(new Error("body")).headers.get("Cache-Control")).toBe("no-store");
});
