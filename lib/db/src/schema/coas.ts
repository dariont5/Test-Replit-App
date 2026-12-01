import { integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { samplesTable } from "./samples";

export const coasTable = pgTable("coas", {
  id: serial("id").primaryKey(),
  sampleId: integer("sample_id")
    .notNull()
    .references(() => samplesTable.id),
  coaNumber: text("coa_number").notNull().unique(),
  issuedDate: text("issued_date").notNull(),
  approvedBy: text("approved_by"),
  reportNotes: text("report_notes"),
  sampleSnapshot: jsonb("sample_snapshot")
    .$type<Record<string, unknown>>()
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertCoaSchema = createInsertSchema(coasTable).omit({
  id: true,
  createdAt: true,
});
export type InsertCoa = z.infer<typeof insertCoaSchema>;
export type CoaRecord = typeof coasTable.$inferSelect;
