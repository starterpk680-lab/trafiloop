# Deploying on Hostinger web hosting

The app runs as one Hostinger Node.js web app connected to this GitHub repository, with a MySQL/MariaDB database from hPanel.

## Build settings

| Setting          | Value                  |
| ---------------- | ---------------------- |
| Framework preset | Next.js                |
| Branch           | `main`                 |
| Node version     | 22.x                   |
| Root directory   | `./`                   |
| Package manager  | pnpm                   |
| Build command    | `pnpm build:hostinger` |
| Output directory | `apps/web/.next`       |

The web app builds with webpack (`next build --webpack`), because Hostinger's build servers cannot run Turbopack builds for Next.js 16.3.3 and newer.

`pnpm build:hostinger` builds the site, applies any new database migrations and runs the seed. The seed only adds missing reference data and never changes what a Super Admin has edited, so it is safe on every deploy.

## Environment variables

Set these under the web app's Environment Variables (see `.env.example` for the format):

- `DATABASE_URL`: `mysql://USER:PASSWORD@127.0.0.1:3306/DATABASE`, using the database, user and password from hPanel > Databases. URL-encode special characters in the password.
- `APP_BASE_DOMAIN`: the platform's domain without `https://`.
- `NODE_ENV`: `production`.

Never put these values in the repository.

## What this hosting does not run

Hostinger's Node.js limits page says web hosting plans do not support Redis, inbound WebSockets or long-running background workers, and each request stops after 120 seconds. So:

- Scheduled work (trial reminders, trial expiry, email sending) runs from Hostinger cron jobs that call protected routes under `/api/cron/...`. These arrive with stage 3.
- Live updates use short polling instead of WebSockets.
- Queues are database tables (`email_outbox` and similar) rather than Redis.

Each school is reached at `<domain>/<slug>`, for example `trafiloop.org/green-valley`. No school gets its own subdomain, so no DNS or wildcard setup is needed, and moving the platform to another domain changes nothing for the schools.

## Health check

`GET /api/health` returns `{"status":"ok","checks":{"database":"up"}}`, or status 503 if the database does not answer.
