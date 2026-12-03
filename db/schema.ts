import {pgSchema,uuid,timestamp,jsonb} from "drizzle-orm/pg-core";
const portfolio=pgSchema("portfolio");
export const leads=portfolio.table("leads",{id:uuid().primaryKey().defaultRandom(),createdAt:timestamp("created_at",{withTimezone:true}).defaultNow().notNull(),data:jsonb().notNull()});
export const analytics=portfolio.table("events",{id:uuid().primaryKey().defaultRandom(),createdAt:timestamp("created_at",{withTimezone:true}).defaultNow().notNull(),data:jsonb().notNull()});
