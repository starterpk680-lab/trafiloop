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
        <p className="reveal inline-flex items-center gap-2 rounded-full border border-brand-blue/20 bg-brand-blue/5 px-3 py-1 text-[11px] font-semibold tracking-widest text-brand-blue uppercase">
          <span className="pulse-dot size-1.5 rounded-full bg-brand-blue" aria-hidden />
          Register your institute
        </p>
        <h1 className="reveal mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Apply for your <span className="text-gradient">own workspace</span>
        </h1>
        <p className="reveal mt-4 text-lg leading-relaxed text-slate-600">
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
