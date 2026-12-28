import { afterAll, beforeAll, expect, test } from "bun:test";
import { SQL } from "bun";
import { parseLead } from "../lib/intake";
import { store, storeLead, SubmissionConflict } from "../lib/storage";
import { siteUrl } from "../lib/profile";
import { POST as postContact } from "../app/api/contact/route";
import { POST as postEvent } from "../app/api/events/route";

const databaseURL = process.env.CENDAR_TEST_DATABASE_URL;
if (!databaseURL) throw new Error("Set CENDAR_TEST_DATABASE_URL to the isolated database before running test:db");
const url = new URL(databaseURL);
const isolated = url.host === "127.0.0.1:5468" || (process.env.CI && url.host === "postgres:5432");
if (!isolated || url.pathname !== "/cendar_test" || url.username !== "cendar_intake_test") throw new Error("Integration tests require the isolated, limited test role");
process.env.DATABASE_URL = databaseURL;
if (url.hostname === "127.0.0.1") process.env.LOCAL_PREVIEW = "true"; // the app itself then refuses a remote database
const limited = new SQL({ url: databaseURL, max: 1 });
url.username = "postgres";
const admin = new SQL({ url: url.href, max: 1 });
// An empty database gets the migrations and a role with the same grants as production: insert events, call submit_lead.
beforeAll(async () => {
  const [{ ready }] = await admin`select to_regclass('portfolio.leads') is not null as ready`;
  if (ready) return;
  for (const name of ["001-portfolio", "002-idempotent-intake", "003-crm"]) await admin.file(`db/${name}.sql`);
  await admin.unsafe(`CREATE ROLE cendar_intake_test LOGIN PASSWORD '${url.password}';
    GRANT USAGE ON SCHEMA portfolio TO cendar_intake_test;
    GRANT EXECUTE ON FUNCTION portfolio.submit_lead(uuid,jsonb) TO cendar_intake_test;
    GRANT INSERT ON portfolio.events TO cendar_intake_test;`);
});
afterAll(async () => { await limited.close(); await admin.close(); });
const lead = parseLead({ name: "Synthetic integration", email: "integration@example.com", company: "Example Services", message: "A synthetic project for database integration tests.", companyWebsite: "example.com", tools: "A CRM", timeline: "Not decided", budgetRange: "over-10000", consent: true });

test("real PostgreSQL handles concurrent retries with the insert-only runtime role", async () => {
  // Regression: an analytics insert previously changed postgres.js JSON serializers and broke contact.
  await store("events", { event: "page_view", source: "direct" });
  const id = crypto.randomUUID();
  const receipts = await Promise.all(Array.from({ length: 8 }, () => storeLead(id, lead)));
  expect(receipts.filter(r => r.created)).toHaveLength(1);
  expect(receipts.every(r => r.id === id)).toBe(true);
  const rows = await admin`select data from portfolio.leads where id = ${id}::uuid`;
  expect(rows).toHaveLength(1);
  expect(rows[0].data).toMatchObject(lead);
  expect(rows[0].data.receivedAt).toBeString();
  await expect(storeLead(id, { ...lead, message: "Different details using the same reference." })).rejects.toBeInstanceOf(SubmissionConflict);
  const secondId = crypto.randomUUID();
  expect((await storeLead(secondId, lead)).created).toBe(true);
  const pipeline = await admin`select o.lead_id,o.contact_id,(select count(*)::int from portfolio.activities a where a.opportunity_id=o.id) as activities
    from portfolio.opportunities o where o.lead_id in (${id}::uuid,${secondId}::uuid)`;
  expect(pipeline).toHaveLength(2);
  expect(pipeline[0].contact_id).toBe(pipeline[1].contact_id);
  expect(pipeline.every((row: { activities: number }) => row.activities === 1)).toBe(true);
});
test("intake role cannot list, edit or delete private leads", async () => {
  for (const query of ["select * from portfolio.leads", "update portfolio.leads set data = '{}' where false", "delete from portfolio.leads where false"]) {
    try { await limited.unsafe(query); throw new Error("Unexpected permission"); }
    catch (error) { expect((error as { errno?: string }).errno).toBe("42501"); }
  }
});

// As duas rotas contra o Postgres de verdade, com o papel limitado (só INSERT em events e EXECUTE em submit_lead).
const origin = new URL(siteUrl).origin;
const post = (handler: typeof postContact, route: string, body: unknown) => handler(new Request(`${origin}/api/${route}`, {
  method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify(body),
}));
test("contact route stores in Postgres, answers a retry with 200 and a changed body with 409", async () => {
  const id = crypto.randomUUID();
  const body = { submissionId: id, name: "Route Integration", email: "route-integration@example.com", company: "Example Services", message: "A synthetic project sent through the route.", consent: true };
  const created = await post(postContact, "contact", body);
  expect(created.status).toBe(201);
  expect(await created.json()).toEqual({ ok: true, status: "received", receiptId: id });
  expect((await post(postContact, "contact", body)).status).toBe(200);
  expect((await post(postContact, "contact", { ...body, message: "A different project using the same reference." })).status).toBe(409);
  expect((await post(postContact, "contact", { ...body, submissionId: crypto.randomUUID(), name: "" })).status).toBe(400);
  const rows = await admin`select data from portfolio.leads where id = ${id}::uuid`;
  expect(rows).toHaveLength(1);
  expect(rows[0].data).toMatchObject({ name: "Route Integration", email: "route-integration@example.com", consent: true });
});
test("events route stores a sanitized event in Postgres", async () => {
  const before = await admin`select count(*)::int as n from portfolio.events`;
  expect((await post(postEvent, "events", { event: "page_view", project: "atlas", source: "linkedin", consent: true })).status).toBe(204);
  expect((await post(postEvent, "events", { event: "page_view" })).status).toBe(400);
  const after = await admin`select count(*)::int as n from portfolio.events`;
  expect(after[0].n - before[0].n).toBe(1);
  const last = await admin`select data from portfolio.events order by created_at desc limit 1`;
  expect(last[0].data).toEqual({ event: "page_view", source: "linkedin", project: "atlas" });
});
