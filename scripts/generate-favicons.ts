import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const SVG_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4f46e5" />
      <stop offset="50%" stop-color="#6366f1" />
      <stop offset="100%" stop-color="#7c3aed" />
    </linearGradient>
    <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="100%" stop-color="#818cf8" />
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#0f172a" flood-opacity="0.35" />
    </filter>
  </defs>

  <!-- Background rounded squircle -->
  <rect width="512" height="512" rx="112" fill="url(#bgGrad)" />

  <!-- Inner border sheen -->
  <rect x="8" y="8" width="496" height="496" rx="104" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="8" />

  <!-- Globe & Exchange Loop Emblem -->
  <g transform="translate(256, 256)" filter="url(#shadow)">
    <!-- Globe outer circle -->
    <circle r="148" fill="none" stroke="#ffffff" stroke-width="26" stroke-linecap="round" />

    <!-- Equator line -->
    <line x1="-148" y1="0" x2="148" y2="0" stroke="url(#glowGrad)" stroke-width="22" stroke-linecap="round" />

    <!-- Longitude ellipse -->
    <ellipse cx="0" cy="0" rx="72" ry="148" fill="none" stroke="#ffffff" stroke-width="22" stroke-linecap="round" opacity="0.9" />

    <!-- Vertical axis -->
    <line x1="0" y1="-148" x2="0" y2="148" stroke="url(#glowGrad)" stroke-width="20" stroke-linecap="round" />

    <!-- Reciprocal arrow loops -->
    <!-- Top-Right arrow node -->
    <circle cx="106" cy="-106" r="24" fill="#38bdf8" stroke="#ffffff" stroke-width="10" />
    <!-- Bottom-Left arrow node -->
    <circle cx="-106" cy="106" r="24" fill="#38bdf8" stroke="#ffffff" stroke-width="10" />
    <!-- Center pulse core -->
    <circle cx="0" cy="0" r="18" fill="#ffffff" />
  </g>
</svg>`;

const OG_PREVIEW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="ogBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b0f19" />
      <stop offset="50%" stop-color="#111827" />
      <stop offset="100%" stop-color="#1e1b4b" />
    </linearGradient>
    <linearGradient id="textGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#a5b4fc" />
    </linearGradient>
    <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4f46e5" />
      <stop offset="100%" stop-color="#7c3aed" />
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#ogBg)" />

  <!-- Grid decoration lines -->
  <g stroke="rgba(255,255,255,0.04)" stroke-width="2">
    <line x1="0" y1="126" x2="1200" y2="126" />
    <line x1="0" y1="252" x2="1200" y2="252" />
    <line x1="0" y1="378" x2="1200" y2="378" />
    <line x1="0" y1="504" x2="1200" y2="504" />
    <line x1="240" y1="0" x2="240" y2="630" />
    <line x1="480" y1="0" x2="480" y2="630" />
    <line x1="720" y1="0" x2="720" y2="630" />
    <line x1="960" y1="0" x2="960" y2="630" />
  </g>

  <!-- Glow circle in background -->
  <circle cx="1000" cy="315" r="260" fill="#4f46e5" opacity="0.18" filter="blur(60px)" />

  <!-- Logo emblem -->
  <g transform="translate(100, 110)">
    <rect width="90" height="90" rx="22" fill="url(#brandGrad)" />
    <!-- Mini globe inside -->
    <circle cx="45" cy="45" r="28" fill="none" stroke="#ffffff" stroke-width="5" />
    <ellipse cx="45" cy="45" rx="14" ry="28" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.85" />
    <line x1="17" y1="45" x2="73" y2="45" stroke="#38bdf8" stroke-width="4" />
  </g>

  <!-- Brand Title -->
  <text x="210" y="168" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="44" font-weight="900" fill="#ffffff" letter-spacing="-1">
    TrafiLoop<tspan fill="#6366f1">.org</tspan>
  </text>

  <!-- Badge -->
  <g transform="translate(100, 240)">
    <rect width="320" height="38" rx="19" fill="rgba(79, 70, 229, 0.2)" stroke="rgba(99, 102, 241, 0.4)" stroke-width="1.5" />
    <text x="160" y="24" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="800" fill="#a5b4fc" text-anchor="middle" letter-spacing="1">
      100% REAL DWELL-VERIFIED EXCHANGE
    </text>
  </g>

  <!-- Main Headline -->
  <text x="100" y="340" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="52" font-weight="900" fill="url(#textGrad)" letter-spacing="-1.5">
    Organic Website Traffic Exchange
  </text>
  <text x="100" y="405" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="34" font-weight="800" fill="#94a3b8">
    Zero Bots. Anti-Bounce Protection. AdSense Safe.
  </text>

  <!-- Feature Pills -->
  <g transform="translate(100, 480)">
    <!-- Pill 1 -->
    <rect x="0" y="0" width="220" height="50" rx="14" fill="#1e293b" stroke="rgba(255,255,255,0.1)" stroke-width="1.5" />
    <text x="110" y="31" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="800" fill="#e2e8f0" text-anchor="middle">
      15s to 180s Dwell Time
    </text>

    <!-- Pill 2 -->
    <rect x="240" y="0" width="230" height="50" rx="14" fill="#1e293b" stroke="rgba(255,255,255,0.1)" stroke-width="1.5" />
    <text x="355" y="31" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="800" fill="#e2e8f0" text-anchor="middle">
      1:1 Reciprocal Loop
    </text>

    <!-- Pill 3 -->
    <rect x="490" y="0" width="250" height="50" rx="14" fill="rgba(16, 185, 129, 0.15)" stroke="rgba(16, 185, 129, 0.4)" stroke-width="1.5" />
    <text x="615" y="31" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="800" fill="#34d399" text-anchor="middle">
      +100 Free Starter Credits
    </text>
  </g>
</svg>`;

