import 'server-only';
import nodemailer from 'nodemailer';
import { env } from '../env';
import type { MailTransport } from './outbox';

let cached: MailTransport | null | undefined;

/** SMTP from the environment (Hostinger email works), or null when not set up. */
export function mailTransport(): MailTransport | null {
  if (cached !== undefined) return cached;
  const e = env();
  if (!e.SMTP_HOST) {
    cached = null;
    return cached;
  }
  const smtp = nodemailer.createTransport({
    host: e.SMTP_HOST,
    port: e.SMTP_PORT,
    secure: e.SMTP_PORT === 465,
    auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASSWORD ?? '' } : undefined,
  });
  const from = e.MAIL_FROM ?? e.SMTP_USER ?? `no-reply@${e.APP_BASE_DOMAIN}`;
  cached = {
    async send(message) {
      const info = await smtp.sendMail({ from, ...message });
      return info.messageId;
    },
  };
  return cached;
}
