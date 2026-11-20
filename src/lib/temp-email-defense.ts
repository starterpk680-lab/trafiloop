import dns from 'dns/promises';
import disposableDomainsList from 'disposable-email-domains';
import { normalizeEmail, NormalizedEmail } from './email-normalization';

// -------------------------------------------------------------
// Layer 1: High-Priority & Maintained Disposable Domain Blocklist
// -------------------------------------------------------------
const CURATED_DISPOSABLE_DOMAINS = [
  'mailinator.com',
  '10minutemail.com',
  '10minutemail.net',
  'guerrillamail.com',
  'guerrillamailblock.com',
  'guerrillamail.net',
  'guerrillamail.biz',
  'guerrillamail.org',
  'yopmail.com',
  'yopmail.net',
  'yopmail.fr',
  'temp-mail.org',
  'tempmail.com',
  'tempmail.net',
  'throwawaymail.com',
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
  'mintemail.com',
  'dropmail.me',
  'mailsac.com',
  'mailnesia.com',
  'spam4.me',
  'disposablemail.com',
  'crazymailing.com',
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
];

// Combine the 121,570+ open-source list with our curated list into a fast Set
export const DISPOSABLE_DOMAINS_SET: Set<string> = new Set<string>([
  ...CURATED_DISPOSABLE_DOMAINS,
  ...(Array.isArray(disposableDomainsList) ? disposableDomainsList : []),
]);

// -------------------------------------------------------------
// Layer 2: Known Disposable MX Server Hostname Signatures
// Catches brand-new burner domains pointing to shared mail servers
// -------------------------------------------------------------
const DISPOSABLE_MX_PATTERNS = [
  'mailinator.com',
  'guerrillamail.com',
  'guerrillamailblock.com',
  'yopmail.com',
  'trashmail.com',
  'trashmail.net',
  'sharklasers.com',
  'temp-mail.org',
  'tempmail.com',
  'dispostable.com',
  'maildrop.cc',
  'inboxkitten.com',
  'mailcheap.co',
  'generator.email',
  'fakeinbox.com',
  'burnermail.io',
  'mailsac.com',
  'dropmail.me',
  'relay.firefox.com',
  'simplelogin.co',
];

export interface EmailDefenseResult {
  isValid: boolean;
  rawEmail: string;
  canonicalEmail: string;
  domain: string;
  error?: string;
  layer?: 'format' | 'layer1_blocklist' | 'layer2_no_mx' | 'layer2_disposable_mx' | 'layer2_api' | 'layer3_duplicate';
}

/**
 * Checks if a domain matches Layer 1 (Static 120,000+ domain Set or pattern)
 */
export function isLayer1Disposable(domain: string): boolean {
  const cleanDomain = domain.toLowerCase().trim();
  if (!cleanDomain) return true;

  // 1. Direct match in 121,000+ domain Set
  if (DISPOSABLE_DOMAINS_SET.has(cleanDomain)) {
    return true;
  }

  // 2. Subdomain check (e.g. sub.mailinator.com)
  for (const known of CURATED_DISPOSABLE_DOMAINS) {
    if (cleanDomain.endsWith('.' + known)) {
      return true;
    }
  }

  // 3. Regex checks for burner keyword prefixes
  if (/^(temp|throwaway|disposable|fake|fakeinbox|trash|burner|drop|tmp)[0-9]*\./i.test(cleanDomain)) {
    return true;
  }

  return false;
}

/**
 * Layer 2: DNS MX Record & Shared Mail-Server Check
 * 1. Checks if the domain has active MX records (can actually receive email)
 * 2. Checks if MX hostnames resolve to known burner mail infrastructure
 */
