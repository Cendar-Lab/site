import { afterAll, expect, test } from "bun:test";
import postgres from "postgres";
import { parseLead } from "../lib/intake";
import { store, storeLead, SubmissionConflict } from "../lib/storage";

const databaseURL = process.env.CENDAR_TEST_DATABASE_URL;
if (!databaseURL) throw new Error("Set CENDAR_TEST_DATABASE_URL to the isolated database before running test:db");
const url = new URL(databaseURL);
if (url.hostname !== "127.0.0.1" || url.port !== "5468" || url.pathname !== "/cendar_test" || url.username !== "cendar_intake_test") throw new Error("Integration tests require the isolated, limited test role");
process.env.DATABASE_URL = databaseURL;
process.env.LOCAL_PREVIEW = "true";
const limited = postgres(databaseURL, { max: 1 });
url.username = "postgres";
const admin = postgres(url.href, { max: 1 });
afterAll(async () => { await limited.end(); await admin.end(); });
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
  expect(pipeline.every(row => row.activities === 1)).toBe(true);
});
test("intake role cannot list, edit or delete private leads", async () => {
  for (const query of ["select * from portfolio.leads", "update portfolio.leads set data = '{}' where false", "delete from portfolio.leads where false"]) {
    try { await limited.unsafe(query); throw new Error("Unexpected permission"); }
    catch (error) { expect((error as { code?: string }).code).toBe("42501"); }
  }
});
