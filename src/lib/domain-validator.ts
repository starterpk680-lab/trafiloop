/**
 * Domain Validation & Normalization Utility
 * Rules:
 * - Accept raw inputs: "example.com", "http://example.com", "www.example.com", "https://example.com/"
 * - Auto-normalize to canonical hostname (stripped of www.) and clean HTTPS URL.
 * - Accept authentic main domains (e.g. example.com, mysite.co.uk, startup.io).
 * - Reject subdomains (e.g. sub.example.com, blog.domain.org).
 * - EXCEPTION: Google Blogspot (*.blogspot.com, e.g. myblog.blogspot.com) is explicitly accepted as a main domain.
 */

// Common two-part public suffixes (e.g., .co.uk, .com.au, .co.in, .org.uk)
const TWO_PART_SUFFIXES = new Set([
  'co.uk',
  'org.uk',
  'gov.uk',
  'ac.uk',
  'me.uk',
  'com.au',
  'net.au',
  'org.au',
  'edu.au',
  'co.in',
  'net.in',
  'org.in',
  'gen.in',
  'firm.in',
  'ind.in',
  'co.nz',
  'net.nz',
  'org.nz',
  'com.br',
  'net.br',
  'co.za',
  'org.za',
  'com.sg',
  'edu.sg',
  'com.my',
  'net.my',
  'org.my',
  'com.pk',
  'org.pk',
  'net.pk',
  'edu.pk',
  'co.jp',
  'ne.jp',
  'or.jp',
  'com.mx',
  'org.mx',
  'com.tr',
]);

export interface DomainValidationResult {
  valid: boolean;
  error?: string;
  normalizedUrl?: string; // e.g. https://example.com
  cleanDomain?: string;   // e.g. example.com or oklaablog.blogspot.com
  isBlogspot?: boolean;
}

export function normalizeAndValidateWebsite(rawInput: string): DomainValidationResult {
  if (!rawInput || typeof rawInput !== 'string') {
    return { valid: false, error: 'Website address is required.' };
  }

  let trimmed = rawInput.trim();

  // Strip leading @, accidental quotes, or trailing slashes
  trimmed = trimmed.replace(/^[@"']+|[/"']+$/g, '');

  if (!trimmed) {
    return { valid: false, error: 'Website address cannot be empty.' };
  }

  // Prepend https:// if protocol is missing
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = 'https://' + trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Invalid website address format. Please enter a valid domain (e.g. yoursite.com).',
    };
  }

  // Hostname in lowercase, strip leading/trailing spaces
  let hostname = parsed.hostname.toLowerCase().trim();

  // Strip "www." prefix
  if (hostname.startsWith('www.')) {
    hostname = hostname.slice(4);
  }

  if (!hostname || hostname.includes(' ') || !hostname.includes('.')) {
    return {
      valid: false,
      error: 'Please enter a valid domain name with an extension (e.g. example.com).',
    };
  }

  // Disallow localhost and internal IPs
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.startsWith('192.168.') ||
    hostname.startsWith('10.') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    return {
      valid: false,
      error: 'Local or internal test addresses are not allowed. Please enter your live public website.',
    };
  }

  // Check for Google Blogspot
  if (hostname.endsWith('.blogspot.com')) {
    const blogspotPrefix = hostname.replace(/\.blogspot\.com$/, '');
    if (!blogspotPrefix || blogspotPrefix.includes('.')) {
      return {
        valid: false,
        error: 'Please provide a valid Blogspot address (e.g. yourblog.blogspot.com). Nested subdomains are not accepted.',
      };
    }

    return {
      valid: true,
      cleanDomain: hostname,
      normalizedUrl: `https://${hostname}`,
      isBlogspot: true,
    };
  }

  // General Domain Split (Check for disallowed subdomains)
  const parts = hostname.split('.');
  if (parts.length < 2) {
    return {
      valid: false,
      error: 'Please provide a full domain with extension (e.g. example.com).',
    };
  }

  // Check if domain ends with known two-part TLD (e.g., .co.uk)
  const lastTwo = parts.slice(-2).join('.');
  const hasTwoPartSuffix = TWO_PART_SUFFIXES.has(lastTwo);

  const allowedPartsCount = hasTwoPartSuffix ? 3 : 2;

  if (parts.length > allowedPartsCount) {
    return {
      valid: false,
      error: `Subdomain detected (${hostname}). We only accept main root domains (e.g. ${parts.slice(-allowedPartsCount).join('.')}). The only permitted subdomains are Google Blogspot (*.blogspot.com).`,
    };
  }

  // Verify valid TLD length (at least 2 chars)
  const tld = parts[parts.length - 1];
  if (!tld || tld.length < 2 || !/^[a-z]+$/i.test(tld)) {
    return {
      valid: false,
      error: 'Invalid top-level domain extension (.com, .org, .net, etc.).',
    };
  }

  return {
    valid: true,
    cleanDomain: hostname,
    normalizedUrl: `https://${hostname}`,
    isBlogspot: false,
  };
}

/**
 * Checks if a target campaign or 1:1 return URL matches the user's registered website(s).
 * Accepts bare domains, www. prefixes, HTTP/HTTPS URLs, or deep subpaths strictly matching
 * the registered root domain. Rejects when no registered domain is configured or on mismatch.
 */
export function isUrlAllowedForRegisteredWebsite(
  targetUrl: string,
  registeredDomainOrList: string | string[]
): { allowed: boolean; error?: string } {
  const candidates = (Array.isArray(registeredDomainOrList)
    ? registeredDomainOrList
    : [registeredDomainOrList]
  )
    .map((d) => (d || '').toLowerCase().trim().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, ''))
    .filter(Boolean);

  if (candidates.length === 0) {
    return {
      allowed: false,
      error: 'No registered website domain is linked to your account. Please add your website in Profile first.',
    };
  }

  let normalizedInput = (targetUrl || '').trim();
  if (!/^https?:\/\//i.test(normalizedInput)) {
    normalizedInput = `https://${normalizedInput}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(normalizedInput);
  } catch {
    return { allowed: false, error: 'Invalid website link format.' };
  }

  let targetHost = parsed.hostname.toLowerCase().trim();
  if (targetHost.startsWith('www.')) {
    targetHost = targetHost.slice(4);
  }

  const matched = candidates.some((reg) => targetHost === reg);
  if (!matched) {
    return {
      allowed: false,
      error: `Domain restriction: Your account is registered to "${candidates[0]}". You can only submit links belonging to your registered website or its subpages.`,
    };
  }

  return { allowed: true };
}
