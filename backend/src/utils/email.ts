import nodemailer, { Transporter } from "nodemailer";
import {
  welcomeEmailHtml,
  approvalEmailHtml,
  resetPasswordEmailHtml,
  otpEmailHtml,
  offerLetterEmailHtml,
} from "./emailTemplates.js";

let transporter: Transporter | null = null;

/** Lazy-create transporter so env vars are definitely loaded */
const getTransporter = (): Transporter => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

export const isSmtpConfigured = (): boolean =>
  Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

export const sendEmail = async (
  to: string,
  subject: string,
  html: string,
  attachments?: { filename: string; content: Buffer; contentType?: string }[]
): Promise<void> => {
  if (!isSmtpConfigured()) {
    console.warn(`[Email skipped — SMTP not configured] To: ${to} | Subject: ${subject}`);
    console.warn(`  SMTP_USER: ${process.env.SMTP_USER ? "set" : "MISSING"}`);
    console.warn(`  SMTP_PASS: ${process.env.SMTP_PASS ? "set" : "MISSING"}`);
    return;
  }
  try {
    const info = await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || `Codenza <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      attachments: attachments?.map((a) => ({
        filename: a.filename,
        content: a.content,
        contentType: a.contentType || "application/pdf",
      })),
    });
    console.log(`✅ Email sent to ${to} | MessageId: ${info.messageId}`);
  } catch (err) {
    console.error(`❌ Email FAILED to ${to} | Subject: ${subject}`);
    console.error("   Error:", err);
    throw err;
  }
};

export const sendOTPEmail = async (to: string, otp: string): Promise<void> => {
  await sendEmail(to, "Verify your email — Codenza", otpEmailHtml(otp));
};

export const sendWelcomeEmail = async (params: {
  to: string;
  name: string;
  email: string;
  password: string;
  internshipDomain?: string;
}): Promise<void> => {
  await sendEmail(
    params.to,
    "Welcome to Codenza 🚀",
    welcomeEmailHtml({
      name: params.name,
      email: params.email,
      password: params.password,
      internshipDomain: params.internshipDomain,
    })
  );
};

export const sendApprovalEmail = async (params: {
  to: string;
  name: string;
  internshipDomain?: string;
  startDate?: string;
}): Promise<void> => {
  await sendEmail(
    params.to,
    "Your internship has been approved! 🎉 — Codenza",
    approvalEmailHtml({
      name: params.name,
      internshipDomain: params.internshipDomain,
      startDate: params.startDate,
    })
  );
};

export const sendResetPasswordEmail = async (params: {
  to: string;
  name: string;
  resetUrl: string;
}): Promise<void> => {
  await sendEmail(
    params.to,
    "Reset your password — Codenza",
    resetPasswordEmailHtml({ name: params.name, resetUrl: params.resetUrl })
  );
};

export const sendOfferLetterEmail = async (params: {
  to: string;
  name: string;
  domain?: string;
  startDate?: string;
  duration?: string;
}): Promise<void> => {
  const { generateOfferLetterPdf } = await import("./generateOfferLetterPdf.js");

  const startDate = params.startDate || new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const duration = params.duration || "4-8 Weeks";
  const refNumber = `CDZ-${Date.now().toString(36).toUpperCase()}`;

  // Generate PDF
  const pdfBuffer = await generateOfferLetterPdf({
    name: params.name,
    email: params.to,
    domain: params.domain,
    startDate,
    duration,
    refNumber,
  });

  await sendEmail(
    params.to,
    "🎉 Internship Offer Letter — Codenza",
    offerLetterEmailHtml({
      name: params.name,
      domain: params.domain,
      startDate,
      duration,
    }),
    [
      {
        filename: `Codenza_Offer_Letter_${params.name.replace(/\s+/g, "_")}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ]
  );
};

