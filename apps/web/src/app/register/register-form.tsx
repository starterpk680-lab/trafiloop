'use client';

import {
  INSTITUTE_TYPES,
  REGISTRATION_STEPS,
  registrationSchema,
  slugify,
  type RegistrationInput,
} from '@trafiloop/shared';
import { Alert } from '@trafiloop/ui/components/alert';
import { Button } from '@trafiloop/ui/components/button';
import { Input, Label, Select } from '@trafiloop/ui/components/input';
import { Check, Loader2, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type ReactNode,
} from 'react';
import { submitRegistration } from './actions';

type Option = { code: string; name: string };
type Props = {
  countries: Option[];
  currencies: string[];
  timeZones: string[];
  languages: Option[];
  captchaSiteKey: string | null;
};
type Values = Record<keyof RegistrationInput, string | boolean>;
type Errors = Partial<Record<keyof RegistrationInput, string>>;
type Step = keyof typeof REGISTRATION_STEPS;

const noSubscribe = () => () => {};

const STEPS: { key: Step; title: string }[] = [
  { key: 'school', title: 'Institute' },
  { key: 'admin', title: 'Administrator' },
  { key: 'workspace', title: 'Workspace' },
  { key: 'confirm', title: 'Review' },
];

const TYPE_LABELS: Record<(typeof INSTITUTE_TYPES)[number], string> = {
  school: 'School',
  academy: 'Academy',
  center: 'Learning center',
  coaching: 'Coaching institute',
};

const initial: Values = {
  schoolName: '',
  displayName: '',
  type: 'school',
  registrationNumber: '',
  country: '',
  stateProvince: '',
  city: '',
  addressLine: '',
  postalCode: '',
  schoolPhone: '',
  schoolEmail: '',
  website: '',
  adminName: '',
  adminEmail: '',
  adminMobile: '',
  designation: '',
  password: '',
  confirmPassword: '',
  slug: '',
  studentCount: '',
  campusCount: '1',
  language: 'en',
  currency: 'USD',
  timezone: 'UTC',
  acceptTerms: false,
  acceptPrivacy: false,
};

type SlugState =
  | { state: 'idle' | 'checking' }
  | { state: 'free'; slug: string }
  | { state: 'taken'; message: string; suggestions: string[] };

declare global {
  interface Window {
    onTurnstileToken?: (token: string) => void;
  }
}

