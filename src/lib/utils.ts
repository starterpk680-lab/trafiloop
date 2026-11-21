import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCoins(amount: number): string {
  return new Intl.NumberFormat('en-US').format(amount);
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

/**
 * Extracts a clean Google Search Console verification token from any input format:
 * - Full HTML tag: <meta name="google-site-verification" content="TOKEN" />
 * - Content-only with prefix: google-site-verification=TOKEN
 * - Plain token: TOKEN
 */
export function cleanGscToken(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();

  // Match content attribute in <meta ... content="TOKEN" ... />
  const metaMatch = trimmed.match(/content=["']([^"']+)["']/i);
  if (metaMatch && metaMatch[1]) {
    return metaMatch[1].trim();
  }

  // Match google-site-verification= prefix
  if (trimmed.toLowerCase().startsWith('google-site-verification=')) {
    return trimmed.substring('google-site-verification='.length).trim();
  }

  // Match unquoted content=TOKEN
  const unquotedMatch = trimmed.match(/content=([^\s/>]+)/i);
  if (unquotedMatch && unquotedMatch[1]) {
    return unquotedMatch[1].trim();
  }

  // Strip wrapping tags, quotes, and whitespace
  return trimmed.replace(/^[<"']+|[>"']+$/g, '').trim();
}
