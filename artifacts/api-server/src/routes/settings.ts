import { Router, type IRouter } from "express";
import { db, settingsTable } from "@workspace/db";
import {
  GetSettingsResponse,
  UpdateSettingsBody,
  UpdateSettingsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/settings", async (req, res): Promise<void> => {
  let [settings] = await db.select().from(settingsTable).limit(1);
  if (!settings) {
    // Create default settings
    [settings] = await db.insert(settingsTable).values({
      bank_name: "BCA",
      account_number: "1234567890",
      account_holder: "KAFA Education Center",
      qris_image: null,
      whatsapp_group: null,
      location: "Jl. Pendidikan No. 1, Jakarta",
      email_template: null,
      whatsapp_template: null,
    }).returning();
  }
  res.json(GetSettingsResponse.parse(settings));
});

router.patch("/settings", async (req, res): Promise<void> => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let [settings] = await db.select().from(settingsTable).limit(1);
  if (!settings) {
    [settings] = await db.insert(settingsTable).values(parsed.data).returning();
  } else {
    const { eq } = await import("drizzle-orm");
    [settings] = await db.update(settingsTable).set(parsed.data).where(eq(settingsTable.id, settings.id)).returning();
  }

  res.json(UpdateSettingsResponse.parse(settings));
});

export default router;
