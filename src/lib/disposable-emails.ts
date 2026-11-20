// Blocklist of known temporary and disposable email providers
export const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  '10minutemail.com',
  '10minutemail.net',
  'guerrillamail.com',
  'guerrillamailblock.com',
  'yopmail.com',
  'yopmail.net',
  'temp-mail.org',
  'tempmail.com',
  'throwawaymail.com',
  'dispostable.com',
  'sharklasers.com',
  'getairmail.com',
  'trashmail.com',
  'maildrop.cc',
  'burnermail.io',
  'fakeinbox.com',
  'inboxkitten.com',
  'mytemp.email',
  'generator.email',
  'emailondeck.com',
  'crazymailing.com',
  'mohmal.com',
  'nada.ltd',
  'getnada.com',
  'throwaway.email',
  'fakemailgenerator.com',
  'tempr.email',
  'trashmail.net',
  'mintemail.com',
  'dropmail.me',
  'mailsac.com',
  'mailnesia.com',
  'spam4.me',
  'disposablemail.com',
  'mytempmail.com',
  'mailnull.com',
  'tempinbox.com',
  'filzmail.com',
  'armyspy.com',
  'cuvox.de',
  'dayrep.com',
  'fleckens.hu',
  'gustr.com',
  'jourrapide.com',
  'rhyta.com',
  'superrito.com',
  'teleworm.us',
  'tinyme.info',
]);

/**
 * Checks if the given email address uses a disposable domain.
 * Returns true if disposable (forbidden), false if legitimate.
 */
export function isDisposableEmail(email: string): boolean {
  if (!email || !email.includes('@')) return false;
  const parts = email.toLowerCase().trim().split('@');
  if (parts.length !== 2) return false;
  const domain = parts[1];
  
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
    return true;
  }
  
  // Also check subdomains (e.g. *.mailinator.com)
  for (const blocked of DISPOSABLE_EMAIL_DOMAINS) {
    if (domain.endsWith('.' + blocked)) {
      return true;
    }
  }

  // Regex checks for common temporary email signatures
  if (/^(temp|throwaway|disposable|fake|fakeinbox|trash|burner|drop)[0-9]*\./i.test(domain)) {
    return true;
  }

  return false;
}
