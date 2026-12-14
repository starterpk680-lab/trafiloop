import { COUNTRY_CODES, countryName, LANGUAGES } from '@trafiloop/shared';
import type { Metadata } from 'next';
import { PublicShell } from '@/components/site-chrome';
import { captchaSiteKey } from '@/server/captcha';
import { RegisterForm } from './register-form';

export const metadata: Metadata = {
  title: 'Register your institute',
  description:
    'Apply for a Trafiloop workspace for your school, academy, center or coaching institute.',
};
export const dynamic = 'force-dynamic';

export default function RegisterPage() {
  const countries = COUNTRY_CODES.map((code) => ({ code, name: countryName(code) })).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const currencies = Intl.supportedValuesOf('currency');
  const timeZones = Intl.supportedValuesOf('timeZone');
  const languages = Object.entries(LANGUAGES).map(([code, name]) => ({ code, name }));

  return (
    <PublicShell wide>
      <div className="mx-auto max-w-2xl">
        <p className="text-sm font-medium text-primary">Register your institute</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Apply for your own workspace</h1>
        <p className="mt-3 text-muted-foreground">
          Tell us about your institute and its administrator. We check every application by hand.
          Your 7-day free trial starts on the day we approve it, so you never lose trial days while
          you wait.
        </p>
        <RegisterForm
          countries={countries}
          currencies={currencies}
          timeZones={timeZones}
          languages={languages}
          captchaSiteKey={captchaSiteKey()}
        />
      </div>
    </PublicShell>
  );
}
