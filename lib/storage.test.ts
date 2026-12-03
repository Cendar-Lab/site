import { test, expect } from "bun:test";
import { mkdtemp, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseLead } from "./intake";
import { storeLead, SubmissionConflict } from "./storage";

const lead = parseLead({ name: "Test Owner", email: "owner@example.com", company: "Example Services", message: "Synthetic workflow inquiry for local testing.", consent: true });
test("atomic local persistence survives concurrent retry and keeps distinct projects", async () => {
  const previous = { DATABASE_URL: process.env.DATABASE_URL, LOCAL_PREVIEW: process.env.LOCAL_PREVIEW, LOCAL_DATA_DIR: process.env.LOCAL_DATA_DIR };
  const dir = await mkdtemp(path.join(tmpdir(), "cendar-intake-test-"));
  try {
    delete process.env.DATABASE_URL; process.env.LOCAL_PREVIEW = "true"; process.env.LOCAL_DATA_DIR = dir;
    const id = crypto.randomUUID();
    const results = await Promise.all(Array.from({ length: 8 }, () => storeLead(id, lead)));
    expect(results.filter(r => r.created)).toHaveLength(1);
    expect(results.every(r => r.id === id)).toBe(true);
    expect(JSON.parse(await readFile(path.join(dir, "leads", `${id}.json`), "utf8")).data).toEqual(lead);
    await expect(storeLead(id, { ...lead, message: "A different project with the same reference." })).rejects.toBeInstanceOf(SubmissionConflict);
    expect((await storeLead(crypto.randomUUID(), lead)).created).toBe(true);
    expect(await readdir(path.join(dir, "leads"))).toHaveLength(2);
  } finally {
    for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
  }
});
test("unconfigured storage and nonlocal preview databases fail closed", async () => {
  const previous = { DATABASE_URL: process.env.DATABASE_URL, LOCAL_PREVIEW: process.env.LOCAL_PREVIEW };
  try {
    delete process.env.DATABASE_URL; delete process.env.LOCAL_PREVIEW;
    await expect(storeLead(crypto.randomUUID(), lead)).rejects.toThrow("Storage not configured");
    process.env.LOCAL_PREVIEW = "true"; process.env.DATABASE_URL = "postgres://localhost.example.invalid/cendar_test";
    await expect(storeLead(crypto.randomUUID(), lead)).rejects.toThrow();
  } finally {
    for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
  }
});
