# Trafiloop

A multi-tenant management platform for schools, academies, coaching and training centres. Each institute gets its own address, its own data and its own staff accounts, after a Super Admin approves its registration.

It is built to run on Hostinger's Node.js web app hosting: one Next.js app, a MySQL/MariaDB database, and scheduled work through Hostinger's cron jobs. See [docs/hostinger.md](docs/hostinger.md).

## What it does

- **Registration** at `/register`: institute details, admin account, school address (`<domain>/<slug>`) with a live availability check and suggestions, email verification, rate limits and optional Cloudflare Turnstile.
- **Super Admin console** at `/admin`: two-step sign-in, statistics, applications table with search, filters, sorting, paging and CSV export, application details with approve, reject, request information, notes and history, trials, payments, plans and prices, platform settings, and an audit log.
- **Trial engine**: the trial starts at approval, reminders 3 days and 1 day before the end and on the day, by email and in the app, a configurable grace period, then billing-only access with all data kept.
- **Billing**: plans with monthly and yearly prices per currency, invoices, card payments through Stripe Checkout (webhook-verified), bank transfers confirmed by a Super Admin, manual payments, renewal from the end of the paid period.
- **School workspace** at `<domain>/<slug>`: dashboard with the trial countdown, students and guardians, classes, staff, a fee for every student and a salary for every staff member with dated history and bulk raises, team sign-ins with roles, school settings, billing and invoices.
- **Front page** at `/` describing the platform, with prices read from the database.

Not built yet: attendance, exams and results, timetables, fee collection from parents and receipts, payroll runs, file uploads, PayFast and Safepay, and custom domains per school.

## Layout

| Path              | What it is                                                                         |
| ----------------- | ---------------------------------------------------------------------------------- |
| `apps/web`        | The Next.js 16 app: pages, server actions and API routes (`/api/...`) in one place |
| `packages/db`     | Prisma schema, migrations, seed data and the database client                       |
| `packages/shared` | Status lists, permissions and platform defaults                                    |
| `packages/ui`     | Tailwind 4 design tokens and shadcn-style components                               |
| `packages/config` | Shared TypeScript and ESLint settings                                              |
| `infra/docker`    | Local MariaDB and Mailpit for development only                                     |

## Requirements

- Node 22.12 or newer (`.nvmrc`)
- pnpm 10 (`corepack enable`)
- Docker, for the local MariaDB and Mailpit mail catcher

## First run

```bash
cp .env.example .env
pnpm install
pnpm services:up          # MariaDB on 3306, Mailpit inbox at http://localhost:8025
pnpm db:generate
pnpm db:deploy            # apply migrations
pnpm db:seed              # permissions, plans, reserved school addresses, platform settings
pnpm dev                  # http://localhost:3000
```

Check the app with `curl http://localhost:3000/api/health`.

The seed adds no schools and no users. Every institute comes in through registration.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test                 # needs the database running
pnpm build
pnpm format:check
```

The same checks run on every push and pull request in GitHub Actions, against a real MariaDB.

Run the tests with the same environment as CI:

```bash
export DATABASE_URL=mysql://trafiloop:trafiloop@127.0.0.1:3306/trafiloop
export APP_BASE_DOMAIN=trafiloop.test
export APP_SECRET=local-test-secret-at-least-32-characters
pnpm test
```

### The 17 required scenarios

Each is an automated test against a real database. Test names carry the scenario number.

| #   | Scenario                                          | Test                                                                       |
| --- | ------------------------------------------------- | -------------------------------------------------------------------------- |
| 1   | A school registers and gets a unique address      | `registration.test.ts`: creates everything a school needs                  |
| 2   | It appears in pending applications                | `registration.test.ts`: moves a verified application to the queue          |
| 3   | No access before approval                         | `school-lifecycle.test.ts`: cannot be signed in to before approval         |
| 4   | Super Admin approves                              | `review.test.ts`: approval opens the workspace and starts the trial        |
| 5   | The workspace opens                               | `review.test.ts`, `school-lifecycle.test.ts`: opens to its owner           |
| 6   | The 7-day trial starts at approval                | `review.test.ts`: approval opens the workspace and starts the trial        |
| 7   | Approval email with the sign-in address           | `review.test.ts`: approval opens the workspace and starts the trial        |
| 8   | Similar names cannot get the same address         | `registration.test.ts`, `packages/db` `slugs.test.ts`                      |
| 9   | A rejected school has no access                   | `review.test.ts`: a rejected school gets no access and no trial            |
| 10  | Reminder 3 days before the end                    | `school-lifecycle.test.ts`: reminds three days and one day before          |
| 11  | The trial ends after seven days                   | `school-lifecycle.test.ts`: ends the trial after seven days                |
| 12  | Expired schools keep their data and reach billing | `school-lifecycle.test.ts`: ends the trial after seven days                |
| 13  | Payment restores access                           | `billing.test.ts`: restores full access when an expired school pays        |
| 14  | One school cannot reach another's data            | `school-lifecycle.test.ts`: keeps schools apart; `packages/db` scope tests |
| 15  | Concurrent registrations cannot share an address  | `packages/db` `slugs.test.ts`: gives a slug to exactly one of many         |
| 16  | Duplicate approvals cannot create two trials      | `review.test.ts`: never starts a second trial                              |
| 17  | Job retries do not send duplicates                | `registration.test.ts`, `school-lifecycle.test.ts`                         |

## Database changes

Edit `packages/db/prisma/schema.prisma`, then run `pnpm db:migrate` to create a migration. Rules Prisma cannot express (school address format, one open subscription per institute, lowercase emails) are added by hand to the migration SQL and covered by tests in `packages/db/src/schema.test.ts`.

Money is stored in minor units (`BigInt`, e.g. paisa or cents). Fees and salaries are never overwritten: a raise adds a new dated row, and invoices and payroll use the amount in effect on their date.

## School addresses and data separation

Every school is reached at `<domain>/<slug>`. Slug rules, suggestions and the reserved list are in `packages/shared/src/slugs.ts`. `reserveSlug` in `packages/db` holds a slug safely when several registrations race for it.

School pages and APIs get school data only through `openSchool(slug)` in `apps/web/src/server/schools.ts`. It checks that the school is active and returns a database client from `scopeToTenant`, which limits every query to that school and refuses platform data. Tests in `packages/db/src/tenant-scope.test.ts` check that changing an id cannot reach another school's rows.

## Secrets

Nothing secret goes in this repository. Real values live in `.env` locally and in Hostinger's Environment Variables in production.
