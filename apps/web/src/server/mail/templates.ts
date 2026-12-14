/** Every email the platform sends, as plain text plus a simple HTML version. */

export interface Rendered {
  subject: string;
  text: string;
  html: string;
}

type Data = Record<string, string | number | undefined>;

function escape(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Builds both versions from paragraphs; a paragraph that is a URL becomes a button. */
function compose(subject: string, paragraphs: (string | false | undefined)[]): Rendered {
  const parts = paragraphs.filter((p): p is string => Boolean(p));
  const text = parts.join('\n\n');
  const body = parts
    .map((p) =>
      /^https?:\/\/\S+$/.test(p)
        ? `<p><a href="${escape(p)}" style="display:inline-block;background:#2f4fc4;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Open link</a><br><span style="color:#667;font-size:12px">${escape(p)}</span></p>`
        : `<p>${escape(p).replace(/\n/g, '<br>')}</p>`,
    )
    .join('');
  const html = `<!doctype html><html><body style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b1f2a;line-height:1.55;max-width:560px;margin:0 auto;padding:24px">${body}<p style="color:#889;font-size:12px;margin-top:32px">Trafiloop · School management platform</p></body></html>`;
  return { subject, text, html };
}

const s = (data: Data, key: string) => String(data[key] ?? '');

export const TEMPLATES = {
  verify_email: (d: Data) =>
    compose('Confirm your email for Trafiloop', [
      `Hello ${s(d, 'name')},`,
      `Thank you for registering ${s(d, 'schoolName')} on Trafiloop. Please confirm your email address to send your application for review. The link works for ${s(d, 'hours')} hours.`,
      s(d, 'link'),
      'If you did not register, you can ignore this email and nothing will happen.',
    ]),
  registration_received: (d: Data) =>
    compose('We have received your school registration', [
      `Hello ${s(d, 'name')},`,
      'Your school registration has been received successfully. Your application is currently awaiting verification and approval by our platform administration team. We will notify you once your workspace is activated.',
      `Your workspace address will be: ${s(d, 'workspaceUrl')}`,
      'Your 7-day free trial starts on the day your workspace is approved, not before.',
    ]),
  admin_new_application: (d: Data) =>
    compose(`New school application: ${s(d, 'schoolName')}`, [
      `${s(d, 'schoolName')} (${s(d, 'country')}, ${s(d, 'city')}) has registered and verified its email.`,
      `Administrator: ${s(d, 'adminName')} <${s(d, 'adminEmail')}>\nRequested address: ${s(d, 'workspaceUrl')}\nEstimated students: ${s(d, 'studentCount')}`,
      s(d, 'link'),
    ]),
  application_approved: (d: Data) =>
    compose(`${s(d, 'schoolName')} is approved and ready`, [
      `Hello ${s(d, 'name')},`,
      `Good news: ${s(d, 'schoolName')} has been approved. Your workspace is active and your ${s(d, 'trialDays')}-day free trial has started. It ends on ${s(d, 'trialEndsAt')}.`,
      'Sign in to your workspace here:',
      s(d, 'loginUrl'),
      'Use the email address and password you chose when you registered.',
    ]),
  application_rejected: (d: Data) =>
    compose(`Update on your application for ${s(d, 'schoolName')}`, [
      `Hello ${s(d, 'name')},`,
      `We are unable to approve the registration for ${s(d, 'schoolName')} at this time.`,
      `Reason: ${s(d, 'reason')}`,
      `If you can correct the details, reply to this email or write to ${s(d, 'supportEmail')} and we will review your application again.`,
    ]),
  info_requested: (d: Data) =>
    compose(`More information needed for ${s(d, 'schoolName')}`, [
      `Hello ${s(d, 'name')},`,
      `Our team is reviewing the registration for ${s(d, 'schoolName')} and needs a little more information:`,
      s(d, 'message'),
      `Please reply to this email or write to ${s(d, 'supportEmail')}.`,
    ]),
  trial_reminder: (d: Data) =>
    compose(`Your free trial ends in ${s(d, 'daysLeft')} day${d['daysLeft'] === 1 ? '' : 's'}`, [
      `Hello ${s(d, 'name')},`,
      `The free trial for ${s(d, 'schoolName')} ends on ${s(d, 'trialEndsAt')}. Choose a plan before then to keep full access. Your data stays safe either way.`,
      s(d, 'billingUrl'),
    ]),
  trial_expired: (d: Data) =>
    compose(`The free trial for ${s(d, 'schoolName')} has ended`, [
      `Hello ${s(d, 'name')},`,
      `The free trial for ${s(d, 'schoolName')} has ended. Your school's data is kept safe, and you can still sign in to choose a plan. Full access returns as soon as the payment is confirmed.`,
      s(d, 'billingUrl'),
    ]),
  subscription_expired: (d: Data) =>
    compose(`The subscription for ${s(d, 'schoolName')} has ended`, [
      `Hello ${s(d, 'name')},`,
      `The subscription for ${s(d, 'schoolName')} has ended. Your data is kept safe, and you can renew from the billing page to restore full access.`,
      s(d, 'billingUrl'),
    ]),
  renewal_reminder: (d: Data) =>
    compose(`Your subscription renews on ${s(d, 'renewsAt')}`, [
      `Hello ${s(d, 'name')},`,
      `The subscription for ${s(d, 'schoolName')} runs until ${s(d, 'renewsAt')}. Renew from the billing page to keep uninterrupted access.`,
      s(d, 'billingUrl'),
    ]),
  payment_received: (d: Data) =>
    compose(`Payment received for ${s(d, 'schoolName')}`, [
      `Hello ${s(d, 'name')},`,
      `We have received ${s(d, 'amount')} for invoice ${s(d, 'invoiceNumber')}. Your subscription is active until ${s(d, 'periodEnd')}.`,
      s(d, 'billingUrl'),
    ]),
  grace_started: (d: Data) =>
    compose(`The ${s(d, 'what')} for ${s(d, 'schoolName')} has ended`, [
      `Hello ${s(d, 'name')},`,
      `The ${s(d, 'what')} for ${s(d, 'schoolName')} has ended. You keep full access during a grace period until ${s(d, 'graceEndsAt')}. Choose a plan before then so nothing changes for your staff.`,
      s(d, 'billingUrl'),
    ]),
  workspace_links: (d: Data) =>
    compose('Your Trafiloop workspaces', [
      `Hello ${s(d, 'name')},`,
      'You asked for the sign-in addresses of the workspaces this email can use:',
      s(d, 'links'),
      'If you did not ask for this, you can ignore this email.',
    ]),
  password_reset: (d: Data) =>
    compose('Reset your Trafiloop password', [
      `Hello ${s(d, 'name')},`,
      'Someone asked to reset the password for this account. If it was you, open the link below within one hour. If not, ignore this email: your password stays the same.',
      s(d, 'link'),
    ]),
  team_invitation: (d: Data) =>
    compose(`You have been invited to ${s(d, 'schoolName')} on Trafiloop`, [
      `Hello ${s(d, 'name')},`,
      `${s(d, 'inviter')} has invited you to join ${s(d, 'schoolName')} on Trafiloop as ${s(d, 'role')}. Open the link below within three days to choose your password. After that, you sign in at ${s(d, 'loginUrl')}.`,
      s(d, 'link'),
      'If you were not expecting this, you can ignore this email.',
    ]),
  team_added: (d: Data) =>
    compose(`You now have access to ${s(d, 'schoolName')} on Trafiloop`, [
      `Hello ${s(d, 'name')},`,
      `${s(d, 'inviter')} has given you access to ${s(d, 'schoolName')} as ${s(d, 'role')}. Sign in with your existing Trafiloop password at:`,
      s(d, 'loginUrl'),
    ]),
} satisfies Record<string, (data: Data) => Rendered>;

export type TemplateName = keyof typeof TEMPLATES;

export function render(template: string, data: Data): Rendered {
  const build = TEMPLATES[template as TemplateName];
  if (!build) throw new Error(`Unknown email template: ${template}`);
  return build(data);
}
