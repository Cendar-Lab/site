import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { siteUrl } from "@/lib/profile";
import { POST } from "./route";

// Rota de eventos sem banco: LOCAL_PREVIEW grava em arquivo (o caminho com Postgres está em integration/).
const origin = new URL(siteUrl).origin;
const send = (body: unknown, headers: Record<string, string> = {}) => POST(new Request(`${origin}/api/events`, {
  method: "POST", headers: { origin, "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body),
}));

const saved = { DATABASE_URL: process.env.DATABASE_URL, LOCAL_PREVIEW: process.env.LOCAL_PREVIEW, LOCAL_DATA_DIR: process.env.LOCAL_DATA_DIR };
let dir = "";
beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "cendar-events-route-"));
  delete process.env.DATABASE_URL;
  process.env.LOCAL_PREVIEW = "true"; process.env.LOCAL_DATA_DIR = dir;
});
afterAll(async () => {
  for (const [key, value] of Object.entries(saved)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
  await rm(dir, { recursive: true, force: true });
});
const lines = async () => (await readFile(path.join(dir, "events.jsonl"), "utf8").catch(() => "")).split("\n").filter(Boolean).map(line => JSON.parse(line));

test("foreign origin, wrong content type and invalid events are refused and nothing is stored", async () => {
  expect((await send({ event: "page_view", consent: true }, { origin: "https://foreign.example" })).status).toBe(403);
  expect((await send({ event: "page_view", consent: true }, { "content-type": "text/plain" })).status).toBe(400);
  expect((await send("{")).status).toBe(400);
  expect((await send({})).status).toBe(400);
  expect((await send({ event: "page_view" })).status).toBe(400);
  expect((await send({ event: "page_view", consent: false })).status).toBe(400);
  expect((await send({ event: "someone@example.com", consent: true })).status).toBe(400);
  expect(await lines()).toHaveLength(0);
});

test("consented event is stored with source and project reduced to allowlisted values", async () => {
  const stored = await send({ event: "project_open", project: "atlas", source: "LinkedIn", consent: true, email: "person@example.com" });
  expect(stored.status).toBe(204);
  expect(await stored.text()).toBe("");
  const sanitized = await send({ event: "page_view", project: "not-a-project", source: "https://example.com/private", consent: true });
  expect(sanitized.status).toBe(204);
  const rows = await lines();
  expect(rows).toHaveLength(2);
  expect(rows[0].data).toEqual({ event: "project_open", source: "linkedin", project: "atlas" });
  expect(rows[1].data).toEqual({ event: "page_view", source: "other", project: null });
});

test("unconfigured storage answers 503", async () => {
  delete process.env.LOCAL_PREVIEW;
  try { expect((await send({ event: "page_view", consent: true })).status).toBe(503); }
  finally { process.env.LOCAL_PREVIEW = "true"; }
});