export async function checkLayer2DomainMx(domain: string): Promise<{
  hasMx: boolean;
  isDisposableMx: boolean;
  matchedMx?: string;
}> {
  const cleanDomain = domain.toLowerCase().trim();
  if (!cleanDomain || !cleanDomain.includes('.')) {
    return { hasMx: false, isDisposableMx: false };
  }

  let mxHosts: string[] = [];

  // Attempt 1: Node.js native dns.resolveMx
  try {
    const records = await Promise.race([
      dns.resolveMx(cleanDomain),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('DNS Timeout')), 1500)),
    ]);
    if (Array.isArray(records) && records.length > 0) {
      mxHosts = records.map((r) => (r.exchange || '').toLowerCase().trim());
    }
  } catch {
    // Attempt 2: Fallback to Google DNS-over-HTTPS (DoH)
    // Ensures MX checking succeeds on Windows, restricted firewalls, or Docker without port 53 UDP
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=MX`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const json = await res.json();
        if (json.Status === 0 && Array.isArray(json.Answer)) {
          mxHosts = json.Answer
            .filter((a: { type: number; data: string }) => a.type === 15) // Type 15 is MX
            .map((a: { data: string }) => {
              // MX data format: "priority exchange." e.g. "10 alt1.gmail-smtp-in.l.google.com."
              const parts = (a.data || '').trim().split(/\s+/);
              const host = parts.length > 1 ? parts[1] : parts[0];
              return host.replace(/\.$/, '').toLowerCase();
            });
        } else if (json.Status === 3) {
          // NXDOMAIN: Domain does not exist
          return { hasMx: false, isDisposableMx: false };
        }
      }
    } catch {
      // If external DNS is unreachable in dev/offline, pass through gracefully
      return { hasMx: true, isDisposableMx: false };
    }
  }

  // If no MX records could be resolved at all, reject (domain cannot receive email)
  if (mxHosts.length === 0) {
    return { hasMx: false, isDisposableMx: false };
  }

  // Inspect MX hostnames against known disposable mail exchangers
  for (const mx of mxHosts) {
    for (const pattern of DISPOSABLE_MX_PATTERNS) {
      if (mx === pattern || mx.endsWith('.' + pattern) || mx.includes(pattern)) {
        return { hasMx: true, isDisposableMx: true, matchedMx: mx };
      }
    }
  }

  return { hasMx: true, isDisposableMx: false };
}

/**
 * Free/Freemium API Backup: Kickbox Open Disposable API
 * Runs with a strict 2-second timeout and fails open gracefully.
 */
export async function checkKickboxApiBackup(domain: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`https://open.kickbox.com/v1/disposable/${encodeURIComponent(domain)}`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      return Boolean(data.disposable);
    }
  } catch {
    // Fail open on network/timeout error so legit users are never locked out
  }
  return false;
}

/**
 * Master Verification Pipeline:
 * Evaluates Layer 1 (Blocklist), Layer 2 (DNS MX & Mail Server), and Layer 3 (Normalization).
 */
export async function validateEmailSafety(email: string): Promise<EmailDefenseResult> {
  const norm: NormalizedEmail = normalizeEmail(email);

  if (!norm.rawEmail || !norm.domain || !norm.localPart || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm.rawEmail)) {
    return {
      isValid: false,
      rawEmail: norm.rawEmail,
      canonicalEmail: norm.canonicalEmail,
      domain: norm.domain,
      error: 'Please enter a valid email address format (e.g. name@domain.com).',
      layer: 'format',
    };
  }

  // Layer 1: Maintained Disposable Domain Blocklist (121,570+ Domains)
  if (isLayer1Disposable(norm.domain)) {
    return {
      isValid: false,
      rawEmail: norm.rawEmail,
      canonicalEmail: norm.canonicalEmail,
      domain: norm.domain,
      error: 'Temporary or disposable email addresses are not allowed. Please use a permanent email.',
      layer: 'layer1_blocklist',
    };
  }

  // Layer 2: DNS MX Record & Shared Mail-Server Check
  const mxCheck = await checkLayer2DomainMx(norm.domain);
  if (!mxCheck.hasMx) {
    return {
      isValid: false,
      rawEmail: norm.rawEmail,
      canonicalEmail: norm.canonicalEmail,
      domain: norm.domain,
      error: 'The provided email domain does not have active mail servers (MX records) and cannot receive email.',
      layer: 'layer2_no_mx',
    };
  }

  if (mxCheck.isDisposableMx) {
    return {
      isValid: false,
      rawEmail: norm.rawEmail,
      canonicalEmail: norm.canonicalEmail,
      domain: norm.domain,
      error: 'Temporary or disposable email addresses are not allowed. Please use a permanent email.',
      layer: 'layer2_disposable_mx',
    };
  }

  // Optional Layer 2 API Backup: Kickbox Open API
  const isKickboxDisposable = await checkKickboxApiBackup(norm.domain);
  if (isKickboxDisposable) {
    return {
      isValid: false,
      rawEmail: norm.rawEmail,
      canonicalEmail: norm.canonicalEmail,
      domain: norm.domain,
      error: 'Temporary or disposable email addresses are not allowed. Please use a permanent email.',
      layer: 'layer2_api',
    };
  }

  return {
    isValid: true,
    rawEmail: norm.rawEmail,
    canonicalEmail: norm.canonicalEmail,
    domain: norm.domain,
  };
}
