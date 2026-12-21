import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { siteUrl } from "@/lib/profile";
import { POST } from "./route";

// Rota de contato ponta a ponta, sem banco: LOCAL_PREVIEW grava em arquivo (o caminho com Postgres está em integration/).
// O limite de 20 envios por minuto vale para o processo inteiro de `bun test`: este arquivo faz menos de 12 envios válidos.
const origin = new URL(siteUrl).origin;
const submission = (id: string, change: Record<string, unknown> = {}) => ({
  submissionId: id, name: "Test Owner", email: "owner@example.com", company: "Example Services",
  message: "Synthetic workflow inquiry for the route test.", consent: true, ...change,
});
const send = (body: unknown, headers: Record<string, string> = {}) => POST(new Request(`${origin}/api/contact`, {
  method: "POST", headers: { origin, "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body),
}));

const saved = { DATABASE_URL: process.env.DATABASE_URL, LOCAL_PREVIEW: process.env.LOCAL_PREVIEW, LOCAL_DATA_DIR: process.env.LOCAL_DATA_DIR };
let dir = "";
beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "cendar-contact-route-"));
  delete process.env.DATABASE_URL;
  process.env.LOCAL_PREVIEW = "true"; process.env.LOCAL_DATA_DIR = dir;
});
afterAll(async () => {
  for (const [key, value] of Object.entries(saved)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
  await rm(dir, { recursive: true, force: true });
});

test("origin and content type are checked before anything is parsed or stored", async () => {
  const foreign = await send(submission(crypto.randomUUID()), { origin: "https://foreign.example" });
  expect(foreign.status).toBe(403);
  expect(foreign.headers.get("Cache-Control")).toBe("no-store");
  expect((await send(submission(crypto.randomUUID()), { "content-type": "text/plain" })).status).toBe(400);
  expect(await readdir(dir)).toHaveLength(0);
});

test("empty, malformed and invalid bodies are refused with 400 and nothing is stored", async () => {
  expect((await send({})).status).toBe(400);
  expect((await send("{")).status).toBe(400);
  expect((await send(submission("not-a-uuid"))).status).toBe(400);
  const missingName = await send(submission(crypto.randomUUID(), { name: "" }));
  expect(missingName.status).toBe(400);
  expect(await missingName.json()).toMatchObject({ field: "name" });
  const badEmail = await send(submission(crypto.randomUUID(), { email: "wrong" }));
  expect(await badEmail.json()).toMatchObject({ field: "email" });
  const noConsent = await send(submission(crypto.randomUUID(), { consent: false }));
  expect(await noConsent.json()).toMatchObject({ field: "consent" });
  expect((await send(submission(crypto.randomUUID(), { website: "spam.example" }))).status).toBe(400);
  expect(await readdir(dir)).toHaveLength(0);
});

test("valid inquiry is stored once; retry is idempotent; a different body with the same id conflicts", async () => {
  const id = crypto.randomUUID();
  const first = await send(submission(id));
  expect(first.status).toBe(201);
  expect(first.headers.get("Cache-Control")).toBe("no-store");
  expect(await first.json()).toEqual({ ok: true, status: "received", receiptId: id });
  const stored = JSON.parse(await readFile(path.join(dir, "leads", `${id}.json`), "utf8"));
  expect(stored.data).toMatchObject({ name: "Test Owner", email: "owner@example.com", company: "Example Services", consent: true });
  expect(stored.data).not.toHaveProperty("submissionId");
  expect((await send(submission(id))).status).toBe(200);
  const conflict = await send(submission(id, { message: "A different project using the same reference." }));
  expect(conflict.status).toBe(409);
  expect(await readdir(path.join(dir, "leads"))).toHaveLength(1);
});

test("a new inquiry logs one line for the owner alert, without personal data; a retry, a conflict or a bot logs nothing", async () => {
  const log = console.log;
  const lines: string[] = [];
  console.log = (...args: unknown[]) => { lines.push(args.join(" ")); };
  try {
    const inquiry = submission(crypto.randomUUID(), { entryPoint: "blog", source: "google" });
    expect((await send(inquiry)).status).toBe(201);
    expect((await send(inquiry)).status).toBe(200);
    expect((await send({ ...inquiry, message: "A different project using the same reference." })).status).toBe(409);
    expect((await send(submission(crypto.randomUUID(), { website: "spam.example" }))).status).toBe(400);
    expect((await send(submission(crypto.randomUUID(), { source: "owner@example.com" }))).status).toBe(201);
  } finally { console.log = log; }
  expect(lines).toEqual(["[pedido] novo pagina=blog origem=google", "[pedido] novo pagina=other origem=other"]);
});

test("unconfigured storage answers 503 without claiming receipt", async () => {
  delete process.env.LOCAL_PREVIEW;
  try {
    const response = await send(submission(crypto.randomUUID()));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "We could not confirm receipt. Your message is still here." });
  } finally { process.env.LOCAL_PREVIEW = "true"; }
});
