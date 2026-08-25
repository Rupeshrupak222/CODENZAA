import { FRONTEND_URL } from "../config/runtime.js";

const brandColor = "#6366f1";
const clientUrl = FRONTEND_URL;
const supportEmail = process.env.SUPPORT_EMAIL || "rupeshrupak609@gmail.com";

const baseLayout = (content: string) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#0f0f14;font-family:'Segoe UI',system-ui,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#0f0f14 0%,#1a1a2e 100%);padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:rgba(255,255,255,0.03);border:1px solid rgba(99,102,241,0.3);border-radius:16px;overflow:hidden;backdrop-filter:blur(10px);">
        <tr><td style="background:linear-gradient(135deg,${brandColor},#a855f7);padding:28px 32px;text-align:center;">
          <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">Codenza</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:13px;">AI • Software • Solutions</p>
        </td></tr>
        <tr><td style="padding:32px;color:#e4e4e7;font-size:15px;line-height:1.6;">
          ${content}
        </td></tr>
        <tr><td style="padding:20px 32px;border-top:1px solid rgba(255,255,255,0.08);text-align:center;">
          <p style="margin:0;color:#71717a;font-size:12px;">© ${new Date().getFullYear()} Codenza · <a href="mailto:${supportEmail}" style="color:${brandColor};">${supportEmail}</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

export const welcomeEmailHtml = (params: {
  name: string;
  email: string;
  password: string;
  internshipDomain?: string;
}) =>
  baseLayout(`
    <h2 style="color:#fff;margin:0 0 16px;">Welcome aboard, ${params.name}! 🚀</h2>
    <p>Your account on <strong style="color:${brandColor};">Codenza</strong> is ready. Here are your login details — keep this email safe.</p>
    <table width="100%" style="margin:20px 0;background:rgba(99,102,241,0.12);border-radius:12px;border:1px solid rgba(99,102,241,0.25);">
      <tr><td style="padding:16px 20px;">
        <p style="margin:0 0 8px;color:#a1a1aa;font-size:12px;text-transform:uppercase;">Login Email</p>
        <p style="margin:0 0 16px;color:#fff;font-weight:600;">${params.email}</p>
        <p style="margin:0 0 8px;color:#a1a1aa;font-size:12px;text-transform:uppercase;">Password</p>
        <p style="margin:0 0 16px;color:#fff;font-weight:600;font-family:monospace;">${params.password}</p>
        ${params.internshipDomain ? `<p style="margin:0 0 8px;color:#a1a1aa;font-size:12px;text-transform:uppercase;">Internship Domain</p><p style="margin:0;color:#fff;font-weight:600;">${params.internshipDomain}</p>` : ""}
      </td></tr>
    </table>
    <p style="text-align:center;margin:28px 0;">
      <a href="${clientUrl}/dashboard" style="display:inline-block;background:linear-gradient(135deg,${brandColor},#a855f7);color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:600;">Go to Dashboard →</a>
    </p>
    <p style="color:#a1a1aa;font-size:13px;">Need help? Reply to this email or contact ${supportEmail}</p>
  `);

export const approvalEmailHtml = (params: {
  name: string;
  internshipDomain?: string;
  startDate?: string;
}) =>
  baseLayout(`
    <h2 style="color:#fff;margin:0 0 16px;">Congratulations, ${params.name}! 🎉</h2>
    <p>Your internship application has been <strong style="color:#22c55e;">approved</strong> by our team.</p>
    <table width="100%" style="margin:20px 0;background:rgba(34,197,94,0.1);border-radius:12px;border:1px solid rgba(34,197,94,0.3);">
      <tr><td style="padding:16px 20px;">
        ${params.internshipDomain ? `<p style="margin:0 0 12px;"><span style="color:#a1a1aa;">Program:</span> <strong style="color:#fff;">${params.internshipDomain}</strong></p>` : ""}
        ${params.startDate ? `<p style="margin:0 0 12px;"><span style="color:#a1a1aa;">Start date:</span> <strong style="color:#fff;">${params.startDate}</strong></p>` : ""}
        <p style="margin:0;color:#86efac;">✓ Certificate eligible upon successful completion</p>
      </td></tr>
    </table>
    <p>Log in to access tasks, track progress, earn XP, and unlock your certificate.</p>
    <p style="text-align:center;margin:28px 0;">
      <a href="${clientUrl}/dashboard" style="display:inline-block;background:linear-gradient(135deg,${brandColor},#a855f7);color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:600;">Open Dashboard →</a>
    </p>
  `);

