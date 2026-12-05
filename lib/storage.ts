import { appendFile, mkdir, readFile, writeFile, link, unlink } from "node:fs/promises";
import path from "node:path";
import { SQL } from "bun";
import { isSubmissionId, type Lead } from "./intake";

// Bun.SQL (https://bun.sh/docs/runtime/sql): o servidor roda em Bun (Dockerfile: `bun --bun server.js`), então o cliente
// Postgres é o do próprio runtime. As duas consultas e os papéis do banco (db/003 e db/004) não mudaram.
let database: SQL | undefined;
function db() {
  if (!process.env.DATABASE_URL) throw new Error("Storage not configured");
  // Preview must never inherit production database credentials accidentally.
  const url = new URL(process.env.DATABASE_URL);
  if (process.env.LOCAL_PREVIEW === "true" && !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) throw new Error("Preview requires a local database");
  return database ??= new SQL({ url: process.env.DATABASE_URL, max: 3, connectionTimeout: 5 });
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
      // Um objeto vira jsonb (Bun.SQL); passar JSON.stringify gravaria uma string JSON dentro do jsonb.
      const rows = await db()`select portfolio.submit_lead(${id}::uuid, ${data}::jsonb) as created`;
      return { id, created: rows[0].created };
    } catch (error) {
      // Erro do servidor: o SQLSTATE vem em `errno`; `code` é o da Bun (ERR_POSTGRES_*). Nunca logar consulta nem parâmetros.
      const failure = error as { errno?: unknown; code?: unknown; message?: string };
      if (failure.errno === "P0001" && failure.message === "submission_conflict") throw new SubmissionConflict();
      const code = typeof failure.errno === "string" ? failure.errno : failure.code;
      console.warn("[storage] Database intake unavailable", typeof code === "string" && /^[A-Z0-9_]{2,40}$/.test(code) ? code : "UNCLASSIFIED");
      throw new Error("Storage unavailable", { cause: error });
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
  if (process.env.DATABASE_URL) { await db()`insert into portfolio.events (data) values (${data}::jsonb)`; return; }
  const dir = localDir();
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, `${kind}.jsonl`), JSON.stringify({ id: crypto.randomUUID(), createdAt: new Date().toISOString(), data }) + "\n", { mode: 0o600 });
}
