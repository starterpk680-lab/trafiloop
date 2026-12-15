import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import QRCode from 'qrcode';
import { adminSessionAnyStage } from '@/server/auth/admin';
import { db } from '@/server/db';
import { env } from '@/server/env';
import { startMfaEnrolment } from '@/server/services/admin-auth';
import { adminMfa } from '../auth-actions';
import { AuthForm } from '@/components/auth-form';
import { AdminAuthShell } from '../auth-shell';

export const metadata: Metadata = { title: 'Authenticator code', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function AdminMfaPage() {
  const session = await adminSessionAnyStage();
  if (!session) redirect('/admin/login');
  if (session.mfaPassed) redirect('/admin');

  const codeField = [
    {
      name: 'code',
      label: '6-digit code',
      inputMode: 'numeric' as const,
      autoComplete: 'one-time-code',
    },
  ];

  if (session.user.mfaEnabledAt) {
    return (
      <AdminAuthShell
        title="Enter your code"
        intro="Open your authenticator app and enter the code for Trafiloop."
      >
        <AuthForm action={adminMfa} submit="Sign in" fields={codeField} />
      </AdminAuthShell>
    );
  }

  const { secret, url } = await startMfaEnrolment(db(), session.user, env().APP_SECRET);
  const qr = await QRCode.toDataURL(url, { margin: 1, width: 220 });
  return (
    <AdminAuthShell
      title="Set up two-step sign-in"
      intro="Super Admin accounts need an authenticator app, such as Google Authenticator, Microsoft Authenticator or 1Password. Scan the code, then enter the 6 digits it shows."
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={qr}
        alt="QR code for your authenticator app"
        className="mx-auto size-[220px] rounded-2xl border bg-white p-2 shadow-sm"
      />
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Can&apos;t scan? Enter this key by hand:
        <br />
        <code className="mt-1 inline-block break-all font-mono text-foreground">
          {secret.match(/.{1,4}/g)?.join(' ')}
        </code>
      </p>
      <div className="mt-6">
        <AuthForm action={adminMfa} submit="Turn on and sign in" fields={codeField} />
      </div>
    </AdminAuthShell>
  );
}
