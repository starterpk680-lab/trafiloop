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
  'linkgrand.com',
  'ouo.io',
  'ouo.press',
  'exe.io',
  'shrinkme.io',
  'gplinks.co',
  'droplink.co',
  'clk.sh',
  'fc.lc',
  'za.gl',
]);

const BLOCKED_BOT_AND_CHAT_DOMAINS = new Set([
  't.me',
  'telegram.me',
  'telegram.dog',
  'wa.me',
  'api.whatsapp.com',
  'chat.whatsapp.com',
  'discord.gg',
  'discordapp.com',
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
  'tasksearn',
  'taskearn',
  'earnbot',
  'autosurf',
];

export interface UrlSanitizeResult {
  valid: boolean;
  error?: string;
  cleanUrl?: string;
  hostname?: string;
  isShortener?: boolean;
}

export interface UrlSanitizeOptions {
  allowPlatformHost?: boolean;
}

export function sanitizeTargetUrl(
  rawUrl: string,
  options?: UrlSanitizeOptions
): UrlSanitizeResult {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { valid: false, error: 'Target URL is required.' };
  }

  let trimmed = rawUrl.trim().replace(/^[@"'\s]+|["'\s]+$/g, '');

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

  // Dynamically accept bare domains (e.g. myblog.com or www.myblog.com/post) by adding https://
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    // Reject non-HTTP colons like unknown-scheme:foo
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
      return {
        valid: false,
        error: 'Only standard http://, https://, or domain links are supported.',
      };
    }
    trimmed = `https://${trimmed}`;
  }

  // 2. Parse URL with standard WHATWG parser
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Invalid website link format. Please enter a valid link from your registered website.',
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
  if (!hostname || !hostname.includes('.') || /\s/.test(hostname)) {
    return {
      valid: false,
      error: 'Please enter a complete website domain or page URL from your registered site.',
    };
  }

  // Prevent members from submitting TrafiLoop's own platform domain
  if (!options?.allowPlatformHost && (hostname === 'trafiloop.org' || hostname.endsWith('.trafiloop.org'))) {
    return {
      valid: false,
      error: 'You cannot submit TrafiLoop.org itself. Please submit a link belonging to your own registered website.',
    };
  }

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

  // 5. Block URL shorteners & paid referral cloakers to prevent hidden redirects
  for (const shortener of BLOCKED_SHORTENER_DOMAINS) {
    if (hostname === shortener || hostname.endsWith(`.${shortener}`)) {
      return {
        valid: false,
        isShortener: true,
        error: `Shorteners and referral cloakers like "${shortener}" are forbidden. Please enter your final, direct website address.`,
      };
    }
  }

  // 5b. Block messaging apps & Telegram mini-app/referral bots
  for (const botDomain of BLOCKED_BOT_AND_CHAT_DOMAINS) {
    if (hostname === botDomain || hostname.endsWith(`.${botDomain}`)) {
      return {
        valid: false,
        error: `Messaging and referral bot links (${botDomain}) are not allowed. TrafiLoop only accepts genuine websites, blogs, and supported creator profiles.`,
      };
    }
  }

  // 5c. Block mini-app bot invite/referral parameters (e.g. ?startapp=, ?start=)
  const fullPathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
  if (fullPathAndQuery.includes('startapp=')) {
    return {
      valid: false,
      error: 'Telegram mini-app referral links (?startapp=) are prohibited on TrafiLoop.',
    };
  }

  // 6. Check prohibited keywords across hostname, path, and query
  for (const kw of PROHIBITED_KEYWORDS) {
    if (hostname.includes(kw) || fullPathAndQuery.includes(kw)) {
      return {
        valid: false,
        error: `Prohibited content category detected ("${kw}"). TrafiLoop strictly bans malware, adult, gambling, earn-bot spam, and malicious pages.`,
      };
    }
  }

  return {
    valid: true,
    cleanUrl: parsed.href,
    hostname,
  };
}
