import { integer, pgTable, serial, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { samplesTable } from "./samples";

export const testResultsTable = pgTable("test_results", {
  id: serial("id").primaryKey(),
  sampleId: integer("sample_id")
    .notNull()
    .references(() => samplesTable.id, { onDelete: "cascade" }),
  testName: text("test_name").notNull(),
  method: text("method"),
  resultValue: text("result_value").notNull(),
  unit: text("unit"),
  specification: text("specification"),
  outcome: text("outcome").notNull(),
});

export const insertTestResultSchema = createInsertSchema(testResultsTable).omit({
  id: true,
});
export type InsertTestResult = z.infer<typeof insertTestResultSchema>;
export type TestResultRecord = typeof testResultsTable.$inferSelect;
