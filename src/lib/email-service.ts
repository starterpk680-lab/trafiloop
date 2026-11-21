import nodemailer, { type Transporter } from 'nodemailer';

const SMTP_HOST = process.env.SMTP_HOST || 'smtp.hostinger.com';
const SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
const SMTP_USER = process.env.SMTP_USER || 'no-reply@trafiloop.org';
const SMTP_PASS = process.env.SMTP_PASSWORD || process.env.SMTP_PASS || '';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://trafiloop.org';

// Lazy-loaded transporter instance
let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!SMTP_PASS) {
    console.warn('[EMAIL] SMTP_PASSWORD is not set. Emails will be logged to console in mock mode.');
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      name: 'trafiloop.org', // Sets canonical EHLO/HELO hostname to eliminate HELO_LOCALHOST spam penalty
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465, // true for 465, false for 587
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }
  return transporter;
}

export interface SendVerificationOptions {
  to: string;
  username: string;
  code: string;
  token: string;
}

export async function sendVerificationEmail({ to, username, code, token }: SendVerificationOptions): Promise<{
  success: boolean;
  messageId?: string;
  mocked?: boolean;
  error?: string;
}> {
  const verifyUrl = `${SITE_URL}/verify-email?token=${encodeURIComponent(token)}&email=${encodeURIComponent(to)}`;
  const transport = getTransporter();

  // If no SMTP credentials provided, log the verification link & code
  if (!transport) {
    console.log('\n============================================================');
    console.log('📧 [MOCK EMAIL DISPATCH] To:', to);
    console.log('👤 Username:', username);
    console.log('🔢 6-Digit Code:', code);
    console.log('🔗 1-Click Link:', verifyUrl);
    console.log('============================================================\n');
    return { success: true, mocked: true };
  }

  // Deliverability-optimized HTML Template (Table-based, CAN-SPAM / GDPR compliant)
  const htmlContent = `
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>TrafiLoop Verification Code</title>
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
    body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f6f9; color: #1e293b; }
    @media (prefers-color-scheme: dark) {
      body { background-color: #0b0f19 !important; color: #f1f5f9 !important; }
      .email-card { background-color: #111827 !important; border-color: #1f2937 !important; }
      .code-display { background-color: #030712 !important; border-color: #374151 !important; }
      .code-digits { color: #38bdf8 !important; }
      .text-muted { color: #94a3b8 !important; }
      .link-box { background-color: #030712 !important; border-color: #1f2937 !important; }
      .footer-text { color: #64748b !important; border-color: #1f2937 !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f6f9;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed;">
    <tr>
      <td align="center" style="padding: 30px 15px 40px 15px;">
        <!-- Container -->
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px;" class="email-card" style="background-color: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06);">
          <!-- Header Banner -->
          <tr>
            <td align="center" style="background: linear-gradient(135deg, #4338ca 0%, #6366f1 100%); padding: 32px 24px;">
              <h1 style="margin: 0; font-size: 26px; font-weight: 900; letter-spacing: -0.5px; color: #ffffff;">TrafiLoop<span style="color: #a5b4fc;">.org</span></h1>
              <div style="display: inline-block; background-color: rgba(255,255,255,0.18); padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; color: #ffffff; margin-top: 8px; letter-spacing: 0.5px;">ACCOUNT VERIFICATION</div>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 36px 32px 28px 32px; background-color: #ffffff;" class="email-card">
              <h2 style="margin: 0 0 12px 0; font-size: 18px; font-weight: 800; color: #0f172a;" class="text-heading">Hello, @${username}</h2>
              <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 1.6; color: #475569;" class="text-muted">
                Thank you for registering on <strong>TrafiLoop.org</strong>. Please confirm your email address to complete your account activation and access the exchange.
              </p>

              <!-- Verification Code Box -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 24px 0;">
                <tr>
                  <td align="center" style="background-color: #f8fafc; border: 2px dashed #6366f1; border-radius: 16px; padding: 22px 16px;" class="code-display">
                    <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #6366f1; margin-bottom: 6px;">Your 6-Digit Verification Code</div>
                    <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #1e1b4b;" class="code-digits">${code}</div>
                    <div style="font-size: 11px; color: #64748b; margin-top: 6px;">This code is valid for 24 hours. Do not share it with anyone.</div>
                  </td>
                </tr>
              </table>

              <!-- 1-Click Verification Button -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0 16px 0;">
                <tr>
                  <td align="center">
                    <a href="${verifyUrl}" target="_blank" style="display: inline-block; background-color: #4f46e5; color: #ffffff; font-size: 14px; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 12px; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);">
                      Verify Email Address Directly &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 16px 0; font-size: 12px; line-height: 1.5; color: #64748b; text-align: center;">
                Clicking the button will verify your email immediately without needing to re-type the code.
              </p>

              <!-- Fallback Direct Link Box -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 20px;">
                <tr>
                  <td style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px; font-size: 11px; color: #64748b; word-break: break-all; line-height: 1.5;" class="link-box">
                    If the button does not work, copy and paste this link into your browser:<br />
                    <a href="${verifyUrl}" style="color: #4f46e5; text-decoration: underline;">${verifyUrl}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 32px; border-top: 1px solid #e2e8f0; background-color: #f8fafc; font-size: 11px; line-height: 1.6; color: #64748b; text-align: center;" class="footer-text">
              <p style="margin: 0 0 8px 0;">
                If you did not create an account on TrafiLoop.org, you can safely disregard this message.
              </p>
              <p style="margin: 0;">
                TrafiLoop.org &bull; 100% Real Human Website Traffic Exchange<br />
                Support inquiries: <a href="mailto:info@trafiloop.org" style="color: #4f46e5; text-decoration: none;">info@trafiloop.org</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

  // Deliverability-optimized Plain Text Version
  const textContent = [
    `TrafiLoop.org — Account Verification`,
    `=====================================`,
    ``,
    `Hello, @${username}!`,
    ``,
    `Thank you for registering on TrafiLoop.org. Please confirm your email address to complete your account setup.`,
    ``,
    `Your 6-Digit Verification Code: ${code}`,
    `(Valid for 24 hours)`,
    ``,
    `Or verify instantly with this one-click link:`,
    `${verifyUrl}`,
    ``,
    `-------------------------------------`,
    `If you did not register for TrafiLoop.org, you can safely ignore this email.`,
    `Need help? Contact support: info@trafiloop.org`,
    `© ${new Date().getFullYear()} TrafiLoop.org. All rights reserved.`,
  ].join('\n');

  try {
    const info = await transport.sendMail({
      from: `"TrafiLoop" <${SMTP_USER}>`,
      to,
      replyTo: 'info@trafiloop.org',
      subject: `Your TrafiLoop verification code is ${code}`,
      text: textContent,
      html: htmlContent,
      headers: {
        'X-Entity-Ref-ID': `trafiloop-verify-${code}`,
        'List-Unsubscribe': `<mailto:info@trafiloop.org?subject=Unsubscribe>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        'X-Auto-Response-Suppress': 'OOF, AutoReply',
        'Auto-Submitted': 'auto-generated',
        'X-Report-Abuse': 'Please report abuse to info@trafiloop.org',
      },
    });

    console.log(`[EMAIL] Verification email sent to ${to} (ID: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'SMTP delivery failed';
    console.error('[EMAIL ERROR] Failed to send email via SMTP:', err);
    return { success: false, error: message };
  }
}

export interface SendAdminNotificationOptions {
  to: string;
  username: string;
  subject: string;
  message: string;
  actionType: 'warning' | 'ban' | 'delete' | 'info';
  reason?: string;
}

export async function sendAdminNotificationEmail({
  to,
  username,
  subject,
  message,
  actionType,
  reason,
}: SendAdminNotificationOptions): Promise<{
  success: boolean;
  messageId?: string;
  mocked?: boolean;
  error?: string;
}> {
  const transport = getTransporter();

  // If no SMTP credentials provided, log the administrative email dispatch
  if (!transport) {
    console.log('\n============================================================');
    console.log(`📧 [MOCK ADMIN EMAIL: ${actionType.toUpperCase()}] To:`, to);
    console.log('👤 Username:', username);
    console.log('📝 Subject:', subject);
    console.log('💬 Message:', message);
    if (reason) console.log('⚠️ Reason:', reason);
    console.log('============================================================\n');
    return { success: true, mocked: true };
  }

  let bannerGradient = 'linear-gradient(135deg, #4338ca 0%, #6366f1 100%)';
  let badgeLabel = 'ADMINISTRATIVE NOTICE';
  let badgeBg = 'rgba(255, 255, 255, 0.18)';

  if (actionType === 'ban') {
    bannerGradient = 'linear-gradient(135deg, #991b1b 0%, #dc2626 100%)';
    badgeLabel = 'ACCOUNT SUSPENSION NOTICE';
    badgeBg = 'rgba(255, 255, 255, 0.22)';
  } else if (actionType === 'delete') {
    bannerGradient = 'linear-gradient(135deg, #334155 0%, #475569 100%)';
    badgeLabel = 'ACCOUNT REMOVAL NOTICE';
    badgeBg = 'rgba(255, 255, 255, 0.20)';
  } else if (actionType === 'warning') {
    bannerGradient = 'linear-gradient(135deg, #b45309 0%, #d97706 100%)';
    badgeLabel = 'OFFICIAL POLICY WARNING';
    badgeBg = 'rgba(255, 255, 255, 0.22)';
  }

  const safeMessageHtml = message
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br />');

  const safeReasonHtml = reason
    ? reason.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    : '';

  const htmlContent = `
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f6f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed;">
    <tr>
      <td align="center" style="padding: 30px 15px 40px 15px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 580px; background-color: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06);">
          <!-- Header Banner -->
          <tr>
            <td align="center" style="background: ${bannerGradient}; padding: 32px 24px;">
              <h1 style="margin: 0; font-size: 26px; font-weight: 900; letter-spacing: -0.5px; color: #ffffff;">TrafiLoop<span style="opacity: 0.8;">.org</span></h1>
              <div style="display: inline-block; background-color: ${badgeBg}; padding: 5px 14px; border-radius: 20px; font-size: 11px; font-weight: 800; color: #ffffff; margin-top: 10px; letter-spacing: 0.8px;">
                ${badgeLabel}
              </div>
            </td>
          </tr>

          <!-- Message Body -->
          <tr>
            <td style="padding: 32px 32px 28px 32px;">
              <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6; color: #334155;">
                Hello <strong>@${username}</strong>,
              </p>

              <div style="font-size: 14px; line-height: 1.7; color: #1e293b; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px 22px; margin-bottom: 22px;">
                ${safeMessageHtml}
              </div>

              ${
                safeReasonHtml
                  ? `
              <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-left: 4px solid #ef4444; border-radius: 10px; padding: 14px 18px; margin-bottom: 22px;">
                <strong style="color: #991b1b; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Specified Reason:</strong>
                <p style="margin: 6px 0 0 0; color: #7f1d1d; font-size: 13px; line-height: 1.5;">${safeReasonHtml}</p>
              </div>`
                  : ''
              }

              ${
                actionType === 'ban'
                  ? `
              <div style="text-align: center; margin-top: 24px;">
                <a href="${SITE_URL}/login" style="display: inline-block; background-color: #4f46e5; color: #ffffff; text-decoration: none; font-weight: 800; font-size: 13px; padding: 12px 26px; border-radius: 12px; box-shadow: 0 2px 8px rgba(79, 70, 229, 0.25);">
                  Log In &amp; Submit Ban Appeal &rarr;
                </a>
              </div>`
                  : actionType === 'delete'
                  ? `
              <div style="text-align: center; margin-top: 24px;">
                <a href="${SITE_URL}/register" style="display: inline-block; background-color: #4f46e5; color: #ffffff; text-decoration: none; font-weight: 800; font-size: 13px; padding: 12px 26px; border-radius: 12px; box-shadow: 0 2px 8px rgba(79, 70, 229, 0.25);">
                  Register New Account &rarr;
                </a>
              </div>`
                  : `
              <div style="text-align: center; margin-top: 24px;">
                <a href="${SITE_URL}/app" style="display: inline-block; background-color: #4f46e5; color: #ffffff; text-decoration: none; font-weight: 800; font-size: 13px; padding: 12px 26px; border-radius: 12px; box-shadow: 0 2px 8px rgba(79, 70, 229, 0.25);">
                  Go to Your Workspace &rarr;
                </a>
              </div>`
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 32px; border-top: 1px solid #e2e8f0; background-color: #f8fafc; font-size: 11px; line-height: 1.6; color: #64748b; text-align: center;">
              <p style="margin: 0 0 6px 0;">
                This is an official administrative notice regarding your account on <strong>TrafiLoop.org</strong>.
              </p>
              <p style="margin: 0;">
                TrafiLoop.org Security &amp; Compliance Team &bull; <a href="mailto:info@trafiloop.org" style="color: #4f46e5; text-decoration: none;">info@trafiloop.org</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

  const textContent = [
    `TrafiLoop.org — ${badgeLabel}`,
    `=====================================`,
    ``,
    `Hello, @${username}!`,
    ``,
    message,
    ``,
    reason ? `Reason: ${reason}\n` : '',
    actionType === 'ban'
      ? `If you believe this suspension was made in error, submit an appeal at: ${SITE_URL}/login`
      : actionType === 'delete'
      ? `You may re-register at any time at: ${SITE_URL}/register`
      : `Visit your dashboard at: ${SITE_URL}/app`,
    ``,
    `-------------------------------------`,
    `TrafiLoop.org Security & Compliance Team`,
    `Support: info@trafiloop.org`,
  ].join('\n');

  try {
    const info = await transport.sendMail({
      from: `"TrafiLoop Administration" <${SMTP_USER}>`,
      to,
      replyTo: 'info@trafiloop.org',
      subject,
      text: textContent,
      html: htmlContent,
      headers: {
        'X-Entity-Ref-ID': `trafiloop-admin-${Date.now()}`,
        'X-Auto-Response-Suppress': 'OOF, AutoReply',
        'Auto-Submitted': 'auto-generated',
      },
    });

    console.log(`[EMAIL] Admin notification (${actionType}) sent to ${to} (ID: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'SMTP delivery failed';
    console.error('[EMAIL ERROR] Failed to dispatch admin email:', err);
    return { success: false, error: errorMsg };
  }
}
