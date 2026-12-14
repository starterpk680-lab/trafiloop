import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  BellRing,
  Building2,
  CalendarClock,
  Check,
  ClipboardCheck,
  CreditCard,
  Fingerprint,
  Globe2,
  GraduationCap,
  History,
  KeyRound,
  Landmark,
  Layers,
  LineChart,
  Link2,
  Lock,
  MailCheck,
  School,
  ScrollText,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCog,
  Users,
  Wallet,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { formatMoney } from '@trafiloop/shared';
import { SiteFooter, SiteHeader } from '@/components/site-chrome';
import { db } from '@/server/db';
import { FadeIn } from './fade-in';

export const metadata: Metadata = {
  title: 'Trafiloop · School management for schools, academies, centers and coaching institutes',
  description:
    'Run admissions, per-student fees, staff salaries and billing for your institute in one secure workspace with its own web address. Seven days free from approval.',
};
export const dynamic = 'force-dynamic';

const institutes = [
  {
    icon: School,
    name: 'Schools',
    body: 'Primary, secondary and high schools with many classes and sections. Keep every student, guardian and fee in one place, organised by class, and give each staff member the access their role needs.',
  },
  {
    icon: GraduationCap,
    name: 'Academies',
    body: 'Subject academies and evening programmes where every learner joins on different terms. Set each student’s fee on its own, and change it when they move to a new course or batch.',
  },
  {
    icon: Building2,
    name: 'Centers',
    body: 'Language, skills, computer and Quran centers that admit all year round. Add a student the day they join, start their fee from that date, and see who is active, withdrawn or finished.',
  },
  {
    icon: Landmark,
    name: 'Coaching institutes',
    body: 'Test preparation and tuition institutes with discounts, scholarships and mid-year changes. Every fee and every teacher’s pay is kept with the date it changed and the reason why.',
  },
];

const features = [
  {
    icon: Wallet,
    title: 'A fee for every student',
    body: 'Fifty students in one class can each pay a different amount. Set a monthly, quarterly, half-yearly, yearly or one-time fee per student, in your own currency.',
  },
  {
    icon: History,
    title: 'Fee and salary history',
    body: 'A change never overwrites the past. Each new amount is saved with the date it starts and a reason, so you can always see what applied, and when.',
  },
  {
    icon: TrendingUp,
    title: 'Raises in one step',
    body: 'Raise fees for a whole class, or salaries for a whole department, by a percentage or a fixed amount from a chosen date. Running it twice by mistake changes nothing.',
  },
  {
    icon: Users,
    title: 'Students and guardians',
    body: 'Admission numbers, classes, guardian contacts, dates of birth and notes. Search, filter by class or status, and keep withdrawn and graduated students on record.',
  },
  {
    icon: UserCog,
    title: 'Staff and salaries',
    body: 'Employee numbers, designations, departments and joining dates, with a salary for each person that you can change on any date without losing the old one.',
  },
  {
    icon: KeyRound,
    title: 'Roles and permissions',
    body: 'Owner, admin, accountant and teacher roles come ready to use. A teacher can look up students; only the people you choose can see fees or change salaries.',
  },
  {
    icon: Link2,
    title: 'Your own web address',
    body: 'Your institute gets a clear address such as trafiloop.org/your-school. Staff sign in there, and nobody else’s data can be reached from it.',
  },
  {
    icon: BellRing,
    title: 'Reminders that arrive once',
    body: 'Trial, renewal and payment messages go out by email and inside the app, at the right time and never twice, even if the server retries.',
  },
  {
    icon: CreditCard,
    title: 'Simple billing',
    body: 'Pay for your plan by card or by bank transfer. Access is restored the moment a payment is confirmed, and every invoice stays in your billing history.',
  },
];

const steps = [
  {
    icon: ClipboardCheck,
    title: 'Register your institute',
    body: 'Tell us your institute’s name, type, country, time zone and currency, and choose your web address. It takes about five minutes.',
  },
  {
    icon: MailCheck,
    title: 'Confirm your email',
    body: 'We send a link to the address you gave. Confirming it proves the account is yours and sends your application for review.',
  },
  {
    icon: BadgeCheck,
    title: 'We review and approve',
    body: 'Our team checks every new institute by hand. If we need anything else, we ask by email. You hear from us as soon as it is decided.',
  },
  {
    icon: CalendarClock,
    title: 'Seven days free, then choose a plan',
    body: 'Your free trial starts at approval, not at sign-up, so you get every day of it. Choose a plan whenever you are ready.',
  },
];

