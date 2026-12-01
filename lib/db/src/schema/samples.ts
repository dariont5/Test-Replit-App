import { jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const samplesTable = pgTable("samples", {
  id: serial("id").primaryKey(),
  productName: text("product_name").notNull(),
  sampleType: text("sample_type").notNull(),
  lotNumber: text("lot_number"),
  customer: text("customer"),
  receivedDate: text("received_date").notNull(),
  testDate: text("test_date"),
  status: text("status").notNull().default("received"),
  notes: text("notes"),
  attributes: jsonb("attributes")
    .$type<Record<string, unknown>>()
    .notNull()
    .default({}),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertSampleSchema = createInsertSchema(samplesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSample = z.infer<typeof insertSampleSchema>;
export type SampleRecord = typeof samplesTable.$inferSelect;
