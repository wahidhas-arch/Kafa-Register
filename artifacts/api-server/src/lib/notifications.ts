import { Resend } from "resend";
import { logger } from "./logger";

const resend = new Resend(process.env.RESEND_API_KEY);
const FONNTE_API_KEY = process.env.FONNTE_API_KEY;

export async function sendApprovalEmail(params: {
  to: string;
  studentName: string;
  participantNumber: string;
  programName: string;
  batchName: string;
  startDate: string;
  location: string;
  whatsappGroup: string;
  emailTemplate?: string | null;
}): Promise<void> {
  const defaultTemplate = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #1e3a5f; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
    <h1 style="color: #f5c518; margin: 0;">KAFA Education Center</h1>
  </div>
  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #eee;">
    <h2 style="color: #1e3a5f;">Selamat! Pembayaran Anda Telah Diverifikasi</h2>
    <p>Yth. Orang Tua / Wali dari <strong>{{student_name}}</strong>,</p>
    <p>Kami dengan senang hati menginformasikan bahwa pembayaran pendaftaran Anda telah berhasil diverifikasi.</p>
    <div style="background: white; border: 1px solid #ddd; border-radius: 8px; padding: 20px; margin: 20px 0;">
      <h3 style="color: #1e3a5f; margin-top: 0;">Detail Pendaftaran</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr><td style="padding: 8px 0; color: #666;">Nomor Peserta</td><td style="padding: 8px 0; font-weight: bold; color: #f5c518;">{{participant_number}}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Nama Peserta</td><td style="padding: 8px 0;">{{student_name}}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Program</td><td style="padding: 8px 0;">{{program_name}}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Jadwal</td><td style="padding: 8px 0;">{{batch_name}}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Tanggal Mulai</td><td style="padding: 8px 0;">{{start_date}}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Lokasi</td><td style="padding: 8px 0;">{{location}}</td></tr>
      </table>
    </div>
    <p>Silakan bergabung dengan grup WhatsApp kelas Anda: <a href="{{whatsapp_group}}" style="color: #1e3a5f;">{{whatsapp_group}}</a></p>
    <p>Jika ada pertanyaan, silakan hubungi kami melalui WhatsApp.</p>
    <p style="margin-top: 30px;">Salam hangat,<br><strong>Tim KAFA Education Center</strong></p>
  </div>
</body>
</html>
  `;

  const template = params.emailTemplate || defaultTemplate;
  const html = template
    .replace(/{{student_name}}/g, params.studentName)
    .replace(/{{participant_number}}/g, params.participantNumber)
    .replace(/{{program_name}}/g, params.programName)
    .replace(/{{batch_name}}/g, params.batchName)
    .replace(/{{start_date}}/g, params.startDate)
    .replace(/{{location}}/g, params.location || "Belum ditentukan")
    .replace(/{{whatsapp_group}}/g, params.whatsappGroup || "-");

  try {
    await resend.emails.send({
      from: "KAFA Registration <noreply@resend.dev>",
      to: params.to,
      subject: `Pendaftaran Disetujui - ${params.studentName} - ${params.programName}`,
      html,
    });
    logger.info({ to: params.to }, "Approval email sent");
  } catch (err) {
    logger.error({ err }, "Failed to send approval email");
  }
}

export async function sendWhatsApp(params: {
  phone: string;
  studentName: string;
  participantNumber: string;
  programName: string;
  batchName: string;
  startDate: string;
  location: string;
  whatsappGroup: string;
  whatsappTemplate?: string | null;
}): Promise<void> {
  if (!FONNTE_API_KEY) {
    logger.warn("FONNTE_API_KEY not set, skipping WhatsApp notification");
    return;
  }

  const defaultTemplate = `Assalamu'alaikum,

Selamat! Pembayaran pendaftaran *{{student_name}}* telah diverifikasi.

*Detail Pendaftaran:*
📋 Nomor Peserta: *{{participant_number}}*
👤 Nama: {{student_name}}
📚 Program: {{program_name}}
📅 Jadwal: {{batch_name}}
🗓️ Mulai: {{start_date}}
📍 Lokasi: {{location}}

Silakan bergabung dengan grup WhatsApp kelas:
{{whatsapp_group}}

Terima kasih telah mempercayakan pendidikan putra/putri Anda kepada KAFA! 🎓`;

  const template = params.whatsappTemplate || defaultTemplate;
  const message = template
    .replace(/{{student_name}}/g, params.studentName)
    .replace(/{{participant_number}}/g, params.participantNumber)
    .replace(/{{program_name}}/g, params.programName)
    .replace(/{{batch_name}}/g, params.batchName)
    .replace(/{{start_date}}/g, params.startDate)
    .replace(/{{location}}/g, params.location || "Belum ditentukan")
    .replace(/{{whatsapp_group}}/g, params.whatsappGroup || "-");

  // Clean phone number (remove leading 0 or +62, ensure 62 prefix)
  let phone = params.phone.replace(/\D/g, "");
  if (phone.startsWith("0")) {
    phone = "62" + phone.slice(1);
  } else if (!phone.startsWith("62")) {
    phone = "62" + phone;
  }

  try {
    const response = await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: {
        Authorization: FONNTE_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        target: phone,
        message,
      }),
    });
    const data = await response.json();
    logger.info({ phone, data }, "WhatsApp notification sent");
  } catch (err) {
    logger.error({ err }, "Failed to send WhatsApp notification");
  }
}
