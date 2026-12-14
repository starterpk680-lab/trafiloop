import { describe, expect, it } from 'vitest';
import {
  decrypt,
  encrypt,
  hashPassword,
  needsRehash,
  randomToken,
  sha256,
  verifyPassword,
} from './crypto';
import { base32Decode, base32Encode, totpCode, verifyTotp } from './totp';

describe('passwords', () => {
  it('verifies the right password and rejects others', async () => {
    const hash = await hashPassword('correct horse 42');
    expect(hash.startsWith('scrypt$')).toBe(true);
    expect(await verifyPassword('correct horse 42', hash)).toBe(true);
    expect(await verifyPassword('correct horse 43', hash)).toBe(false);
    expect(await verifyPassword('anything', 'garbage')).toBe(false);
    expect(needsRehash(hash)).toBe(false);
  });

  it('salts each hash', async () => {
    expect(await hashPassword('same password 1')).not.toBe(await hashPassword('same password 1'));
  });
});

describe('tokens and encryption', () => {
  it('makes long random tokens and hashes them', () => {
    expect(randomToken()).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(sha256('abc')).toHaveLength(64);
  });

  it('round-trips and refuses a wrong key', () => {
    const sealed = encrypt('secret value', 'k'.repeat(32));
    expect(decrypt(sealed, 'k'.repeat(32))).toBe('secret value');
    expect(() => decrypt(sealed, 'j'.repeat(32))).toThrow();
  });
});

describe('TOTP', () => {
  // RFC 6238 test secret "12345678901234567890" (SHA-1).
  const secret = base32Encode(Buffer.from('12345678901234567890'));

  it('matches the RFC 6238 test vectors', () => {
    expect(totpCode(secret, 59_000, 30, 8)).toBe('94287082');
    expect(totpCode(secret, 1_111_111_109_000, 30, 8)).toBe('07081804');
    expect(totpCode(secret, 20_000_000_000_000, 30, 8)).toBe('65353130');
  });

  it('accepts one step of clock drift and nothing more', () => {
    const now = 1_700_000_000_000;
    expect(verifyTotp(secret, totpCode(secret, now - 30_000), now)).toBe(true);
    expect(verifyTotp(secret, totpCode(secret, now - 90_000), now)).toBe(false);
    expect(verifyTotp(secret, 'abcdef', now)).toBe(false);
  });

  it('round-trips base32', () => {
    expect(base32Decode(base32Encode(Buffer.from('hello world'))).toString()).toBe('hello world');
  });
});
