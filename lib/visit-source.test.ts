import { afterAll, expect, test } from "bun:test";
import { visitSource } from "./visit-source";

const original = globalThis.location;
const open = (search: string) => Object.defineProperty(globalThis, "location", { value: { search }, configurable: true, writable: true });
afterAll(() => { Object.defineProperty(globalThis, "location", { value: original, configurable: true, writable: true }); });

test("the channel that brought the visit survives internal navigation, and only as a category", () => {
  open("");
  expect(visitSource()).toBe("direct");
  open("?utm_source=google&gclid=abc123");
  expect(visitSource()).toBe("google");
  open("");
  expect(visitSource()).toBe("google");
  open("?utm_source=person@example.com");
  expect(visitSource()).toBe("other");
  open("?utm_source=LinkedIn");
  expect(visitSource()).toBe("linkedin");
});