export function RegisterForm({
  countries,
  currencies,
  timeZones,
  languages,
  captchaSiteKey,
}: Props) {
  const router = useRouter();
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [slugEdited, setSlugEdited] = useState(false);
  const [slugState, scheduleSlugCheck] = useSlugCheck();
  const [captchaToken, setCaptchaToken] = useState<string>();
  const [pending, startTransition] = useTransition();
  const honeypot = useRef<HTMLInputElement>(null);
  const formTop = useRef<HTMLDivElement>(null);

  const origin = useSyncExternalStore(
    noSubscribe,
    () => window.location.origin,
    () => '',
  );
  useEffect(() => {
    window.onTurnstileToken = setCaptchaToken;
    return () => {
      delete window.onTurnstileToken;
    };
  }, []);

  const set = (key: keyof RegistrationInput, value: string | boolean) => {
    const next = { ...values, [key]: value };
    if (key === 'displayName' && !slugEdited) next.slug = slugify(String(value));
    if (next.slug !== values.slug)
      scheduleSlugCheck(String(next.slug), String(next.displayName), String(next.city));
    setValues(next);
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const slug = String(values.slug);

  const validateStep = (index: number): boolean => {
    const fields = REGISTRATION_STEPS[STEPS[index]!.key] as readonly (keyof RegistrationInput)[];
    const result = registrationSchema.safeParse(values);
    const found: Errors = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof RegistrationInput;
        if (fields.includes(key) && !found[key]) found[key] = issue.message;
      }
    }
    if (
      STEPS[index]!.key === 'admin' &&
      values.password !== values.confirmPassword &&
      !found.confirmPassword
    ) {
      found.confirmPassword = 'The passwords do not match';
    }
    if (STEPS[index]!.key === 'workspace' && slugState.state === 'taken' && !found.slug) {
      found.slug = slugState.message;
    }
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const goTo = (index: number) => {
    if (STEPS[index]?.key === 'workspace' && values.timezone === 'UTC') {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (zone && timeZones.includes(zone)) setValues((v) => ({ ...v, timezone: zone }));
    }
    setStep(index);
    setMessage(null);
    formTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const next = () => {
    if (validateStep(step)) goTo(step + 1);
  };

  const submit = () => {
    for (let i = 0; i < STEPS.length; i++) {
      if (!validateStep(i)) {
        goTo(i);
        return;
      }
    }
    if (captchaSiteKey && !captchaToken) {
      setMessage('Please complete the security check.');
      return;
    }
    startTransition(async () => {
      const result = await submitRegistration({
        ...(values as unknown as RegistrationInput),
        captchaToken,
        companyFax: honeypot.current?.value,
      });
      if (result.ok) {
        router.push(`/register/success?email=${encodeURIComponent(result.email)}`);
        return;
      }
      setMessage(result.message);
      if (result.fieldErrors) {
        setErrors(result.fieldErrors);
        const first = STEPS.findIndex(({ key }) =>
          (REGISTRATION_STEPS[key] as readonly string[]).some(
            (f) => result.fieldErrors?.[f as keyof Errors],
          ),
        );
        if (first >= 0) goTo(first);
      }
    });
  };

  const field = (key: keyof RegistrationInput) => ({
    value: String(values[key]),
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
    'aria-invalid': errors[key] ? true : undefined,
  });

  const current = STEPS[step]!.key;
  const host = origin.replace(/^https?:\/\//, '');

  return (
    <div ref={formTop} className="mt-10 scroll-mt-24">
      <ol className="grid grid-cols-4 gap-2" aria-label="Registration steps">
        {STEPS.map(({ title }, index) => (
          <li key={title}>
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${index <= step ? 'bg-gradient-to-r from-brand-blue to-brand-purple' : 'bg-slate-200'}`}
              aria-hidden
            />
            <p
              className={`mt-2 text-xs font-medium ${index === step ? 'text-foreground' : 'text-muted-foreground'}`}
              aria-current={index === step ? 'step' : undefined}
            >
              {index + 1}. {title}
            </p>
          </li>
        ))}
      </ol>

      <form
        className="mt-8 space-y-6 rounded-3xl border border-white/70 bg-white/85 p-6 shadow-[0_24px_60px_-28px_rgb(15_23_42/0.35)] ring-1 ring-slate-900/5 backdrop-blur-xl sm:p-9"
        onSubmit={(e) => {
          e.preventDefault();
          if (step < STEPS.length - 1) next();
          else submit();
        }}
        noValidate
      >
        {/* Hidden from people; left empty by anyone filling the form by hand. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
          <label>
            Company fax
            <input ref={honeypot} tabIndex={-1} autoComplete="off" name="company_fax" />
          </label>
        </div>

        {current === 'school' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Registered name of the institute" error={errors.schoolName} wide>
              <Input
                {...field('schoolName')}
                autoComplete="organization"
                placeholder="Green Valley Public School"
              />
            </Field>
            <Field
              label="Name shown in your workspace"
              error={errors.displayName}
              hint="Usually shorter, like Green Valley"
            >
              <Input {...field('displayName')} placeholder="Green Valley" />
            </Field>
            <Field label="Type of institute" error={errors.type}>
              <Select {...field('type')}>
                {INSTITUTE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {TYPE_LABELS[type]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label="Registration or license number"
              error={errors.registrationNumber}
              hint="Optional"
            >
              <Input {...field('registrationNumber')} />
            </Field>
            <Field label="Country" error={errors.country}>
              <Select {...field('country')} autoComplete="country">
                <option value="">Choose a country</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="State or province" error={errors.stateProvince}>
              <Input {...field('stateProvince')} autoComplete="address-level1" />
            </Field>
            <Field label="City" error={errors.city}>
              <Input {...field('city')} autoComplete="address-level2" />
            </Field>
            <Field label="Street address" error={errors.addressLine} wide>
              <Input {...field('addressLine')} autoComplete="street-address" />
            </Field>
            <Field label="Postal code" error={errors.postalCode} hint="Optional">
              <Input {...field('postalCode')} autoComplete="postal-code" />
            </Field>
            <Field label="Institute phone" error={errors.schoolPhone}>
              <Input {...field('schoolPhone')} type="tel" placeholder="+92 42 1234 5678" />
            </Field>
            <Field label="Institute email" error={errors.schoolEmail}>
              <Input {...field('schoolEmail')} type="email" placeholder="office@school.edu" />
            </Field>
            <Field label="Website" error={errors.website} hint="Optional">
              <Input {...field('website')} type="url" placeholder="https://" />
            </Field>
          </div>
        )}

        {current === 'admin' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <p className="text-sm text-muted-foreground sm:col-span-2">
              This person becomes the workspace owner and signs in first. We send the verification
              link to this email.
            </p>
            <Field label="Full name" error={errors.adminName}>
              <Input {...field('adminName')} autoComplete="name" />
            </Field>
            <Field
              label="Designation"
              error={errors.designation}
              hint="For example Principal or Director"
            >
              <Input {...field('designation')} autoComplete="organization-title" />
            </Field>
            <Field label="Email" error={errors.adminEmail}>
              <Input {...field('adminEmail')} type="email" autoComplete="email" />
            </Field>
            <Field label="Mobile number" error={errors.adminMobile}>
              <Input {...field('adminMobile')} type="tel" autoComplete="tel" />
            </Field>
            <Field
              label="Password"
              error={errors.password}
              hint="At least 10 characters, with letters and a digit"
            >
              <Input {...field('password')} type="password" autoComplete="new-password" />
            </Field>
            <Field label="Confirm password" error={errors.confirmPassword}>
              <Input {...field('confirmPassword')} type="password" autoComplete="new-password" />
            </Field>
          </div>
        )}

        {current === 'workspace' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Your workspace address" error={errors.slug} wide>
              <div className="flex items-stretch overflow-hidden rounded-xl border border-input bg-card shadow-xs transition-all hover:border-primary/40 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
                <span className="flex items-center border-r border-input bg-slate-soft px-3 text-sm text-muted-foreground">
                  {host || 'trafiloop'}/
                </span>
                <input
                  className="h-11 min-w-0 flex-1 bg-card px-3 text-sm outline-none"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                  }}
                  aria-invalid={errors.slug ? true : undefined}
                  aria-describedby="slug-status"
                  spellCheck={false}
                  autoCapitalize="off"
                />
              </div>
              <SlugStatus
                state={slugState}
                onPick={(s) => {
                  setSlugEdited(true);
                  set('slug', s);
                }}
              />
            </Field>
            <Field
              label="Number of students"
              error={errors.studentCount}
              hint="An estimate is fine"
            >
              <Input {...field('studentCount')} type="number" min={1} inputMode="numeric" />
            </Field>
            <Field label="Number of campuses or branches" error={errors.campusCount}>
              <Input {...field('campusCount')} type="number" min={1} inputMode="numeric" />
            </Field>
            <Field label="Language" error={errors.language}>
              <Select {...field('language')}>
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Currency for fees and salaries" error={errors.currency}>
              <Select {...field('currency')}>
                {currencies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Time zone" error={errors.timezone} wide>
              <Select {...field('timezone')}>
                {timeZones.map((z) => (
                  <option key={z} value={z}>
                    {z.replaceAll('_', ' ')}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}

        {current === 'confirm' && (
          <div className="space-y-6">
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <Summary
                label="Institute"
                value={`${values.schoolName} (${TYPE_LABELS[values.type as keyof typeof TYPE_LABELS]})`}
              />
              <Summary
                label="City"
                value={`${values.city}, ${countries.find((c) => c.code === values.country)?.name ?? ''}`}
              />
              <Summary label="Administrator" value={`${values.adminName}, ${values.designation}`} />
              <Summary label="Administrator email" value={String(values.adminEmail)} />
              <Summary label="Workspace address" value={`${host}/${slug}`} />
              <Summary label="Students" value={String(values.studentCount)} />
            </dl>
            <div className="space-y-3">
              <Checkbox
                checked={values.acceptTerms === true}
                onChange={(v) => set('acceptTerms', v)}
                error={errors.acceptTerms}
              >
                I accept the{' '}
                <Link
                  href="/terms"
                  target="_blank"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  terms and conditions
                </Link>
              </Checkbox>
              <Checkbox
                checked={values.acceptPrivacy === true}
                onChange={(v) => set('acceptPrivacy', v)}
                error={errors.acceptPrivacy}
              >
                I accept the{' '}
                <Link
                  href="/privacy"
                  target="_blank"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  privacy policy
                </Link>
              </Checkbox>
            </div>
            {captchaSiteKey && (
              <>
                <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
                <div
                  className="cf-turnstile"
                  data-sitekey={captchaSiteKey}
                  data-callback="onTurnstileToken"
                />
              </>
            )}
            <p className="text-sm text-muted-foreground">
              Next, we email a verification link to the administrator. After you confirm it, our
              team reviews the application, usually within one working day.
            </p>
          </div>
        )}

        {message && <Alert tone="danger">{message}</Alert>}

        <div className="flex items-center justify-between gap-3 border-t pt-6">
          {step > 0 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => goTo(step - 1)}
              disabled={pending}
            >
              Back
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            {step < STEPS.length - 1 ? 'Continue' : 'Submit application'}
          </Button>
        </div>
      </form>
    </div>
  );
}

/** Live check of the chosen address, half a second after typing stops. */
function useSlugCheck(): [SlugState, (slug: string, name: string, city: string) => void] {
  const [slugState, setSlugState] = useState<SlugState>({ state: 'idle' });
  const checkTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const checkAbort = useRef<AbortController>(undefined);
  const scheduleSlugCheck = (slug: string, name: string, city: string) => {
    clearTimeout(checkTimer.current);
    checkAbort.current?.abort();
    if (slug.length < 3) {
      setSlugState({ state: 'idle' });
      return;
    }
    setSlugState({ state: 'checking' });
    const controller = new AbortController();
    checkAbort.current = controller;
    checkTimer.current = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ slug, name, city });
        const response = await fetch(`/api/slugs/availability?${params}`, {
          signal: controller.signal,
        });
        const body = (await response.json()) as {
          available?: boolean;
          slug?: string;
          message?: string;
          error?: string;
          suggestions?: string[];
        };
        if (body.available && body.slug) setSlugState({ state: 'free', slug: body.slug });
        else
          setSlugState({
            state: 'taken',
            message: body.message ?? body.error ?? 'This address is not available.',
            suggestions: body.suggestions ?? [],
          });
      } catch {
        if (!controller.signal.aborted) setSlugState({ state: 'idle' });
      }
    }, 500);
  };

  return [slugState, scheduleSlugCheck];
}

function Field({
  label,
  error,
  hint,
  wide,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`space-y-2 ${wide ? 'sm:col-span-2' : ''}`}>
      <label className="block space-y-2">
        <Label as="span">{label}</Label>
        {children}
      </label>
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function SlugStatus({ state, onPick }: { state: SlugState; onPick: (slug: string) => void }) {
  return (
    <div id="slug-status" aria-live="polite" className="text-xs">
      {state.state === 'checking' && (
        <p className="flex items-center gap-1 text-muted-foreground">
          <Loader2 className="size-3 animate-spin" aria-hidden /> Checking…
        </p>
      )}
      {state.state === 'free' && (
        <p className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
          <Check className="size-3" aria-hidden /> This address is free.
        </p>
      )}
      {state.state === 'taken' && (
        <div className="space-y-2">
          <p className="flex items-center gap-1 text-destructive">
            <X className="size-3" aria-hidden /> {state.message}
          </p>
          {state.suggestions.length > 0 && (
            <p className="flex flex-wrap items-center gap-2 text-muted-foreground">
              Free:
              {state.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onPick(s)}
                  className="rounded-full border px-2 py-0.5 text-foreground hover:bg-accent"
                >
                  {s}
                </button>
              ))}
            </p>
          )}
        </div>
      )}
      {state.state === 'idle' && (
        <p className="text-muted-foreground">
          Lowercase letters, numbers and dashes. You can change it before you submit.
        </p>
      )}
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium break-words">{value}</dd>
    </div>
  );
}

function Checkbox({
  checked,
  onChange,
  error,
  children,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="mt-0.5 size-4 accent-[var(--primary)]"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined}
        />
        <span>{children}</span>
      </label>
      {error && <p className="mt-1 pl-7 text-xs text-destructive">{error}</p>}
    </div>
  );
}
