import 'server-only';
import nodemailer from 'nodemailer';
import { env } from '../env';
import type { MailTransport } from './outbox';

let cached: MailTransport | null | undefined;
let smtpCached: ReturnType<typeof nodemailer.createTransport> | null | undefined;

function smtp(): ReturnType<typeof nodemailer.createTransport> | null {
  if (smtpCached !== undefined) return smtpCached;
  const e = env();
  smtpCached = e.SMTP_HOST
    ? nodemailer.createTransport({
        host: e.SMTP_HOST,
        port: e.SMTP_PORT,
        secure: e.SMTP_PORT === 465,
        auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASSWORD ?? '' } : undefined,
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
      })
    : null;
  return smtpCached;
}

let checked: { at: number; result: string | null } | undefined;

/**
 * Signs in to the SMTP server without sending anything. Returns null when it
 * works, NOT_SET_UP without SMTP_HOST, or nodemailer's error code (EAUTH,
 * ECONNECTION, ...). Remembered for five minutes.
 */
export async function checkMail(): Promise<string | null> {
  if (checked && Date.now() - checked.at < 5 * 60_000) return checked.result;
  const transport = smtp();
  let result: string | null = null;
  if (!transport) {
    result = 'NOT_SET_UP';
  } else {
    try {
      await transport.verify();
    } catch (error) {
      const code = (error as { code?: unknown }).code;
      result = typeof code === 'string' ? code : 'UNKNOWN';
    }
  }
  checked = { at: Date.now(), result };
  return result;
}

/** SMTP from the environment (Hostinger email works), or null when not set up. */
export function mailTransport(): MailTransport | null {
  if (cached !== undefined) return cached;
  const e = env();
  const sender = smtp();
  if (!sender) {
    cached = null;
    return cached;
  }
  const from = e.MAIL_FROM ?? e.SMTP_USER ?? `no-reply@${e.APP_BASE_DOMAIN}`;
  cached = {
    async send(message) {
      const info = await sender.sendMail({ from, ...message });
      return info.messageId;
    },
  };
  return cached;
}