async function generate() {
  const publicDir = path.resolve(process.cwd(), 'public');
  const iconsDir = path.join(publicDir, 'icons');
  fs.mkdirSync(iconsDir, { recursive: true });

  const svgBuffer = Buffer.from(SVG_ICON);

  console.log('Generating branded favicon assets for Google Search and all platforms...');

  // 1. Vector SVG favicon
  fs.writeFileSync(path.join(publicDir, 'favicon.svg'), SVG_ICON);

  // 2. Google Search required multiple: 48x48
  await sharp(svgBuffer)
    .resize(48, 48)
    .png()
    .toFile(path.join(publicDir, 'icon.png'));
  console.log('  ✓ Generated public/icon.png (48x48 Google Search format)');

  // 3. Apple Touch Icon: 180x180
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));
  console.log('  ✓ Generated public/apple-touch-icon.png (180x180)');

  // 4. Android/Chrome Icon: 192x192
  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'icon-192.png'));
  console.log('  ✓ Generated public/icon-192.png (192x192)');

  // 5. PWA Icon: 512x512
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'icon-512.png'));
  console.log('  ✓ Generated public/icon-512.png (512x512)');

  // 6. Schema.org / Organization logo: 512x512
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(iconsDir, 'logo.png'));
  console.log('  ✓ Generated public/icons/logo.png (512x512 Schema.org logo)');

  // 7. Standard favicon.ico (using 48x48 PNG container recognized by modern browsers)
  await sharp(svgBuffer)
    .resize(48, 48)
    .toFormat('png')
    .toFile(path.join(publicDir, 'favicon.ico'));
  console.log('  ✓ Generated public/favicon.ico');

  // Also place in src/app for Next.js App Router default resolution
  fs.copyFileSync(path.join(publicDir, 'favicon.ico'), path.resolve(process.cwd(), 'src/app/favicon.ico'));
  fs.copyFileSync(path.join(publicDir, 'apple-touch-icon.png'), path.resolve(process.cwd(), 'src/app/apple-icon.png'));
  console.log('  ✓ Synced favicon.ico and apple-icon.png to src/app/');

  // 8. OpenGraph social preview image (1200x630)
  const ogBuffer = Buffer.from(OG_PREVIEW_SVG);
  await sharp(ogBuffer)
    .resize(1200, 630)
    .png()
    .toFile(path.join(publicDir, 'og-preview.png'));
  console.log('  ✓ Generated public/og-preview.png (1200x630 OpenGraph card)');

  // 9. Web App Manifest
  const manifest = {
    name: 'TrafiLoop.org',
    short_name: 'TrafiLoop',
    description: 'Real Human Website Traffic Exchange & Dwell-Time Network',
    start_url: '/',
    display: 'standalone',
    background_color: '#0b0f19',
    theme_color: '#4f46e5',
    icons: [
      {
        src: '/icon.png',
        sizes: '48x48',
        type: 'image/png',
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
  fs.writeFileSync(path.join(publicDir, 'site.webmanifest'), JSON.stringify(manifest, null, 2));
  console.log('  ✓ Generated public/site.webmanifest');

  console.log('\nAll favicon and SEO assets successfully generated!');
}

generate().catch((err) => {
  console.error('Failed to generate favicons:', err);
  process.exit(1);
});
