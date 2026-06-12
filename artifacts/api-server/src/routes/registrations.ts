import { Router, type IRouter } from "express";
import { eq, ilike, or, sql } from "drizzle-orm";
import multer from "multer";
import { createClient } from "@supabase/supabase-js";
import { db, registrationsTable, programsTable, batchesTable, settingsTable } from "@workspace/db";
import {
  ListRegistrationsQueryParams,
  ListRegistrationsResponse,
  CreateRegistrationBody,
  GetRegistrationParams,
  GetRegistrationResponse,
  UploadPaymentProofParams,
  UploadPaymentProofBody,
  UploadPaymentProofResponse,
  ApproveRegistrationParams,
  ApproveRegistrationResponse,
  RejectRegistrationParams,
  RejectRegistrationResponse,
} from "@workspace/api-zod";
import { sendApprovalEmail, sendWhatsApp } from "../lib/notifications";
import { serializeDates } from "../lib/serialize";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const router: IRouter = Router();

async function getRegistrationWithRelations(id: number) {
  const rows = await db
    .select({
      id: registrationsTable.id,
      participant_number: registrationsTable.participant_number,
      program_id: registrationsTable.program_id,
      batch_id: registrationsTable.batch_id,
      student_name: registrationsTable.student_name,
      gender: registrationsTable.gender,
      birth_place: registrationsTable.birth_place,
      birth_date: registrationsTable.birth_date,
      school: registrationsTable.school,
      grade: registrationsTable.grade,
      hobby: registrationsTable.hobby,
      dream: registrationsTable.dream,
      father_name: registrationsTable.father_name,
      mother_name: registrationsTable.mother_name,
      phone: registrationsTable.phone,
      email: registrationsTable.email,
      address: registrationsTable.address,
      payment_proof: registrationsTable.payment_proof,
      payment_status: registrationsTable.payment_status,
      created_at: registrationsTable.created_at,
      program_id2: programsTable.id,
      program_name: programsTable.name,
      program_category: programsTable.category,
      program_description: programsTable.description,
      program_price: programsTable.price,
      program_is_active: programsTable.is_active,
      program_created_at: programsTable.created_at,
      batch_id2: batchesTable.id,
      batch_program_id: batchesTable.program_id,
      batch_name: batchesTable.batch_name,
      batch_start_date: batchesTable.start_date,
      batch_end_date: batchesTable.end_date,
      batch_quota: batchesTable.quota,
      batch_status: batchesTable.status,
      batch_created_at: batchesTable.created_at,
    })
    .from(registrationsTable)
    .leftJoin(programsTable, eq(registrationsTable.program_id, programsTable.id))
    .leftJoin(batchesTable, eq(registrationsTable.batch_id, batchesTable.id))
    .where(eq(registrationsTable.id, id));

  if (!rows.length) return null;
  const r = rows[0];
  return {
    id: r.id,
    participant_number: r.participant_number,
    program_id: r.program_id,
    batch_id: r.batch_id,
    student_name: r.student_name,
    gender: r.gender,
    birth_place: r.birth_place,
    birth_date: r.birth_date,
    school: r.school,
    grade: r.grade,
    hobby: r.hobby,
    dream: r.dream,
    father_name: r.father_name,
    mother_name: r.mother_name,
    phone: r.phone,
    email: r.email,
    address: r.address,
    payment_proof: r.payment_proof,
    payment_status: r.payment_status,
    created_at: r.created_at,
    program: r.program_name ? {
      id: r.program_id2!,
      name: r.program_name,
      category: r.program_category!,
      description: r.program_description!,
      price: Number(r.program_price),
      is_active: r.program_is_active!,
      created_at: r.program_created_at!,
    } : undefined,
    batch: r.batch_name ? {
      id: r.batch_id2!,
      program_id: r.batch_program_id!,
      batch_name: r.batch_name,
      start_date: r.batch_start_date!,
      end_date: r.batch_end_date!,
      quota: r.batch_quota!,
      status: r.batch_status!,
      created_at: r.batch_created_at!,
    } : undefined,
  };
}

