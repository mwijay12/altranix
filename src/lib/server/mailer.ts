import nodemailer from "nodemailer";
import { projectReceivedEmail } from "@/lib/email/project-received";

export type ProjectBriefInput = {
  name: string;
  phone: string;
  email: string;
  company?: string;
  projectType: string;
  budget: string;
  timeline: string;
  notes?: string;
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;
  const user = process.env.SMTP_USER?.trim() || "";
  const pass = process.env.SMTP_PASS?.trim() || "";
  const from = process.env.SMTP_FROM?.trim() || (user ? `"Altraware Technology" <${user}>` : "");
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || user;
  return { host, port, secure, user, pass, from, adminEmail };
}

export function isSmtpConfigured(): boolean {
  const cfg = getSmtpConfig();
  return Boolean(cfg.host && cfg.user && cfg.pass);
}

function createTransporter() {
  const cfg = getSmtpConfig();
  if (!cfg.user || !cfg.pass) {
    throw new Error("SMTP_USER and SMTP_PASS are required.");
  }
  return {
    cfg,
    transporter: nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: { user: cfg.user, pass: cfg.pass },
    }),
  };
}

export async function verifySmtpConnection(): Promise<{ ok: boolean; host: string; user: string; message: string }> {
  const cfg = getSmtpConfig();
  try {
    const { transporter } = createTransporter();
    await transporter.verify();
    return { ok: true, host: cfg.host, user: cfg.user, message: "SMTP ready" };
  } catch (err) {
    return {
      ok: false,
      host: cfg.host,
      user: cfg.user,
      message: err instanceof Error ? err.message : "SMTP verification failed",
    };
  }
}

export async function sendProjectBriefEmails(brief: ProjectBriefInput): Promise<{ clientSent: boolean; adminSent: boolean; errors: string[] }> {
  const { cfg, transporter } = createTransporter();
  const errors: string[] = [];
  let clientSent = false;
  let adminSent = false;

  const clientMail = projectReceivedEmail(brief.name, { preview: false });
  try {
    await transporter.sendMail({
      from: cfg.from,
      to: brief.email,
      replyTo: cfg.adminEmail,
      subject: clientMail.subject,
      text: clientMail.text,
      html: clientMail.html,
    });
    clientSent = true;
  } catch (err) {
    errors.push(`Client email failed: ${err instanceof Error ? err.message : "unknown error"}`);
  }

  if (cfg.adminEmail) {
    const safeNotes = brief.notes?.trim() ? escapeHtml(brief.notes.trim()) : "None";
    try {
      await transporter.sendMail({
        from: cfg.from,
        to: cfg.adminEmail,
        replyTo: brief.email,
        subject: `New Project Brief: ${brief.name} (${brief.projectType})`,
        text: [
          `New Project Brief received via Altraware website`,
          `Name: ${brief.name}`,
          `Organization: ${brief.company || "—"}`,
          `Phone: ${brief.phone}`,
          `Email: ${brief.email}`,
          `Project Type: ${brief.projectType}`,
          `Budget: ${brief.budget}`,
          `Timeline: ${brief.timeline}`,
          `Notes: ${brief.notes || "None"}`,
        ].join("\n"),
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f8f6f2;border-radius:12px">
          <h2 style="margin:0 0 12px;color:#141719">New Project Brief · Altraware</h2>
          <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden">
            <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;font-weight:bold">Name</td><td style="padding:10px 14px;border-bottom:1px solid #eee">${escapeHtml(brief.name)}</td></tr>
            <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;font-weight:bold">Organization</td><td style="padding:10px 14px;border-bottom:1px solid #eee">${escapeHtml(brief.company || "—")}</td></tr>
            <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;font-weight:bold">Phone</td><td style="padding:10px 14px;border-bottom:1px solid #eee">${escapeHtml(brief.phone)}</td></tr>
            <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;font-weight:bold">Email</td><td style="padding:10px 14px;border-bottom:1px solid #eee">${escapeHtml(brief.email)}</td></tr>
            <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;font-weight:bold">Project Type</td><td style="padding:10px 14px;border-bottom:1px solid #eee">${escapeHtml(brief.projectType)}</td></tr>
            <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;font-weight:bold">Budget</td><td style="padding:10px 14px;border-bottom:1px solid #eee">${escapeHtml(brief.budget)}</td></tr>
            <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;font-weight:bold">Timeline</td><td style="padding:10px 14px;border-bottom:1px solid #eee">${escapeHtml(brief.timeline)}</td></tr>
            <tr><td style="padding:10px 14px;font-weight:bold;vertical-align:top">Notes</td><td style="padding:10px 14px;white-space:pre-wrap">${safeNotes}</td></tr>
          </table>
        </div>`,
      });
      adminSent = true;
    } catch (err) {
      errors.push(`Admin email failed: ${err instanceof Error ? err.message : "unknown error"}`);
    }
  }

  return { clientSent, adminSent, errors };
}

export async function sendAdminTestEmail(recipient?: string): Promise<{ ok: boolean; to: string; messageId?: string; error?: string }> {
  const { cfg, transporter } = createTransporter();
  const to = recipient?.trim() || cfg.adminEmail || cfg.user;
  try {
    const info = await transporter.sendMail({
      from: cfg.from,
      to,
      subject: "Altraware Admin · Nodemailer SMTP Test",
      text: `SMTP test succeeded at ${new Date().toISOString()} from ${cfg.host}:${cfg.port}.`,
      html: `<p><strong>SMTP test succeeded.</strong></p><p>Host: ${escapeHtml(cfg.host)}:${cfg.port}<br/>Time: ${new Date().toISOString()}</p>`,
    });
    return { ok: true, to, messageId: info.messageId };
  } catch (err) {
    return { ok: false, to, error: err instanceof Error ? err.message : "Test email failed" };
  }
}