const security = [
  {
    icon: Layers,
    title: 'Each institute kept apart',
    body: 'Every record belongs to one institute, and the server adds that boundary to every query. Changing a record id or the address cannot reach another institute.',
  },
  {
    icon: Lock,
    title: 'Passwords stored safely',
    body: 'Passwords are stored only as salted, slow hashes. Repeated wrong attempts lock the account for a while, and sign-in forms are rate limited.',
  },
  {
    icon: Fingerprint,
    title: 'Two-step sign-in for our team',
    body: 'Everyone on the Trafiloop team who can approve institutes signs in with a password and a code from an authenticator app.',
  },
  {
    icon: ScrollText,
    title: 'A record of every change',
    body: 'Approvals, fee changes, salary changes, sign-ins and payments are written to an audit history that shows who did what, and when.',
  },
  {
    icon: ShieldCheck,
    title: 'Payments you can trust',
    body: 'Card payments happen on Stripe’s own page; we never see your card number. Payment notices are checked with a secret signature before we act on them.',
  },
  {
    icon: Banknote,
    title: 'Your data is kept',
    body: 'If a trial or plan ends, nothing is deleted. Your institute sees the billing page until a payment is confirmed, then everything is back as it was.',
  },
];

const faqs = [
  {
    q: 'Who is Trafiloop for?',
    a: 'Any institute that teaches: schools, academies, training and language centers, and coaching or tuition institutes, in any country. You choose your currency and time zone when you register.',
  },
  {
    q: 'When does my free trial start?',
    a: 'When our team approves your institute, not when you fill in the form. You get the full seven days to try everything, and we remind you three days and one day before it ends.',
  },
  {
    q: 'Can every student have a different fee?',
    a: 'Yes. Each student has their own fee and billing frequency. You can change one student’s fee from any date, or raise a whole class at once, and the earlier amounts stay in that student’s history.',
  },
  {
    q: 'What happens to my data if the trial ends?',
    a: 'It stays exactly as you left it. Until you choose a plan, your institute can only open the billing page. As soon as a payment is confirmed, full access returns.',
  },
  {
    q: 'How do I pay?',
    a: 'By card through Stripe, or by bank transfer where it is offered. For a bank transfer you tell us your bank’s reference, and we confirm it and restore access.',
  },
  {
    q: 'Can my staff have their own sign-in?',
    a: 'Yes. Each person signs in with their own email and password at your institute’s address, and sees only what their role allows.',
  },
  {
    q: 'Why does a person review my registration?',
    a: 'It keeps fake and duplicate institutes off the platform, and it means every institute on Trafiloop has been seen by a real person before its trial begins.',
  },
  {
    q: 'Can I move to a bigger plan later?',
    a: 'Yes. Choose another plan on your billing page at any time. If you are already paid up, the new period starts when the current one ends.',
  },
];

interface PlanRow {
  id: string;
  name: string;
  description: string | null;
  studentLimit: number | null;
  staffLimit: number | null;
  prices: { currency: string; interval: 'monthly' | 'yearly'; amountMinor: bigint }[];
}

async function loadPlans(): Promise<PlanRow[]> {
  try {
    return await db().subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: {
        id: true,
        name: true,
        description: true,
        studentLimit: true,
        staffLimit: true,
        prices: {
          where: { isActive: true },
          orderBy: [{ currency: 'asc' }, { interval: 'asc' }],
          select: { currency: true, interval: true, amountMinor: true },
        },
      },
    });
  } catch (error) {
    console.error('Could not load plans for the home page', error);
    return [];
  }
}

function limit(value: number | null, noun: string) {
  return value === null ? `Unlimited ${noun}` : `Up to ${value.toLocaleString('en')} ${noun}`;
}

export default async function HomePage() {
  const plans = await loadPlans();
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <Institutes />
        <Features />
        <FeeStory />
        <HowItWorks />
        <Pricing plans={plans} />
        <Security />
        <International />
        <Faq />
        <ClosingCall />
      </main>
      <SiteFooter />
    </div>
  );
}

function SectionIntro({
  id,
  kicker,
  title,
  children,
}: {
  id?: string;
  kicker: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div id={id} className="mx-auto max-w-3xl scroll-mt-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">{kicker}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      {children && <p className="mt-4 text-lg text-muted-foreground text-pretty">{children}</p>}
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_50%_-10%,color-mix(in_oklab,var(--color-primary)_18%,transparent),transparent)]"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
        <FadeIn>
          <p className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles aria-hidden className="size-3.5 text-primary" />
            For schools, academies, centers and coaching institutes
          </p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Run your whole institute from one calm, secure workspace
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground text-pretty">
            Trafiloop keeps your students, guardians, staff, fees and salaries in one place, with
            your own web address. Give every student their own fee, change pay on any date without
            losing the history, and let each person on your team see only what they need.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              Start your free trial
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link
              href="/#how-it-works"
              className="rounded-md border bg-background px-5 py-3 font-medium hover:bg-accent"
            >
              See how it works
            </Link>
          </div>
          <ul className="mt-8 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            {[
              'Seven days free, counted from approval',
              'No card needed to register',
              'Any currency and any time zone',
              'Your data is kept if a plan ends',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check aria-hidden className="size-4 text-primary" />
                {item}
              </li>
            ))}
          </ul>
        </FadeIn>
        <FadeIn delay={0.15}>
          <ProductPreview />
        </FadeIn>
      </div>
    </section>
  );
}

