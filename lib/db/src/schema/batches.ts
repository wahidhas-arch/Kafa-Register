import { pgTable, serial, integer, text, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { programsTable } from "./programs";

export const batchesTable = pgTable("batches", {
  id: serial("id").primaryKey(),
  program_id: integer("program_id").notNull().references(() => programsTable.id),
  batch_name: text("batch_name").notNull(),
  start_date: date("start_date").notNull(),
  end_date: date("end_date").notNull(),
  quota: integer("quota").notNull(),
  status: text("status").notNull().default("open"),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const insertBatchSchema = createInsertSchema(batchesTable).omit({ id: true, created_at: true });
export type InsertBatch = z.infer<typeof insertBatchSchema>;
export type Batch = typeof batchesTable.$inferSelect;
