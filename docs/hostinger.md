# Deploying on Hostinger web hosting

Trafiloop runs as one Hostinger Node.js web app connected to this GitHub repository, with a MySQL/MariaDB database from hPanel. Every school is reached at `https://<domain>/<slug>`, so no subdomains, wildcard DNS or wildcard SSL are needed.

Follow the steps in order the first time. Later deploys only need a push to `main`, or **Redeploy** in hPanel.

## 1. Check that the database is empty

The site creates every table itself, but only in an empty database. Open the database in phpMyAdmin: if it says **No tables found in database**, skip to step 2. If it holds tables from another app, and only then:

1. In hPanel, open **Databases > Management** and click **Enter phpMyAdmin** next to the database.
2. Select the database on the left, then the **Structure** tab.
3. Tick **Check all**, choose **Drop** from the menu below the list, and confirm.

This deletes the old tables and everything in them. It cannot be undone, so export the database first (**Export** tab) if anything in it is worth keeping.

## 2. Create a mailbox for outgoing email

1. In hPanel, open **Emails** and create a mailbox such as `no-reply@<domain>`.
2. Note its password. The SMTP server is `smtp.hostinger.com`, port `465`.

Without SMTP settings the site still works, but emails (verification links, approvals, reminders, invoices) wait in the outbox and are never sent.

## 3. Build settings

In hPanel, open **Websites > the Node.js web app > Settings and redeploy** (or the build settings when creating the app):

| Setting          | Value                  |
| ---------------- | ---------------------- |
| Framework preset | Next.js                |
| Branch           | `main`                 |
| Node version     | 22.x                   |
| Root directory   | `./`                   |
| Package manager  | pnpm                   |
| Build command    | `pnpm build:hostinger` |
| Output directory | `apps/web/.next`       |

`pnpm build:hostinger` builds the site, applies new database migrations and runs the seed. The plain `pnpm run build` does the same database step too (it warns instead of failing if the database can't be reached), and the site applies the same migrations itself each time it starts (and when `/api/health` finds tables missing), so the tables get created even where the build cannot reach the database. The seed only adds missing reference data (permissions, plans, reserved school addresses, platform settings) and never changes what a Super Admin has edited, so it is safe on every deploy.

The site builds with webpack and Next.js's WebAssembly compiler, because Hostinger's build servers run an older system library (glibc 2.28) that the native compiler does not support. Nothing needs to be installed for this.

## 4. Environment variables

Add these under the web app's **Environment Variables**, then redeploy. Never put real values in the repository.

### Required

| Name              | Value                                                                                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `NODE_ENV`        | `production`                                                                                                                                                                   |
| `DATABASE_URL`    | `mysql://USER:PASSWORD@127.0.0.1:3306/DATABASE` with the user, password and database from hPanel > Databases. Encode `@` as `%40`, `#` as `%23`, `/` as `%2F` in the password. |
| `APP_BASE_DOMAIN` | `trafiloop.org` (no `https://`)                                                                                                                                                |
| `APP_SECRET`      | A random value of 64 characters (see below). Keep it forever: changing it breaks every Super Admin's two-step sign-in.                                                         |
| `CRON_SECRET`     | Another random value of at least 24 characters                                                                                                                                 |

To make a random value, run this on any computer with Node.js, or use a password manager's generator:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

If your panel already has the database as `MYSQL_HOST`, `MYSQL_USER`, `MYSQL_PASSWORD` and `MYSQL_DATABASE` (and optionally `MYSQL_PORT`), you can keep those instead of `DATABASE_URL`; the app builds the address from them. Likewise, `NEXT_PUBLIC_SITE_URL` (for example `https://trafiloop.org`) is read as `APP_BASE_DOMAIN` when that is not set. `APP_SECRET` is always needed.

### Email

| Name            | Value                                        |
| --------------- | -------------------------------------------- |
| `SMTP_HOST`     | `smtp.hostinger.com`                         |
| `SMTP_PORT`     | `465`                                        |
| `SMTP_USER`     | The full mailbox address from step 2         |
| `SMTP_PASSWORD` | The mailbox password                         |
| `MAIL_FROM`     | `Trafiloop <no-reply@trafiloop.org>`         |
| `SUPPORT_EMAIL` | The address schools should write to for help |

### First Super Admin (remove after use)

| Name                | Value                                    |
| ------------------- | ---------------------------------------- |
| `ADMIN_SETUP_TOKEN` | A random value of at least 24 characters |

### Optional

| Name                                         | What it turns on                                                                                          |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile on the registration form. Without them, registration relies on rate limits only.     |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Card payments through Stripe Checkout. See step 8.                                                        |
| `BANK_TRANSFER_INSTRUCTIONS`                 | Bank transfer as a way to pay. Write the account details schools should pay into; use `\n` for new lines. |

If neither Stripe nor bank transfer is set, schools can choose a plan but have no way to pay, and a Super Admin can only record payments by hand on the Payments page.

## 5. Deploy and check

1. Click **Deploy** (or **Redeploy**). The build takes a few minutes.
2. Open `https://trafiloop.org/api/health`. It should show `{"status":"ok","checks":{"database":"up"}}`.
3. Open `https://trafiloop.org`. The front page should load.

If the build fails, the log names the step. A failure in `prisma migrate deploy` usually means `DATABASE_URL` is wrong or the database still has the old tables.

### When pages show "This page could not open"

Open `https://trafiloop.org/api/health`. It names any setting that is missing or wrong (never its value) and says why the database cannot be used:

| What it says                    | What to do                                                                                                                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `missingOrInvalid: [...]`       | Add or correct those environment variables, then redeploy.                                                                                                                                 |
| access denied                   | The user or password in `DATABASE_URL` is wrong. Copy them again from hPanel > Databases, and encode special characters in the password.                                                   |
| the database ... does not exist | The database name in `DATABASE_URL` is wrong.                                                                                                                                              |
| nothing answers at the host     | Use `127.0.0.1` (or the host hPanel shows) and port `3306`.                                                                                                                                |
| mail is down                    | `/api/health` names the cause. For Hostinger email use `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`, the full mailbox address as `SMTP_USER` and its password as `SMTP_PASSWORD`.       |
| tables are missing              | Open `/api/health` once more: it tries to create them and then names the reason, such as a database user without permission to create tables (give it all privileges under **Databases**). |

The site reads its settings from the web app's Environment Variables, and also from a `.env` file at the repository root on the server, which is where Hostinger writes them.

## 6. Cron job for reminders, trial expiry and email

Hostinger web hosting has no background workers, so scheduled work runs from a cron job that calls the site.

1. In hPanel, open **Advanced > Cron Jobs**.
2. Choose **Custom** and enter this command, with your `CRON_SECRET`:

   ```bash
   wget -qO- "https://trafiloop.org/api/cron?key=YOUR_CRON_SECRET" > /dev/null
   ```

3. Set it to run every 5 minutes (`*/5 * * * *`).

Emails such as the verification link go out right after the page that asks for them, without waiting for this job. Each run sends any email still waiting (for example after a mail server outage), sends trial reminders (3 days and 1 day before the end, and on the day), ends trials and paid periods, applies the grace period, sends renewal reminders and removes unverified registrations after their deadline. Every step is safe to repeat, so an overlapping or retried run never sends anything twice.

## 7. Create the first Super Admin

1. Open `https://trafiloop.org/admin/setup`.
2. Enter the `ADMIN_SETUP_TOKEN` value, your name, email and a strong password.
3. You are sent to the sign-in page. Sign in, then scan the QR code with an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password or similar) and enter its code. From then on every admin sign-in asks for a code.
4. Remove `ADMIN_SETUP_TOKEN` from the environment variables and redeploy. The setup page also closes by itself once an admin exists.

