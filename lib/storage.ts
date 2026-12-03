import { appendFile, mkdir, readFile, writeFile, link, unlink } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql as query } from "drizzle-orm";
import { analytics } from "@/db/schema";
import { isSubmissionId, type Lead } from "./intake";

let database: ReturnType<typeof drizzle> | undefined;
function db() {
  if (!process.env.DATABASE_URL) throw new Error("Storage not configured");
  // Preview must never inherit production database credentials accidentally.
  const url = new URL(process.env.DATABASE_URL);
  if (process.env.LOCAL_PREVIEW === "true" && !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) throw new Error("Preview requires a local database");
  return database ??= drizzle(postgres(process.env.DATABASE_URL, { max: 3, connect_timeout: 5 }));
}
function localDir() {
  if (process.env.LOCAL_PREVIEW !== "true") throw new Error("Storage not configured");
  // Runtime-only preview data must never be bundled into the standalone artifact.
  return path.resolve(/*turbopackIgnore: true*/ process.env.LOCAL_DATA_DIR || ".local-data");
}
export class SubmissionConflict extends Error {}

/** The existing portfolio schema remains the sole write destination. No central-API fallback. */
export async function storeLead(id: string, data: Lead): Promise<{ id: string; created: boolean }> {
  if (!isSubmissionId(id)) throw new Error("Invalid submission id");
  if (process.env.DATABASE_URL) {
    try {
      // Drizzle owns JSON serialization on this connection; never mix sql.json() with it.
      const rows = await db().execute<{ created: boolean }>(query`select portfolio.submit_lead(${id}::uuid, ${JSON.stringify(data)}::jsonb) as created`);
      return { id, created: rows[0].created };
    } catch (error) {
      // Drizzle wraps driver errors. Only inspect a stable code, never log query/parameters.
      const cause = (error as Error).cause || error;
      if ((cause as { code?: string; message?: string }).code === "P0001" && (cause as Error).message === "submission_conflict") throw new SubmissionConflict();
      const code = (cause as { code?: unknown }).code;
      console.warn("[storage] Database intake unavailable", typeof code === "string" && /^[A-Z0-9_]{2,30}$/.test(code) ? code : "UNCLASSIFIED");
      throw new Error("Storage unavailable");
    }
  }
  // Preview only. Publish a complete file atomically with a hard link; an exclusive write alone
  // lets a concurrent retry read partially-written JSON. Both paths live on the same filesystem.
  const dir = path.join(localDir(), "leads");
  await mkdir(dir, { recursive: true });
  const target = path.join(dir, `${id}.json`);
  const temporary = path.join(dir, `.${id}-${crypto.randomUUID()}.tmp`);
  await writeFile(temporary, JSON.stringify({ id, createdAt: new Date().toISOString(), data }), { flag: "wx", mode: 0o600 });
  try {
    try { await link(temporary, target); return { id, created: true }; }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      const existing = JSON.parse(await readFile(target, "utf8"));
      if (JSON.stringify(existing.data) !== JSON.stringify(data)) throw new SubmissionConflict();
      return { id, created: false };
    }
  } finally { await unlink(temporary); }
}
export async function store(kind: "events", data: object) {
  if (process.env.DATABASE_URL) { await db().insert(analytics).values({ data }); return; }
  const dir = localDir();
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, `${kind}.jsonl`), JSON.stringify({ id: crypto.randomUUID(), createdAt: new Date().toISOString(), data }) + "\n", { mode: 0o600 });
}
