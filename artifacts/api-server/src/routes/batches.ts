import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, batchesTable, programsTable, registrationsTable } from "@workspace/db";
import {
  ListBatchesQueryParams,
  ListBatchesResponse,
  CreateBatchBody,
  UpdateBatchParams,
  UpdateBatchBody,
  UpdateBatchResponse,
  DeleteBatchParams,
} from "@workspace/api-zod";
import { serializeDates } from "../lib/serialize";

const router: IRouter = Router();

router.get("/batches", async (req, res): Promise<void> => {
  const query = ListBatchesQueryParams.safeParse(req.query);

  const rows = await db
    .select({
      id: batchesTable.id,
      program_id: batchesTable.program_id,
      batch_name: batchesTable.batch_name,
      start_date: batchesTable.start_date,
      end_date: batchesTable.end_date,
      quota: batchesTable.quota,
      status: batchesTable.status,
      created_at: batchesTable.created_at,
      program_name: programsTable.name,
      program_category: programsTable.category,
      program_description: programsTable.description,
      program_price: programsTable.price,
      program_is_active: programsTable.is_active,
      program_created_at: programsTable.created_at,
      enrolled: sql<number>`(SELECT COUNT(*) FROM registrations WHERE batch_id = ${batchesTable.id} AND payment_status != 'rejected')::int`,
    })
    .from(batchesTable)
    .leftJoin(programsTable, eq(batchesTable.program_id, programsTable.id))
    .orderBy(batchesTable.created_at);

  let batches = rows.map((r) => ({
    id: r.id,
    program_id: r.program_id,
    batch_name: r.batch_name,
    start_date: r.start_date,
    end_date: r.end_date,
    quota: r.quota,
    enrolled: r.enrolled,
    status: r.status,
    created_at: r.created_at,
    program: r.program_name ? {
      id: r.program_id,
      name: r.program_name,
      category: r.program_category!,
      description: r.program_description!,
      price: Number(r.program_price),
      is_active: r.program_is_active!,
      created_at: r.program_created_at!,
    } : undefined,
  }));

  if (query.success && query.data.program_id) {
    const pid = parseInt(query.data.program_id, 10);
    batches = batches.filter((b) => b.program_id === pid);
  }

  res.json(ListBatchesResponse.parse(serializeDates(batches)));
});

router.post("/batches", async (req, res): Promise<void> => {
  const parsed = CreateBatchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [batch] = await db.insert(batchesTable).values(parsed.data).returning();
  res.status(201).json(serializeDates(batch));
});

router.patch("/batches/:id", async (req, res): Promise<void> => {
  const params = UpdateBatchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateBatchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [batch] = await db.update(batchesTable).set(parsed.data).where(eq(batchesTable.id, params.data.id)).returning();
  if (!batch) {
    res.status(404).json({ error: "Batch not found" });
    return;
  }

  res.json(UpdateBatchResponse.parse(serializeDates(batch)));
});

router.delete("/batches/:id", async (req, res): Promise<void> => {
  const params = DeleteBatchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(batchesTable).where(eq(batchesTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