export const resetPasswordEmailHtml = (params: { name: string; resetUrl: string }) =>
  baseLayout(`
    <h2 style="color:#fff;margin:0 0 16px;">Reset your password</h2>
    <p>Hi ${params.name}, we received a request to reset your password. Click the button below — this link expires in 1 hour.</p>
    <p style="text-align:center;margin:28px 0;">
      <a href="${params.resetUrl}" style="display:inline-block;background:linear-gradient(135deg,${brandColor},#a855f7);color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:600;">Reset Password</a>
    </p>
    <p style="color:#a1a1aa;font-size:13px;">If you didn't request this, ignore this email. Your password won't change.</p>
    <p style="color:#71717a;font-size:11px;word-break:break-all;">${params.resetUrl}</p>
  `);

export const otpEmailHtml = (otp: string) =>
  baseLayout(`
    <h2 style="color:#fff;margin:0 0 16px;">Verify your email</h2>
    <p>Your verification code is:</p>
    <p style="font-size:36px;font-weight:700;letter-spacing:10px;color:#fff;text-align:center;margin:24px 0;">${otp}</p>
    <p style="color:#a1a1aa;font-size:13px;text-align:center;">Expires in 10 minutes</p>
  `);

export const offerLetterEmailHtml = (params: {
  name: string;
  domain?: string;
  startDate: string;
  duration: string;
}) => {
  const domainTitle = params.domain || "Software Development";
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:'Segoe UI',system-ui,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,0.06);">

        <!-- Header -->
        <tr><td style="background:#1a237e;padding:28px 32px;text-align:center;">
          <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:800;letter-spacing:0.5px;">CODENZA</h1>
          <p style="margin:6px 0 0;color:rgba(255,255,255,0.7);font-size:11px;letter-spacing:1.5px;">IT SOLUTIONS & TRAINING COMPANY</p>
        </td></tr>

        <!-- Accent bar -->
        <tr><td style="background:linear-gradient(90deg,#4fc3f7,#1a237e);height:4px;"></td></tr>

        <!-- Body -->
        <tr><td style="padding:32px 36px;color:#333333;font-size:14px;line-height:1.7;">

          <h2 style="color:#1a237e;font-size:18px;margin:0 0 6px;text-align:center;font-weight:800;">INTERNSHIP OFFER LETTER</h2>
          <p style="text-align:center;color:#888;font-size:12px;margin:0 0 24px;">Congratulations! Internship Opportunity at Codenza</p>

          <p style="margin:0 0 20px;color:#555;">Date: <strong style="color:#111;">${params.startDate}</strong></p>

          <p style="margin:0 0 14px;">Dear <strong style="color:#1a237e;">${params.name}</strong>,</p>

          <p style="margin:0 0 12px;color:#333;">
            <strong>Congratulations!</strong>
          </p>

          <p style="margin:0 0 16px;color:#333;">
            We are pleased to offer you the position of <strong>${domainTitle} Intern</strong> at <strong style="color:#1a237e;">Codenza IT Solutions & Training Company</strong>. Your selection is based on your qualifications, technical skills, learning attitude, and successful completion of our screening process.
          </p>

          <p style="margin:0 0 16px;color:#333;">
            At Codenza, we are committed to helping students and fresh graduates gain practical industry exposure through hands-on projects, mentorship, and professional training programs. We believe this internship will provide you with valuable experience to enhance your technical and professional skills.
          </p>

          <!-- Internship Details Table -->
          <p style="margin:20px 0 10px;font-weight:700;color:#1a237e;font-size:15px;">Internship Details</p>
          <table width="100%" style="margin:0 0 20px;border-collapse:collapse;font-size:13px;">
            <tr>
              <td style="padding:10px 14px;background:#f5f7fa;border:1px solid #e0e5ec;font-weight:700;color:#555;width:140px;">Designation</td>
              <td style="padding:10px 14px;border:1px solid #e0e5ec;color:#111;font-weight:600;">${domainTitle} Intern</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;background:#f5f7fa;border:1px solid #e0e5ec;font-weight:700;color:#555;">Department</td>
              <td style="padding:10px 14px;border:1px solid #e0e5ec;color:#111;font-weight:600;">${params.domain || "Technology"}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;background:#f5f7fa;border:1px solid #e0e5ec;font-weight:700;color:#555;">Joining Date</td>
              <td style="padding:10px 14px;border:1px solid #e0e5ec;color:#111;font-weight:600;">${params.startDate}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;background:#f5f7fa;border:1px solid #e0e5ec;font-weight:700;color:#555;">Duration</td>
              <td style="padding:10px 14px;border:1px solid #e0e5ec;color:#111;font-weight:600;">${params.duration}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;background:#f5f7fa;border:1px solid #e0e5ec;font-weight:700;color:#555;">Work Mode</td>
              <td style="padding:10px 14px;border:1px solid #e0e5ec;color:#111;font-weight:600;">Remote (Work From Home)</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;background:#f5f7fa;border:1px solid #e0e5ec;font-weight:700;color:#555;">Registration Fee</td>
              <td style="padding:10px 14px;border:1px solid #e0e5ec;color:#059669;font-weight:700;">FREE</td>
            </tr>
          </table>

          <!-- Roles & Responsibilities -->
          <p style="margin:20px 0 10px;font-weight:700;color:#1a237e;font-size:15px;">Your Role & Responsibilities</p>
          <p style="margin:0 0 8px;color:#333;font-size:13px;">As an Intern, you will:</p>
          <ul style="color:#333;padding-left:18px;margin:6px 0 16px;font-size:13px;line-height:2;">
            <li>Work on real-time industry projects and assignments.</li>
            <li>Learn and apply modern technologies and tools.</li>
            <li>Complete tasks and project milestones within deadlines.</li>
            <li>Participate in training sessions, workshops, and team discussions.</li>
            <li>Follow professional ethics, company policies, and best practices.</li>
            <li>Collaborate with mentors and team members to achieve project goals.</li>
            <li>Opportunity for Future Collaboration Based on Performance.</li>
          </ul>

          <!-- Why Codenza -->
          <p style="margin:20px 0 10px;font-weight:700;color:#1a237e;font-size:15px;">Why Choose Codenza?</p>
          <p style="margin:0 0 16px;color:#333;font-size:13px;line-height:1.7;">
            Codenza IT Solutions & Training Company focuses on providing industry-relevant training and practical experience that helps students become job-ready professionals. Our programs are designed to strengthen technical knowledge, improve problem-solving abilities, and prepare candidates for future career opportunities in the IT industry.
          </p>

          <p style="margin:0 0 16px;color:#333;font-size:13px;line-height:1.7;">
            We are excited to welcome you to the Codenza family and look forward to supporting your learning and professional growth.
          </p>

          <!-- Confirmation note -->
          <p style="margin:16px 0;color:#333;font-size:13px;background:#f0f7ff;padding:14px;border-radius:8px;border:1px solid #bfdbfe;">
            Please confirm your acceptance by logging into your dashboard. Your official Offer Letter PDF is attached to this email.
          </p>

          <p style="margin:0 0 4px;color:#333;font-size:13px;">We wish you a productive and successful internship journey with Codenza.</p>

          <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />

          <p style="margin:0;color:#333;font-size:13px;">Best Regards,</p>
          <p style="margin:4px 0 0;color:#1a237e;font-weight:700;font-size:13px;">HR Department</p>
          <p style="margin:2px 0 0;color:#555;font-size:12px;">Codenza IT Solutions & Training Company</p>
          <p style="margin:8px 0 0;color:#1a237e;font-style:italic;font-size:11px;">"Empowering Students Through Skills, Innovation & Industry Experience."</p>

        </td></tr>

        <!-- Footer -->
        <tr><td style="padding:16px 32px;background:#f5f7fa;border-top:1px solid #e5e7eb;text-align:center;">
          <p style="margin:0;color:#999;font-size:10px;">© ${new Date().getFullYear()} Codenza IT Solutions & Training | MSME Registered | Jaipur, Rajasthan, India</p>
          <p style="margin:3px 0 0;color:#999;font-size:10px;">This is an official communication. Please do not share.</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
};

