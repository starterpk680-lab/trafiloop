/**
 * Email Normalization (Layer 3 Defense)
 * Prevents "1 Gmail = 1,000 Accounts" farming via dots (.) or sub-addressing (+tags).
 */

export interface NormalizedEmail {
  rawEmail: string;
  canonicalEmail: string;
  localPart: string;
  domain: string;
}

export function normalizeEmail(email: string): NormalizedEmail {
  const rawEmail = (email || '').trim();
  const lower = rawEmail.toLowerCase();
  const atIndex = lower.lastIndexOf('@');

  if (atIndex === -1) {
    return {
      rawEmail,
      canonicalEmail: lower,
      localPart: lower,
      domain: '',
    };
  }

  let localPart = lower.slice(0, atIndex);
  let domain = lower.slice(atIndex + 1);

  // 1. Strip everything after '+' in the local part for any email provider
  // e.g. user+bot1@gmail.com -> user
  // e.g. alex+rewards@outlook.com -> alex
  const plusIndex = localPart.indexOf('+');
  if (plusIndex !== -1) {
    localPart = localPart.slice(0, plusIndex);
  }

  // 2. Google / Gmail specific normalization
  // Google treats gmail.com and googlemail.com as identical.
  // Google also ignores all periods (.) in the local part: u.s.e.r -> user
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    domain = 'gmail.com';
    localPart = localPart.replace(/\./g, '');
  }

  // 3. Construct canonical email
  const canonicalEmail = `${localPart}@${domain}`;

  return {
    rawEmail,
    canonicalEmail,
    localPart,
    domain,
  };
}
