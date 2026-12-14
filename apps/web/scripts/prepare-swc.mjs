// Hostinger's build servers have an older glibc than Next's native compiler
// needs, so Next falls back to its WebAssembly compiler. Next only looks for
// that compiler in <next>/wasm and otherwise downloads it during the build.
// This copies the installed copy there, so the build never depends on that
// download. It does nothing where the copy is already in place.
import { cpSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const nextDir = dirname(require.resolve('next/package.json'));
const target = join(nextDir, 'wasm', '@next', 'swc-wasm-nodejs');

if (!existsSync(target)) {
  const nextRequire = createRequire(join(nextDir, 'package.json'));
  try {
    const source = dirname(nextRequire.resolve('@next/swc-wasm-nodejs/package.json'));
    cpSync(source, target, { recursive: true });
  } catch {
    // Not installed: Next downloads it itself if it needs it.
  }
}