router.get("/registrations", async (req, res): Promise<void> => {
  const query = ListRegistrationsQueryParams.safeParse(req.query);

  const rows = await db
    .select({
      id: registrationsTable.id,
      participant_number: registrationsTable.participant_number,
      program_id: registrationsTable.program_id,
      batch_id: registrationsTable.batch_id,
      student_name: registrationsTable.student_name,
      gender: registrationsTable.gender,
      birth_place: registrationsTable.birth_place,
      birth_date: registrationsTable.birth_date,
      school: registrationsTable.school,
      grade: registrationsTable.grade,
      hobby: registrationsTable.hobby,
      dream: registrationsTable.dream,
      father_name: registrationsTable.father_name,
      mother_name: registrationsTable.mother_name,
      phone: registrationsTable.phone,
      email: registrationsTable.email,
      address: registrationsTable.address,
      payment_proof: registrationsTable.payment_proof,
      payment_status: registrationsTable.payment_status,
      created_at: registrationsTable.created_at,
      program_name: programsTable.name,
      program_category: programsTable.category,
      program_description: programsTable.description,
      program_price: programsTable.price,
      program_is_active: programsTable.is_active,
      program_created_at: programsTable.created_at,
      batch_name: batchesTable.batch_name,
      batch_start_date: batchesTable.start_date,
      batch_end_date: batchesTable.end_date,
      batch_quota: batchesTable.quota,
      batch_status: batchesTable.status,
      batch_created_at: batchesTable.created_at,
      batch_program_id: batchesTable.program_id,
    })
    .from(registrationsTable)
    .leftJoin(programsTable, eq(registrationsTable.program_id, programsTable.id))
    .leftJoin(batchesTable, eq(registrationsTable.batch_id, batchesTable.id))
    .orderBy(registrationsTable.created_at);

  let registrations = rows.map((r) => ({
    id: r.id,
    participant_number: r.participant_number,
    program_id: r.program_id,
    batch_id: r.batch_id,
    student_name: r.student_name,
    gender: r.gender,
    birth_place: r.birth_place,
    birth_date: r.birth_date,
    school: r.school,
    grade: r.grade,
    hobby: r.hobby,
    dream: r.dream,
    father_name: r.father_name,
    mother_name: r.mother_name,
    phone: r.phone,
    email: r.email,
    address: r.address,
    payment_proof: r.payment_proof,
    payment_status: r.payment_status,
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
    batch: r.batch_name ? {
      id: r.batch_id,
      program_id: r.batch_program_id!,
      batch_name: r.batch_name,
      start_date: r.batch_start_date!,
      end_date: r.batch_end_date!,
      quota: r.batch_quota!,
      status: r.batch_status!,
      created_at: r.batch_created_at!,
    } : undefined,
  }));

  if (query.success) {
    if (query.data.status) {
      registrations = registrations.filter((r) => r.payment_status === query.data.status);
    }
    if (query.data.program_id) {
      const pid = parseInt(query.data.program_id, 10);
      registrations = registrations.filter((r) => r.program_id === pid);
    }
    if (query.data.search) {
      const s = query.data.search.toLowerCase();
      registrations = registrations.filter((r) =>
        r.student_name.toLowerCase().includes(s) ||
        r.email.toLowerCase().includes(s) ||
        r.phone.includes(s)
      );
    }
  }

  res.json(ListRegistrationsResponse.parse(serializeDates(registrations)));
});

router.post("/registrations", async (req, res): Promise<void> => {
  const parsed = CreateRegistrationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [registration] = await db.insert(registrationsTable).values({
    ...parsed.data,
    payment_status: "pending",
  }).returning();

  const full = await getRegistrationWithRelations(registration.id);
  res.status(201).json(GetRegistrationResponse.parse(serializeDates(full)));
});

router.get("/registrations/:id", async (req, res): Promise<void> => {
  const params = GetRegistrationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const reg = await getRegistrationWithRelations(params.data.id);
  if (!reg) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }

  res.json(GetRegistrationResponse.parse(serializeDates(reg)));
});

router.post("/registrations/:id/payment-proof", async (req, res): Promise<void> => {
  const params = UploadPaymentProofParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UploadPaymentProofBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  await db.update(registrationsTable)
    .set({ payment_proof: parsed.data.payment_proof })
    .where(eq(registrationsTable.id, params.data.id));

  const reg = await getRegistrationWithRelations(params.data.id);
  if (!reg) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }

  res.json(UploadPaymentProofResponse.parse(serializeDates(reg)));
});

// Server-side file upload — uses service role key to bypass RLS
router.post("/registrations/:id/payment-proof/upload", upload.single("file"), async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    res.status(500).json({ error: "Storage not configured" });
    return;
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const ext = req.file.originalname.split(".").pop() ?? "jpg";
  const fileName = `payment-${id}-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("payment-proofs")
    .upload(fileName, req.file.buffer, { contentType: req.file.mimetype, upsert: true });

  if (uploadError) {
    res.status(500).json({ error: uploadError.message });
    return;
  }

  const { data: urlData } = supabase.storage.from("payment-proofs").getPublicUrl(fileName);

  await db.update(registrationsTable)
    .set({ payment_proof: urlData.publicUrl })
    .where(eq(registrationsTable.id, id));

  const reg = await getRegistrationWithRelations(id);
  if (!reg) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }

  res.json(serializeDates(reg));
});

router.post("/registrations/:id/approve", async (req, res): Promise<void> => {
  const params = ApproveRegistrationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  // Generate participant number: KAFA-YYYY-NNNN
  const year = new Date().getFullYear();
  const countResult = await db.select({ count: sql<number>`count(*)::int` })
    .from(registrationsTable)
    .where(eq(registrationsTable.payment_status, "approved"));
  const count = (countResult[0]?.count ?? 0) + 1;
  const participantNumber = `KAFA-${year}-${String(count).padStart(4, "0")}`;

  await db.update(registrationsTable)
    .set({ payment_status: "approved", participant_number: participantNumber })
    .where(eq(registrationsTable.id, params.data.id));

  const reg = await getRegistrationWithRelations(params.data.id);
  if (!reg) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }

  // Get settings for notification templates
  const [settings] = await db.select().from(settingsTable).limit(1);

  // Send notifications (non-blocking)
  const notifParams = {
    studentName: reg.student_name,
    participantNumber,
    programName: reg.program?.name ?? "-",
    batchName: reg.batch?.batch_name ?? "-",
    startDate: reg.batch?.start_date ?? "-",
    location: settings?.location ?? "",
    whatsappGroup: settings?.whatsapp_group ?? "",
  };

  sendApprovalEmail({
    to: reg.email,
    ...notifParams,
    emailTemplate: settings?.email_template,
  }).catch(() => {});

  sendWhatsApp({
    phone: reg.phone,
    ...notifParams,
    whatsappTemplate: settings?.whatsapp_template,
  }).catch(() => {});

  res.json(ApproveRegistrationResponse.parse(serializeDates(reg)));
});

router.post("/registrations/:id/reject", async (req, res): Promise<void> => {
  const params = RejectRegistrationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.update(registrationsTable)
    .set({ payment_status: "rejected" })
    .where(eq(registrationsTable.id, params.data.id));

  const reg = await getRegistrationWithRelations(params.data.id);
  if (!reg) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }

  res.json(RejectRegistrationResponse.parse(serializeDates(reg)));
});

export default router;
