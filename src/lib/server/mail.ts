import "server-only";
import nodemailer from "nodemailer";

/**
 * Sends email through Zoho Mail SMTP.
 * Env: SMTP_HOST (smtp.zoho.in), SMTP_PORT (465), SMTP_USER, SMTP_PASS, NOTIFY_EMAIL
 * If SMTP is not configured, emails are logged to the server console instead.
 */
export async function sendMail(opts: { to: string; subject: string; html: string; replyTo?: string }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.info("[mail:not-configured]", opts.subject, "→", opts.to);
    return;
  }
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 465),
    secure: Number(SMTP_PORT || 465) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  await transporter.sendMail({ from: `"${process.env.MAIL_FROM_NAME || "Dincharyaa"}" <${SMTP_USER}>`, ...opts });
}

export const ownerEmail = () => process.env.NOTIFY_EMAIL || process.env.SMTP_USER || "";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function table(rows: Record<string, string | number | undefined>) {
  return `<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${Object.entries(rows)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 14px 6px 0;color:#666">${esc(k)}</td><td style="padding:6px 0"><b>${esc(String(v))}</b></td></tr>`,
    )
    .join("")}</table>`;
}
