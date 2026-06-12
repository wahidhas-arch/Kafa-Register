import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, registrationsTable, programsTable, batchesTable, settingsTable } from "@workspace/db";
import {
  GetDashboardStatsResponse,
  AdminLoginBody,
  AdminLoginResponse,
  GetAdminMeResponse,
} from "@workspace/api-zod";
import { serializeDates } from "../lib/serialize";

const router: IRouter = Router();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@kafa.id";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "kafa2026admin";

router.get("/admin/dashboard", async (req, res): Promise<void> => {
  const [total] = await db.select({ count: sql<number>`count(*)::int` }).from(registrationsTable);
  const [pending] = await db.select({ count: sql<number>`count(*)::int` }).from(registrationsTable).where(eq(registrationsTable.payment_status, "pending"));
  const [approved] = await db.select({ count: sql<number>`count(*)::int` }).from(registrationsTable).where(eq(registrationsTable.payment_status, "approved"));

  // Total revenue from approved registrations
  const revenueRows = await db
    .select({ price: programsTable.price })
    .from(registrationsTable)
    .leftJoin(programsTable, eq(registrationsTable.program_id, programsTable.id))
    .where(eq(registrationsTable.payment_status, "approved"));
  const totalRevenue = revenueRows.reduce((sum, r) => sum + Number(r.price || 0), 0);

  // Recent 5 registrations with program/batch
  const recentRows = await db
    .select({
      id: registrationsTable.id,
      participant_number: registrationsTable.participant_number,
      student_name: registrationsTable.student_name,
      program_id: registrationsTable.program_id,
      batch_id: registrationsTable.batch_id,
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
      program_price: programsTable.price,
      program_description: programsTable.description,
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
    .orderBy(sql`${registrationsTable.created_at} DESC`)
    .limit(5);

  const recent_registrations = recentRows.map((r) => ({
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

  // Registrations by program
  const byProgram = await db
    .select({
      program_name: programsTable.name,
      count: sql<number>`count(${registrationsTable.id})::int`,
    })
    .from(registrationsTable)
    .leftJoin(programsTable, eq(registrationsTable.program_id, programsTable.id))
    .groupBy(programsTable.name);

  const registrations_by_program = byProgram.map((r) => ({
    program_name: r.program_name ?? "Unknown",
    count: r.count,
  }));

  // By status
  const byStatus = await db
    .select({
      status: registrationsTable.payment_status,
      count: sql<number>`count(*)::int`,
    })
    .from(registrationsTable)
    .groupBy(registrationsTable.payment_status);

  const registrations_by_status = byStatus.map((r) => ({
    status: r.status,
    count: r.count,
  }));

  res.json(GetDashboardStatsResponse.parse(serializeDates({
    total_registrations: total.count,
    pending_verification: pending.count,
    verified: approved.count,
    total_revenue: totalRevenue,
    recent_registrations,
    registrations_by_program,
    registrations_by_status,
  })));
});

router.post("/admin/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password } = parsed.data;
  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    res.status(401).json({ success: false, message: "Email atau password salah" });
    return;
  }

  (req.session as Record<string, unknown>).admin = { email, role: "admin" };
  req.session.save((err) => {
    if (err) {
      res.status(500).json({ error: "Session error" });
      return;
    }
    res.json(AdminLoginResponse.parse({ success: true, message: "Login berhasil" }));
  });
});

router.get("/admin/me", async (req, res): Promise<void> => {
  const admin = (req.session as Record<string, unknown>).admin as { email: string; role: string } | undefined;
  if (!admin) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  res.json(GetAdminMeResponse.parse(admin));
});

router.post("/admin/logout", async (req, res): Promise<void> => {
  req.session.destroy(() => {});
  res.json({ success: true });
});

export default router;