export const sendTaskAssignmentEmail = async (params: {
  to: string;
  studentName: string;
  domain?: string;
  weekNumber: string;
  taskTitle: string;
  taskDescription: string;
  deadline?: string;
  guidelines?: string[];
}): Promise<void> => {
  const { generateTaskPdf } = await import("./generateTaskPdf.js");

  const pdfBuffer = await generateTaskPdf({
    studentName: params.studentName,
    studentEmail: params.to,
    domain: params.domain,
    weekNumber: params.weekNumber,
    taskTitle: params.taskTitle,
    taskDescription: params.taskDescription,
    deadline: params.deadline,
    guidelines: params.guidelines,
  });

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:'Segoe UI',system-ui,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:32px 16px;">
    <tr><td align="center">
      <table width="580" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
        <tr><td style="background:linear-gradient(135deg,#1e40af,#3b82f6);padding:24px 32px;text-align:center;">
          <h1 style="margin:0;color:#fff;font-size:20px;font-weight:800;">CODENZA</h1>
          <p style="margin:4px 0 0;color:rgba(255,255,255,0.8);font-size:11px;">New Task Assigned</p>
        </td></tr>
        <tr><td style="padding:28px 32px;color:#334155;font-size:14px;line-height:1.7;">
          <p>Hi <strong>${params.studentName}</strong>,</p>
          <p>A new task has been assigned to you:</p>

          <table width="100%" style="margin:16px 0;border-collapse:collapse;">
            <tr>
              <td style="padding:10px 14px;background:#f1f5f9;border:1px solid #e2e8f0;font-weight:600;color:#64748b;font-size:11px;width:100px;">WEEK</td>
              <td style="padding:10px 14px;border:1px solid #e2e8f0;font-weight:700;color:#1e293b;">${params.weekNumber}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;background:#f1f5f9;border:1px solid #e2e8f0;font-weight:600;color:#64748b;font-size:11px;">TASK</td>
              <td style="padding:10px 14px;border:1px solid #e2e8f0;font-weight:700;color:#1e293b;">${params.taskTitle}</td>
            </tr>
            ${params.domain ? `<tr>
              <td style="padding:10px 14px;background:#f1f5f9;border:1px solid #e2e8f0;font-weight:600;color:#64748b;font-size:11px;">DOMAIN</td>
              <td style="padding:10px 14px;border:1px solid #e2e8f0;font-weight:700;color:#1e293b;">${params.domain}</td>
            </tr>` : ""}
            ${params.deadline ? `<tr>
              <td style="padding:10px 14px;background:#f1f5f9;border:1px solid #e2e8f0;font-weight:600;color:#64748b;font-size:11px;">DEADLINE</td>
              <td style="padding:10px 14px;border:1px solid #e2e8f0;font-weight:700;color:#dc2626;">${params.deadline}</td>
            </tr>` : ""}
          </table>

          <p style="margin:16px 0 8px;font-weight:700;color:#1e293b;">Description:</p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;font-size:13px;color:#334155;line-height:1.6;">
            ${params.taskDescription.replace(/\n/g, "<br/>")}
          </div>

          <p style="text-align:center;margin:24px 0;">
            <a href="${process.env.CLIENT_URL || "https://plusalphaintern.vercel.app"}/dashboard/assignments" style="display:inline-block;background:linear-gradient(135deg,#1e40af,#3b82f6);color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:14px;">Submit Task →</a>
          </p>

          <p style="color:#64748b;font-size:12px;">📎 Task details PDF is attached to this email for your reference.</p>
        </td></tr>
        <tr><td style="padding:16px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;">
          <p style="margin:0;color:#94a3b8;font-size:11px;">© ${new Date().getFullYear()} Codenza | All the best!</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  await sendEmail(
    params.to,
    `📋 New Task: ${params.taskTitle} (${params.weekNumber}) — Codenza`,
    html,
    [
      {
        filename: `Codenza_Task_${params.weekNumber.replace(/\s+/g, "_")}_${params.studentName.replace(/\s+/g, "_")}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ]
  );
};