Sign in later at `https://trafiloop.org/admin/login`.

## 8. Set plan prices and payment options

1. In the admin console, open **Settings**. Plans (Starter, Professional, Enterprise, Custom) exist with limits but **no prices**. Add a monthly and a yearly price for each plan in each currency you accept, for example PKR and USD. A school can only pay for a plan that has a price in its own currency.
2. On the same page, check the trial length (7 days by default) and whether a grace period applies after a plan or trial ends.
3. For card payments, in the Stripe dashboard:
   - copy the secret key into `STRIPE_SECRET_KEY`;
   - add a webhook endpoint `https://trafiloop.org/api/webhooks/stripe` for the events `checkout.session.completed` and `checkout.session.async_payment_succeeded`, and copy its signing secret into `STRIPE_WEBHOOK_SECRET`;
   - redeploy.
4. Bank transfers that schools report appear on the **Payments** page, where an admin confirms or rejects each one. Confirming restores the school's access at once.

## 9. Try the whole flow

1. Register a test institute at `https://trafiloop.org/register` with a mailbox you can read.
2. Open the verification link from the email.
3. In the admin console, open the application and approve it. The 7-day trial starts at that moment.
4. Sign in at `https://trafiloop.org/<slug>/login`, add a student with a fee, a staff member with a salary, and invite a team member.
5. Suspend the test institute from its page in the admin console when done.

## What this hosting does not run

Hostinger's web hosting plans do not run Redis, inbound WebSockets or long-running background workers, and each request stops after 120 seconds. So:

- Scheduled work runs through the cron job in step 6, and the email queue and job state are database tables.
- Screens refresh on navigation instead of over WebSockets.
- Uploaded files are not stored yet. When documents are added, they will need S3-compatible storage such as Cloudflare R2.

If the platform later moves to a Hostinger VPS, the same code runs there: set the same environment variables, run `pnpm build:hostinger` and `pnpm start`, and keep the same cron job.
