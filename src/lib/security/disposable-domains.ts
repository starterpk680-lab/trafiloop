// Comprehensive blacklist of temporary, burner, and disposable email domains
export const BLOCKED_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  '10minutemail.com',
  'guerrillamail.com',
  'guerrillamailblock.com',
  'yopmail.com',
  'temp-mail.org',
  'tempmail.com',
  'throwawaymail.com',
  'trashmail.com',
  'sharklasers.com',
  'getnada.com',
  'dispostable.com',
  'maildrop.cc',
  'mohmal.com',
  'crazymailing.com',
  'inboxkitten.com',
  'fakemailgenerator.com',
  'burnermail.io',
  'mytemp.email',
  'generator.email',
  'emailondeck.com',
  'tempail.com',
  'dropmail.me',
  'fakemail.net',
  'throwaway.email',
  'mytempmail.com',
  'protonmail.ch', // often used by disposable forwarding bots
  'tempinbox.com',
  'armyspy.com',
  'cuvox.de',
  'dayrep.com',
  'fleckens.hu',
  'gustr.com',
  'jourrapide.com',
  'rhyta.com',
  'superrito.com',
  'teleworm.us',
  'tinemail.com'
]);

export function isDisposableEmail(email: string): boolean {
  if (!email || !email.includes('@')) return true;
  const domain = email.trim().split('@')[1]?.toLowerCase();
  if (!domain) return true;
  return BLOCKED_EMAIL_DOMAINS.has(domain);
}
