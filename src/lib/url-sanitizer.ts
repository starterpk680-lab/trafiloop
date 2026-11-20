/**
 * URL Sanitizer & Security Verification Engine
 * Enforces strict destination security for traffic exchange campaigns:
 * - Protocol enforcement: strictly https:// or http://
 * - Rejects dangerous pseudo-schemes (javascript:, data:, blob:, file:)
 * - Rejects URL shorteners & cloakers to prevent hidden redirects
 * - Rejects private/internal IP ranges (SSRF prevention)
 * - Rejects known adult, scam, and malware signatures
 */

const BLOCKED_SHORTENER_DOMAINS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'cutt.ly',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'adf.ly',
  'shorturl.at',
  'rebrand.ly',
  'bl.ink',
  'trib.al',
  'v.gd',
  'shorte.st',
  'linkvertise.com',
  'adfly.com',
  'hyperurl.co',
  'bc.vc',
  's.id',
  'tny.im',
  'clck.ru',
]);

const PROHIBITED_SCHEMES = new Set([
  'javascript:',
  'data:',
  'file:',
  'blob:',
  'vbscript:',
  'about:',
  'chrome:',
  'firefox:',
  'edge:',
  'view-source:',
]);

const PROHIBITED_KEYWORDS = [
  'phishing',
  'malware',
  'exploit',
  'crack',
  'warez',
  'keygen',
  'ransomware',
  'adult',
  'porn',
  'xxx',
  'casino',
  'gambling',
  'bet365',
];

export interface UrlSanitizeResult {
  valid: boolean;
  error?: string;
  cleanUrl?: string;
  hostname?: string;
  isShortener?: boolean;
}

export function sanitizeTargetUrl(rawUrl: string): UrlSanitizeResult {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { valid: false, error: 'Target URL is required.' };
  }

  const trimmed = rawUrl.trim();

  // 1. Check for prohibited pseudo-protocols (case-insensitive)
  const lower = trimmed.toLowerCase();
  for (const scheme of PROHIBITED_SCHEMES) {
    if (lower.startsWith(scheme)) {
      return {
        valid: false,
        error: `Security violation: URL scheme "${scheme}" is strictly forbidden. Only HTTP/HTTPS URLs are accepted.`,
      };
    }
  }

  // 2. Parse URL with standard WHATWG parser
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Invalid URL format. Please provide a well-formed address starting with https:// or http://.',
    };
  }

  // 3. Protocol enforcement
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: `Protocol "${parsed.protocol}" is not allowed. Only standard http:// or https:// addresses are supported.`,
    };
  }

  const hostname = parsed.hostname.toLowerCase();

  // 4. SSRF & Internal IP protections
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname === '::1' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    /^192\.168\./.test(hostname) ||
    /^10\./.test(hostname) ||
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname)
  ) {
    return {
      valid: false,
      error: 'Security violation: Localhost, private, and internal loopback addresses cannot be added to the exchange.',
    };
  }

  // 5. Block URL shorteners to prevent traffic cloaking & malicious redirects
  for (const shortener of BLOCKED_SHORTENER_DOMAINS) {
    if (hostname === shortener || hostname.endsWith(`.${shortener}`)) {
      return {
        valid: false,
        isShortener: true,
        error: `URL shorteners like "${shortener}" are forbidden. Please enter your final, direct website address so visitors and automated security filters can verify it.`,
      };
    }
  }

  // 6. Check prohibited keywords
  for (const kw of PROHIBITED_KEYWORDS) {
    if (hostname.includes(kw) || parsed.pathname.toLowerCase().includes(kw)) {
      return {
        valid: false,
        error: `Prohibited content category detected ("${kw}"). TrafiLoop strictly bans malware, adult, gambling, and malicious pages.`,
      };
    }
  }

  return {
    valid: true,
    cleanUrl: parsed.href,
    hostname,
  };
}
