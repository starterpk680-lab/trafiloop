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
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465, // true for 465, false for 587
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false, // Prevents certificate mismatches on custom cloud nodes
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

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify your TrafiLoop.org account</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; margin: 0; padding: 0; color: #f1f5f9; }
    .container { max-width: 580px; margin: 40px auto; background-color: #111827; border: 1px solid #1e293b; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
    .header { background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 36px 32px; text-align: center; }
    .logo-text { font-size: 26px; font-weight: 900; letter-spacing: -0.5px; color: #ffffff; text-decoration: none; margin: 0; }
    .logo-badge { display: inline-block; background-color: rgba(255,255,255,0.2); padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; color: #ffffff; margin-top: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
    .content { padding: 40px 32px; }
    .greeting { font-size: 20px; font-weight: 800; color: #ffffff; margin-top: 0; margin-bottom: 12px; }
    .text { font-size: 14px; line-height: 1.6; color: #94a3b8; margin-bottom: 24px; }
    .bonus-card { background: rgba(79, 70, 229, 0.12); border: 1px solid rgba(79, 70, 229, 0.3); border-radius: 16px; padding: 16px; margin-bottom: 28px; text-align: center; }
    .bonus-title { font-size: 15px; font-weight: 800; color: #a5b4fc; margin-bottom: 4px; }
    .bonus-sub { font-size: 12px; color: #cbd5e1; margin: 0; }
    .code-box { background-color: #0b0f19; border: 2px dashed #4f46e5; border-radius: 18px; padding: 24px 16px; text-align: center; margin: 28px 0; }
    .code-label { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #94a3b8; margin-bottom: 8px; }
    .code-digits { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 38px; font-weight: 900; letter-spacing: 10px; color: #38bdf8; margin: 0; text-shadow: 0 0 20px rgba(56, 189, 248, 0.4); }
    .code-expiry { font-size: 11px; color: #64748b; margin-top: 8px; }
    .btn-container { text-align: center; margin: 32px 0 24px 0; }
    .btn { display: inline-block; background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%); color: #ffffff !important; font-size: 15px; font-weight: 800; text-decoration: none; padding: 16px 36px; border-radius: 14px; box-shadow: 0 10px 25px rgba(79, 70, 229, 0.4); }
    .link-fallback { font-size: 12px; color: #64748b; word-break: break-all; margin-top: 24px; line-height: 1.5; padding: 12px; background-color: #0b0f19; border-radius: 10px; border: 1px solid #1e293b; }
    .link-fallback a { color: #818cf8; text-decoration: underline; }
    .footer { border-top: 1px solid #1e293b; padding: 24px 32px; text-align: center; font-size: 11px; color: #64748b; line-height: 1.5; }
    .footer a { color: #818cf8; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 class="logo-text">TrafiLoop.org</h1>
      <span class="logo-badge">Security Verification</span>
    </div>

    <div class="content">
      <h2 class="greeting">Welcome, @${username}! 👋</h2>
      <p class="text">
        Thank you for joining <strong>TrafiLoop.org</strong> — the zero-bot, dwell-time verified organic website traffic exchange network.
      </p>

      <div class="bonus-card">
        <div class="bonus-title">🎁 100 Free Starter Credits Waiting</div>
        <p class="bonus-sub">Complete verification to atomically unlock and deposit 100 credits into your wallet.</p>
      </div>

      <!-- 1. The 6-Digit Code -->
      <div class="code-box">
        <div class="code-label">Your 6-Digit Verification Code</div>
        <div class="code-digits">${code}</div>
        <div class="code-expiry">⏱️ Valid for 24 hours. Do not share this code with anyone.</div>
      </div>

      <!-- 2. One-Click Instant Verification Button -->
      <div class="btn-container">
        <a href="${verifyUrl}" target="_blank" class="btn">
          Verify My Email &amp; Unlock 100 Credits →
        </a>
      </div>

      <p class="text" style="font-size: 12px; text-align: center; color: #64748b; margin-top: 8px;">
        Clicking the button will automatically verify your account with zero typing required.
      </p>

      <!-- Fallback Link -->
      <div class="link-fallback">
        Or copy and paste this link in your browser:<br>
        <a href="${verifyUrl}">${verifyUrl}</a>
      </div>
    </div>

    <div class="footer">
      <p style="margin: 0 0 8px 0;">
        If you did not request this registration, please safely ignore this email.
      </p>
      <p style="margin: 0;">
        Need help? Contact support at <a href="mailto:info@trafiloop.org">info@trafiloop.org</a><br>
        &copy; ${new Date().getFullYear()} TrafiLoop.org. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>
`;

  try {
    const info = await transport.sendMail({
      from: `"TrafiLoop Security" <${SMTP_USER}>`,
      to,
      replyTo: 'info@trafiloop.org',
      subject: `Your TrafiLoop Verification Code: ${code}`,
      text: `Welcome to TrafiLoop.org, @${username}!\n\nYour 6-digit verification code is: ${code}\n\nOr verify directly with one click:\n${verifyUrl}\n\nUpon verification, 100 Free Starter Credits will be deposited into your account.\n\nNeed assistance? Contact info@trafiloop.org`,
      html: htmlContent,
    });

    console.log(`[EMAIL] Verification email sent to ${to} (ID: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (err: any) {
    console.error('[EMAIL ERROR] Failed to send email via SMTP:', err);
    return { success: false, error: err?.message || 'SMTP delivery failed' };
  }
}
