import { pgTable, serial, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  bank_name: text("bank_name"),
  account_number: text("account_number"),
  account_holder: text("account_holder"),
  qris_image: text("qris_image"),
  whatsapp_group: text("whatsapp_group"),
  location: text("location"),
  email_template: text("email_template"),
  whatsapp_template: text("whatsapp_template"),
});

export const insertSettingsSchema = createInsertSchema(settingsTable).omit({ id: true });
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settingsTable.$inferSelect;