/** A drawing of the student page, with clearly made-up example entries. */
function ProductPreview() {
  const rows = [
    { name: 'Student A', fee: '4,500 per month' },
    { name: 'Student B', fee: '3,800 per month' },
    { name: 'Student C', fee: '5,200 per month' },
    { name: 'Student D', fee: '2,000 per month' },
  ];
  return (
    <figure className="rounded-2xl border bg-card p-2 shadow-xl shadow-primary/5">
      <div className="rounded-xl border bg-background">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="text-sm font-semibold">Students · Grade 7</span>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            Each fee set per student
          </span>
        </div>
        <ul className="divide-y text-sm">
          {rows.map((r) => (
            <li key={r.name} className="flex items-center justify-between px-4 py-3">
              <span className="font-medium">{r.name}</span>
              <span className="tabular-nums">{r.fee}</span>
            </li>
          ))}
        </ul>
        <div className="border-t bg-muted/40 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Fee history · Student A
          </p>
          <ol className="mt-2 space-y-1.5 text-sm">
            <li className="flex justify-between gap-4">
              <span>From 1 April · yearly increase</span>
              <span className="font-medium tabular-nums">4,500</span>
            </li>
            <li className="flex justify-between gap-4 text-muted-foreground">
              <span>From admission · fee at admission</span>
              <span className="tabular-nums line-through">4,000</span>
            </li>
          </ol>
        </div>
      </div>
      <figcaption className="px-3 pt-2 pb-1 text-xs text-muted-foreground">
        An illustration with example entries, not real students.
      </figcaption>
    </figure>
  );
}

