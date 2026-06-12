import { pgTable, serial, integer, text, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { programsTable } from "./programs";
import { batchesTable } from "./batches";

export const registrationsTable = pgTable("registrations", {
  id: serial("id").primaryKey(),
  participant_number: text("participant_number"),
  program_id: integer("program_id").notNull().references(() => programsTable.id),
  batch_id: integer("batch_id").notNull().references(() => batchesTable.id),
  student_name: text("student_name").notNull(),
  gender: text("gender").notNull(),
  birth_place: text("birth_place").notNull(),
  birth_date: date("birth_date").notNull(),
  school: text("school").notNull(),
  grade: text("grade").notNull(),
  hobby: text("hobby"),
  dream: text("dream"),
  father_name: text("father_name").notNull(),
  mother_name: text("mother_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  address: text("address").notNull(),
  payment_proof: text("payment_proof"),
  payment_status: text("payment_status").notNull().default("pending"),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const insertRegistrationSchema = createInsertSchema(registrationsTable).omit({ id: true, created_at: true, participant_number: true });
export type InsertRegistration = z.infer<typeof insertRegistrationSchema>;
export type Registration = typeof registrationsTable.$inferSelect;
