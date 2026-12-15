import { describe, expect, it } from 'vitest';
import { MIGRATIONS } from './generated/migrations.js';
import { applyMigrations } from './migrate.js';

const url = process.env.DATABASE_URL ?? 'mysql://trafiloop:trafiloop@127.0.0.1:3306/trafiloop';

describe('applyMigrations', () => {
  it('embeds every migration in order', () => {
    const names = MIGRATIONS.map((m) => m.name);
    expect(names.length).toBeGreaterThan(0);
    expect([...names].sort()).toEqual(names);
    for (const m of MIGRATIONS) expect(m.checksum).toMatch(/^[0-9a-f]{64}$/);
  });

  it('changes nothing on a database that is already up to date', async () => {
    expect(await applyMigrations(url)).toEqual({ ok: true, applied: [] });
  });
});