function Institutes() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <SectionIntro kicker="Who it is for" title="Made for every kind of institute that teaches">
        Whether you run a large school or a small coaching center, Trafiloop fits the way you
        already work, and grows with you.
      </SectionIntro>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {institutes.map(({ icon: Icon, name, body }) => (
          <div key={name} className="rounded-xl border bg-card p-6">
            <Icon aria-hidden className="size-7 text-primary" />
            <h3 className="mt-4 text-lg font-semibold">{name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="border-y bg-muted/30">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <SectionIntro
          id="features"
          kicker="Features"
          title="Everything an institute office needs, without the paperwork"
        >
          The everyday work of admissions, fees, salaries and staff access, done properly once, and
          kept correct for years.
        </SectionIntro>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-xl border bg-card p-6">
              <span className="grid size-10 place-items-center rounded-lg bg-primary/10">
                <Icon aria-hidden className="size-5 text-primary" />
              </span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeeStory() {
  const points = [
    {
      title: 'Different fees in the same class',
      body: 'A sibling discount, a scholarship, a student who joined mid-year: each student’s fee is their own, and the class list shows them side by side.',
    },
    {
      title: 'Changes from a date, not from now',
      body: 'Decide in March that fees rise from April. Enter it today with the date it starts, and the new amount takes over on that day.',
    },
    {
      title: 'The same care for salaries',
      body: 'Every teacher and staff member has their own salary, and each increment is saved with its date and reason, ready for any question later.',
    },
  ];
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          Fees and salaries
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Fees that follow each student, and pay that follows each person
        </h2>
        <p className="mt-4 text-lg text-muted-foreground text-pretty">
          Real institutes rarely charge everyone the same. Trafiloop was built around that from the
          first day: amounts belong to people, and history is never thrown away.
        </p>
      </div>
      <ol className="space-y-4">
        {points.map((p, i) => (
          <li key={p.title} className="flex gap-4 rounded-xl border bg-card p-5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {i + 1}
            </span>
            <div>
              <h3 className="font-semibold">{p.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="border-y bg-muted/30">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <SectionIntro
          id="how-it-works"
          kicker="How it works"
          title="From registration to a working office in four steps"
        >
          No sales calls and no setup fees. Register online, and your workspace opens as soon as it
          is approved.
        </SectionIntro>
        <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="rounded-xl border bg-card p-6">
              <span className="text-xs font-semibold text-muted-foreground">Step {i + 1}</span>
              <Icon aria-hidden className="mt-3 size-7 text-primary" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Pricing({ plans }: { plans: PlanRow[] }) {
  const anyPrice = plans.some((p) => p.prices.length > 0);
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <SectionIntro
        id="pricing"
        kicker="Pricing"
        title="Start free. Pay only when it works for you"
      >
        Every new institute gets seven days free from approval. After that, choose the plan that
        fits your size. Your billing page shows each plan in your own currency.
      </SectionIntro>
      {!anyPrice ? (
        <div className="mx-auto mt-10 max-w-xl rounded-2xl border bg-card p-8 text-center">
          <p className="text-lg font-semibold">Your first seven days cost nothing</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Plan prices are being finalised for each country. Register now, and you will see them in
            your own currency on your billing page before your trial ends.
          </p>
          <Link
            href="/register"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Start free trial
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan, i) => {
            const featured = plans.length > 2 && i === 1;
            return (
              <div
                key={plan.id}
                className={`flex flex-col rounded-2xl border bg-card p-6 ${
                  featured ? 'border-primary shadow-lg shadow-primary/10' : ''
                }`}
              >
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                {plan.description && (
                  <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                )}
                <div className="mt-4 space-y-1">
                  {plan.prices.length === 0 ? (
                    <p className="text-sm font-medium">Priced for your institute</p>
                  ) : (
                    plan.prices.slice(0, 4).map((p) => (
                      <p key={`${p.currency}-${p.interval}`} className="text-sm">
                        <span className="text-xl font-semibold">
                          {formatMoney(p.amountMinor, p.currency)}
                        </span>{' '}
                        <span className="text-muted-foreground">
                          {p.interval === 'monthly' ? 'per month' : 'per year'}
                        </span>
                      </p>
                    ))
                  )}
                </div>
                <ul className="mt-5 flex-1 space-y-2 text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                    {limit(plan.studentLimit, 'students')}
                  </li>
                  <li className="flex gap-2">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                    {limit(plan.staffLimit, 'staff')}
                  </li>
                  <li className="flex gap-2">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                    Per-student fees and salary history
                  </li>
                </ul>
                <Link
                  href="/register"
                  className={`mt-6 rounded-md px-4 py-2.5 text-center text-sm font-medium ${
                    featured
                      ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                      : 'border hover:bg-accent'
                  }`}
                >
                  {plan.prices.length === 0 ? 'Register and ask us' : 'Start free trial'}
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Security() {
  return (
    <section className="border-y bg-muted/30">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <SectionIntro
          id="security"
          kicker="Security and privacy"
          title="Your institute’s records deserve serious protection"
        >
          Student and staff details are personal. Trafiloop is built so that each institute’s data
          stays its own, and every important change leaves a trace.
        </SectionIntro>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {security.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-4 rounded-xl border bg-card p-6">
              <Icon aria-hidden className="size-6 shrink-0 text-primary" />
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function International() {
  const items = [
    {
      icon: Globe2,
      title: 'Your currency',
      body: 'Fees, salaries and invoices in the currency you choose, written the way your country writes money.',
    },
    {
      icon: CalendarClock,
      title: 'Your time zone',
      body: 'Dates, reminders and the start of each new fee follow your institute’s own clock, wherever you are.',
    },
    {
      icon: LineChart,
      title: 'Your academic year',
      body: 'Record the month your academic year starts, so it matches the calendar your institute already follows.',
    },
  ];
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <SectionIntro kicker="International" title="Works the way your country works">
        From Karachi to Kuala Lumpur, Lagos to London, Trafiloop adapts to your institute instead of
        asking you to adapt to it.
      </SectionIntro>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {items.map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-xl border bg-card p-6 text-center">
            <Icon aria-hidden className="mx-auto size-7 text-primary" />
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="border-y bg-muted/30">
      <div className="mx-auto max-w-3xl px-6 py-20">
        <SectionIntro id="faq" kicker="Questions" title="Answers before you register" />
        <div className="mt-10 divide-y rounded-xl border bg-card">
          {faqs.map(({ q, a }) => (
            <details key={q} className="group px-6 py-4 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {q}
                <span
                  aria-hidden
                  className="text-xl leading-none text-muted-foreground transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function ClosingCall() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div className="rounded-3xl bg-primary px-8 py-14 text-center text-primary-foreground sm:px-16">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Give your office a calmer start to the next term
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-pretty opacity-90">
          Register your institute today. Once we approve it, you have seven full days to add your
          students, set their fees and invite your staff, free.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-md bg-background px-5 py-3 font-medium text-foreground hover:bg-background/90"
          >
            Register your institute
            <ArrowRight aria-hidden className="size-4" />
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-primary-foreground/40 px-5 py-3 font-medium hover:bg-primary-foreground/10"
          >
            Already registered? Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}
