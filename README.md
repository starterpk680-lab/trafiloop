# TrafiLoop.org — Enterprise Traffic & Social Engagement Exchange

> **Production-Grade Decentralized Multi-Platform Traffic Engine**  
> Architected with strict neutral semantic design tokens (zero hardcoded visual palettes), 1:1 zero-coin reciprocal loops, escrow-backed credit campaigns, and active tab dwell-time anti-bounce protection across Websites, YouTube, Instagram, and TikTok.

---

## 1. System Architecture Overview

TrafiLoop.org connects creators and website owners to exchange authentic traffic and engagement across **four strictly isolated platform channels**:
1. **Websites** (`Site ↔ Site`)
2. **YouTube** (`YouTube ↔ YouTube`)
3. **Instagram** (`Instagram ↔ Instagram`)
4. **TikTok** (`TikTok ↔ TikTok`)

### Zero Cross-Contamination
Every campaign, queue, and exchange loop is strictly isolated by platform. A website view only satisfies Website reciprocal loops or earns Website campaign payouts. Engagement in one platform never bleeds into another.

---

## 2. Dual-Economy Exchange Engine

### Mode A: 1:1 Reciprocal ("Views-for-Views" — Zero-Coin Exchange)
- **Zero Coin Cost / Zero Coin Reward:** When User A views User B's site or video for the required duration, User A earns a 1:1 reciprocal delivery credit so User B (or another active member in that channel's pool) views User A's active listing. Net wallet coin balance change is `0`.

### Mode B: Credit-Based Campaign Mode (Asymmetric Escrow Economy)
- **Instant On-Demand Volume:** Fund campaigns from your coin wallet.
- **Escrow Locking:** Total campaign cost (`target_quantity * cost_per_action`) is atomically locked in `escrow_balance` via PostgreSQL row locks (`SELECT ... FOR UPDATE`).
- **Incremental Settlement:** Funds release per verified completion to the viewer's wallet, with automatic refunds if paused or cancelled.

---

## 3. Anti-Bounce Dwell-Time Guard & Sequential Action Gating

### HTML5 Page Visibility API & Window Blur Freeze
- The viewer workspace binds strict listeners to `document.hidden`, `visibilitychange`, `window.onblur`, and `window.onfocus`.
- **Instant Timer Freeze:** If a user switches browser tabs, minimizes the window, or clicks away, the countdown timer **immediately freezes** and alerts the user to keep the tab active.

### 5-Second Signed Heartbeats
- The browser transmits signed heartbeats every 5 seconds.
- The backend validates that `server_completed_at - server_started_at >= required_duration` and verifies a cryptographic single-use `session_nonce`.

### Sequential 3-Stage State Machine
1. **`STAGE_1_WATCHING`:** Playback and window focus are tracked for the required duration (`15s`, `30s`, `45s`, `60s`, `120s`, `180s`). Engagement action triggers remain **strictly locked and disabled**.
2. **`STAGE_2_ENGAGE_UNLOCKED`:** The UI smoothly unlocks the Like / Subscribe / Follow action step only after server verification of dwell time.
3. **`STAGE_3_VERIFIED_PAYOUT`:** The backend verifies connected account state before crediting coins.

### Single Active Viewing Session Lock
- PostgreSQL unique index `idx_single_active_session_lock` prevents multi-tab parallel farming. A viewer can run at most one active session.

---

## 4. Anti-Abuse Email Gate & Referral Engine

### Disposable Email Domain Rejection
- Blocks burner domains (e.g., Mailinator, 10MinuteMail, Temp-Mail, GuerrillaMail, Yopmail) via client validation and a PostgreSQL `BEFORE INSERT` trigger referencing `blocked_email_domains`.

### New User Welcome Bonus (+100 Starter Credits)
- 100 free credits unlocked atomically the moment the user verifies a real email address (`email_confirmed_at IS NOT NULL`).

### Two-Stage Verified Referral Engine
- Referral links: `https://trafiloop.org/?ref=<code_or_username>`.
- Referral reward (+50 Credits to both Referrer and Invited User) is released only after the invited user:
  1. Confirms a non-disposable email, **AND**
  2. Completes at least **5 verified exchange views**.

---

## 5. Scam Reporting & Hidden Admin Console (`/sys-admin`)

### Scam Reporting & Auto-Flag Circuit Breaker
- One-click "Report Scam" button inside viewer HUD and campaign cards.
- **Circuit Breaker:** If a campaign receives 3+ unique verified user reports, it automatically moves to `flagged_under_review`.

### Hidden Role-Gated Admin Console (`/sys-admin`)
- Accessible only by users with cryptographically signed `app_metadata.role = 'admin'`. Non-admins receive an authentic `404 Not Found`.
- **Google Search Console Manager:** Paste and save HTML verification meta tags (e.g. `<meta name="google-site-verification" content="..." />`), automatically injected into the public root SSR `<head>`.
- **Google AdSense Monetization Manager:** Configure Publisher ID (`ca-pub-...`), Auto-Ads, head script, master toggle, and non-intrusive placement slots.
- **Escrow Resolution:** One-click ban with automatic escrow refund to creator wallet and trust score penalty.

---

## 6. Technical SEO & Google Sitelinks Architecture

- Canonical root: `https://trafiloop.org/`
- Top-level pillar pages engineered for Google Sitelinks:
  - `/website-traffic-exchange` — Website Traffic Exchange
  - `/youtube-watch-exchange` — YouTube Watch Exchange
  - `/instagram-engagement` — Instagram Post Dwell & Followers
  - `/tiktok-engagement` — TikTok Video Views & Creator Loops
  - `/free-credits` — Free Credits, Daily Streaks & Referrals
- JSON-LD Structured Data: `Organization`, `WebSite` with `SearchAction`, `SoftwareApplication`, and `SiteNavigationElement` / `BreadcrumbList`.
- `sitemap.xml` & `robots.txt` automatically disallowing `/app/`, `/api/`, and `/sys-admin/`.

---

## 7. PostgreSQL Database Schema & Migration

All SQL migration scripts, storage bucket setups, RLS policies, triggers, and atomic `SECURITY DEFINER` RPC functions are located in:
```
supabase/migrations/20261114_init_trafiloop_schema.sql
```

To run against a live Supabase instance:
```bash
supabase db push
# or run the SQL script directly in the Supabase SQL Editor
```

---

## 8. Development & Production Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build production bundle (SSG / SSR)
npm run build

# Start production server
npm run start
```
