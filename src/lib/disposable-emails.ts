// Comprehensive Blocklist of known temporary and disposable email providers
export const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  '10minutemail.com',
  '10minutemail.net',
  'guerrillamail.com',
  'guerrillamailblock.com',
  'guerrillamail.net',
  'guerrillamail.biz',
  'guerrillamail.org',
  'guerrillamail.de',
  'yopmail.com',
  'yopmail.net',
  'yopmail.fr',
  'temp-mail.org',
  'temp-mail.io',
  'tempmail.com',
  'tempmail.net',
  'tempmail.plus',
  'tempmail.us',
  'tempm.com',
  'throwawaymail.com',
  'throwaway.email',
  'dispostable.com',
  'sharklasers.com',
  'getairmail.com',
  'trashmail.com',
  'trashmail.net',
  'trashmail.me',
  'trashmail.at',
  'trashmail.io',
  'maildrop.cc',
  'burnermail.io',
  'burner.email',
  'fakeinbox.com',
  'inboxkitten.com',
  'mytemp.email',
  'generator.email',
  'emailondeck.com',
  'crazymailing.com',
  'mohmal.com',
  'mohmal.im',
  'mohmal.in',
  'nada.ltd',
  'getnada.com',
  'fakemailgenerator.com',
  'fakemail.net',
  'minuteinbox.com',
  'email-fake.com',
  'mailpoof.com',
  'mailto.plus',
  'fexpost.com',
  'fexbox.org',
  'fexbox.ru',
  'chitthi.in',
  'tempr.email',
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
  'grr.la',
  'pokemail.net',
  'zetmail.com',
  'nowmymail.com',
  'boun.cr',
  'tmail.ws',
  'chacuo.net',
  'yomail.info',
]);

// Semantic keyword regex to catch any dynamically generated temp-mail subdomains or unlisted burner domains
const BURNER_KEYWORD_REGEX =
  /(^|[._-])(temp|tmp|dispos|disposable|throwaway|burner|fake|fakemail|trash|guerrilla|mailinator|yopmail|minuteinbox|dropmail|inboxkitten|10minute|20minute|sharklasers|mohmal|crazymail|generator|spambox|discard|anonmail|fakeinbox|mailpoof|burnermail|mytemp|temporarymail|tempm)([._-]|\d|$)/i;

/**
 * Checks if the given email address uses a disposable domain.
 * Returns true if disposable (forbidden), false if legitimate.
 */
export function isDisposableEmail(email: string): boolean {
  if (!email || !email.includes('@')) return false;
  const parts = email.toLowerCase().trim().split('@');
  if (parts.length !== 2) return false;
  const domain = parts[1].trim();

  // 1. Direct match in curated set
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
    return true;
  }

  // 2. Subdomain check (e.g. *.mailinator.com, *.yopmail.net, *.minuteinbox.com)
  for (const blocked of DISPOSABLE_EMAIL_DOMAINS) {
    if (domain.endsWith('.' + blocked)) {
      return true;
    }
  }

  // 3. Regex checks for burner keyword signatures (e.g., minuteinbox, tempmail, trashmail, fakemail)
  if (BURNER_KEYWORD_REGEX.test(domain)) {
    return true;
  }

  // 4. Common composite burner domain phrases
  if (
    domain.includes('tempmail') ||
    domain.includes('temp-mail') ||
    domain.includes('fakemail') ||
    domain.includes('trashmail') ||
    domain.includes('burnermail') ||
    domain.includes('minuteinbox') ||
    domain.includes('disposablemail')
  ) {
    return true;
  }

  return false;
}
