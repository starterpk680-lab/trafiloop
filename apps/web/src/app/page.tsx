import {
  ArrowRight,
  Building2,
  Check,
  CircleCheck,
  CircleX,
  Clock3,
  Database,
  Eye,
  FileClock,
  GraduationCap,
  KeyRound,
  Lock,
  School,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { formatMoney } from '@trafiloop/shared';
import { AnalyticsShowcase } from '@/components/landing/analytics';
import {
  AUDIENCES,
  FAQS,
  PROBLEMS,
  SECURITY,
  SOLUTIONS,
  STEPS,
} from '@/components/landing/content';
import { DashboardPreview } from '@/components/landing/dashboard-preview';
import { FeatureExplorer } from '@/components/landing/features';
import { LandingFooter } from '@/components/landing/footer';
import { CountUp, Magnetic, RevealObserver, RotatingWords } from '@/components/landing/motion';
import { LandingNav } from '@/components/landing/nav';
import { ParentFlow } from '@/components/landing/parents';
import { ProductPreview } from '@/components/landing/product-preview';
import { SplitText } from '@/components/landing/split-text';
import { StoriesCarousel } from '@/components/landing/stories';
import { db } from '@/server/db';

export const metadata: Metadata = {
  title: 'Trafiloop · Everything your school needs, all in one place',
  description:
    'School management software for schools, academies, coaching centers and tuition centers. Student records, an individual fee for every student, staff salaries with history, and team access by role. Seven days free from approval.',
};
export const dynamic = 'force-dynamic';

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

const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties;

export default async function HomePage() {
  const plans = await loadPlans();
  return (
    <div className="flex min-h-dvh flex-col bg-slate-soft text-navy">
      <RevealObserver />
      <LandingNav />
      <main className="flex-1">
        <Hero />
        <Capabilities />
        <ProblemSolution />
        <Features />
        <Analytics />
        <HowItWorks />
        <Audiences />
        <Parents />
        <Security />
        <Preview />
        <Pricing plans={plans} />
        <About />
        <Stories />
        <Faq />
        <FinalCall />
      </main>
      <LandingFooter />
    </div>
  );
}

function Kicker({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <span
      className={`reveal inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold tracking-widest uppercase ring-1 ring-inset ${
        dark
          ? 'bg-white/5 text-brand-cyan ring-white/15'
          : 'bg-white text-brand-blue ring-brand-blue/20'
      }`}
    >
      <span className="pulse-dot size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

function SectionHead({
  kicker,
  title,
  highlight = [],
  children,
  dark = false,
  align = 'center',
}: {
  kicker: string;
  title: string;
  highlight?: string[];
  children?: ReactNode;
  dark?: boolean;
  align?: 'center' | 'left';
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl'}>
      <Kicker dark={dark}>{kicker}</Kicker>
      <SplitText
        as="h2"
        text={title}
        highlight={highlight}
        className={`mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl ${dark ? 'text-white' : 'text-navy'}`}
      />
      {children && (
        <p
          className={`reveal mt-5 text-lg leading-relaxed text-pretty ${dark ? 'text-white/65' : 'text-slate-600'}`}
          style={delay(200)}
        >
          {children}
        </p>
      )}
    </div>
  );
}

/* 1. Hero */
function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-24 sm:pt-32 lg:pb-32">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="grid-fade absolute inset-0" />
        <div className="blob absolute -top-40 -left-32 size-[34rem] rounded-full bg-brand-blue/20 blur-3xl" />
        <div
          className="blob absolute top-20 right-[-10rem] size-[30rem] rounded-full bg-brand-purple/20 blur-3xl"
          style={{ animationDelay: '-6s' }}
        />
        <div
          className="blob absolute bottom-0 left-1/3 size-[26rem] rounded-full bg-brand-cyan/20 blur-3xl"
          style={{ animationDelay: '-12s' }}
        />
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12">
        <div>
          <span className="reveal-blur inline-flex items-center gap-2 rounded-full border border-brand-blue/15 bg-white/80 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-brand-blue uppercase sm:tracking-[0.18em] shadow-sm backdrop-blur">
            <Sparkles aria-hidden className="size-3.5 text-brand-purple" />
            The smarter way to manage education
          </span>
          <SplitText
            as="h1"
            text="Everything Your School Needs. All in One Place."
            highlight={['All', 'in', 'One', 'Place.']}
            delay={150}
            stagger={70}
            className="mt-6 text-4xl leading-[1.05] font-semibold tracking-tight text-balance text-navy sm:text-5xl lg:text-6xl xl:text-7xl"
          />
          <p
            className="reveal-blur mt-6 max-w-xl text-lg leading-relaxed text-pretty text-slate-600"
            style={delay(700)}
          >
            Manage students, teachers, individual fees and salaries in one powerful platform
            designed for modern schools and academies, with attendance, examinations, results and
            parent communication on the way.
          </p>
          <div className="reveal mt-9 flex flex-wrap items-center gap-3" style={delay(850)}>
            <Magnetic>
              <Link
                href="/register"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-blue to-brand-purple px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-brand-blue/30 transition hover:shadow-2xl hover:shadow-brand-purple/30"
              >
                Get started free
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-1"
                />
              </Link>
            </Magnetic>
            <Link
              href="#features"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-6 py-3.5 text-sm font-semibold text-navy backdrop-blur transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg"
            >
              Explore features
            </Link>
          </div>
          <p
            className="reveal mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500"
            style={delay(1000)}
          >
            <span className="font-medium text-navy">Built for</span>
            Schools{' '}
            <span aria-hidden className="text-brand-cyan">
              •
            </span>{' '}
            Academies{' '}
            <span aria-hidden className="text-brand-cyan">
              •
            </span>{' '}
            Coaching Centers
          </p>
          <ul
            className="reveal mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500"
            style={delay(1100)}
          >
            {['Seven days free from approval', 'No card to start', 'Works on any device'].map(
              (t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check aria-hidden className="size-3.5 text-emerald-600" />
                  {t}
                </li>
              ),
            )}
          </ul>
        </div>
        <div className="reveal-right" style={delay(300)}>
          <DashboardPreview />
        </div>
      </div>
    </section>
  );
}

/* 2. Capabilities */
function Capabilities() {
  const cards: {
    icon: LucideIcon;
    title: string;
    value: number;
    prefix?: string;
    suffix: string;
    text: string;
    soon?: boolean;
  }[] = [
    {
      icon: GraduationCap,
      title: 'Student management',
      value: 100,
      suffix: '%',
      text: 'Digital records for every learner, guardian and class.',
    },
    {
      icon: Clock3,
      title: 'Smart attendance',
      value: 24,
      suffix: '/7',
      text: 'Access from any device, at any hour of the day.',
      soon: true,
    },
    {
      icon: Wallet,
      title: 'Fee management',
      value: 1,
      suffix: ' place',
      text: 'All fees, raises and history together. Nothing scattered.',
    },
    {
      icon: Sparkles,
      title: 'Academic management',
      value: 0,
      suffix: '',
      text: 'Real-time updates the moment anything changes.',
      soon: true,
    },
  ];
  const label = ['100% digital', '24/7 access', 'All-in-one', 'Real-time'];
  return (
    <section aria-label="What the platform gives you" className="relative -mt-10 pb-20">
      <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {cards.map((c, i) => (
          <div
            key={c.title}
            className="reveal glow-card group rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-900/5 backdrop-blur transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-brand-blue/10"
            style={delay(i * 90)}
          >
            <div className="flex items-start justify-between">
              <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-blue/10 to-brand-purple/10 text-brand-blue transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-6">
                <c.icon aria-hidden className="size-6" />
              </span>
              {c.soon && (
                <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                  Coming soon
                </span>
              )}
            </div>
            <p className="mt-5 text-3xl font-semibold tracking-tight text-navy">
              {i === 2 ? (
                'All-in-one'
              ) : i === 3 ? (
                'Real-time'
              ) : (
                <CountUp value={c.value} suffix={c.suffix} />
              )}
            </p>
            <p className="sr-only">{label[i]}</p>
            <h3 className="mt-1 font-semibold text-navy">{c.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">{c.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* 3. Problem and solution */
function ProblemSolution() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:py-28">
      <SectionHead
        kicker="The old way vs the smart way"
        title="Still Managing Your School the Traditional Way?"
        highlight={['Traditional', 'Way?']}
      >
        Registers, notebooks and spreadsheets made sense once. Today they cost your staff hours
        every week and hide the information you need to run your institution well.
      </SectionHead>
      <div className="relative mt-14 grid gap-6 lg:grid-cols-2">
        <div className="reveal-left rounded-3xl border border-slate-200 bg-slate-100/70 p-7 sm:p-9">
          <p className="text-sm font-semibold tracking-wider text-slate-500 uppercase">
            Traditional management
          </p>
          <ul className="mt-6 space-y-3">
            {PROBLEMS.map((p, i) => (
              <li
                key={p}
                className="reveal flex items-center gap-3 rounded-2xl bg-white/70 p-3.5 text-slate-500"
                style={delay(i * 80)}
              >
                <CircleX aria-hidden className="size-5 shrink-0 text-red-400" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div
          aria-hidden
          className="absolute top-1/2 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
        >
          <span
            className="reveal-scale grid size-14 place-items-center rounded-full bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-xl shadow-brand-blue/40"
            style={delay(400)}
          >
            <ArrowRight className="size-6" />
          </span>
        </div>
        <div className="reveal-right relative overflow-hidden rounded-3xl border border-brand-blue/20 bg-white p-7 shadow-xl shadow-brand-blue/10 sm:p-9">
          <div
            aria-hidden
            className="absolute -top-24 -right-24 size-64 rounded-full bg-gradient-to-br from-brand-cyan/20 to-brand-blue/20 blur-3xl"
          />
          <p className="relative text-sm font-semibold tracking-wider text-brand-blue uppercase">
            Smart digital management
          </p>
          <ul className="relative mt-6 space-y-3">
            {SOLUTIONS.map((s, i) => (
              <li
                key={s}
                className="reveal flex items-center gap-3 rounded-2xl bg-gradient-to-r from-brand-blue/5 to-transparent p-3.5 text-navy"
                style={delay(300 + i * 80)}
              >
                <CircleCheck aria-hidden className="size-5 shrink-0 text-emerald-500" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* 4. Features */
function Features() {
  return (
    <section id="features" className="relative scroll-mt-20 py-20 lg:py-28">
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-transparent via-white to-transparent"
      />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHead
          kicker="Features"
          title="Everything You Need to Run Your Institution"
          highlight={['Run', 'Your', 'Institution']}
        >
          Eight modules that fit together. Each one shows honestly whether it is ready today or
          still on its way, so you always know what you are getting.
        </SectionHead>
        <div className="mt-14">
          <FeatureExplorer />
        </div>
      </div>
    </section>
  );
}

/* 5. Analytics */
function Analytics() {
  return (
    <section id="analytics" className="relative overflow-hidden bg-navy py-24 text-white lg:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="grid-fade-dark absolute inset-0" />
        <div className="blob absolute -top-40 left-1/4 size-[36rem] rounded-full bg-brand-blue/25 blur-3xl" />
        <div
          className="blob absolute right-0 bottom-0 size-[28rem] rounded-full bg-brand-purple/25 blur-3xl"
          style={{ animationDelay: '-8s' }}
        />
      </div>
      <div className="relative mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHead
          dark
          kicker="Analytics"
          title="Turn Your School Data Into Better Decisions"
          highlight={['Better', 'Decisions']}
        >
          When every student, fee and salary lives in one place, the numbers add themselves up.
          Hover or tap any chart to see the figure behind it.
        </SectionHead>
        <div className="reveal-scale mt-14">
          <AnalyticsShowcase />
        </div>
      </div>
    </section>
  );
}

/* 6. How it works */
function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-6 lg:py-32"
    >
      <SectionHead
        kicker="How it works"
        title="Up and Running in Three Simple Steps"
        highlight={['Three', 'Simple', 'Steps']}
      >
        No installation, no training course. Most institutes go from registration to their first
        student record on the day they are approved.
      </SectionHead>
      <div className="relative mt-16" data-observe>
        <div
          aria-hidden
          className="absolute top-8 right-[16%] left-[16%] hidden h-0.5 bg-slate-200 md:block"
        >
          <div className="connector-fill h-full bg-gradient-to-r from-brand-blue via-brand-purple to-brand-cyan" />
        </div>
        <ol className="relative grid gap-10 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="reveal text-center" style={delay(200 + i * 250)}>
              <span className="relative mx-auto grid size-16 place-items-center rounded-2xl bg-white text-2xl font-semibold text-brand-blue shadow-xl shadow-brand-blue/15 ring-1 ring-slate-200">
                <span className="text-gradient">{i + 1}</span>
              </span>
              <h3 className="mt-6 text-xl font-semibold text-navy">{s.title}</h3>
              <p className="mx-auto mt-3 max-w-xs leading-relaxed text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="reveal mt-14 text-center">
        <Link
          href="/register"
          className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-blue"
        >
          Register your institution <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </section>
  );
}

/* 7. Who can use it */
function Audiences() {
  const icons: Record<string, LucideIcon> = {
    schools: School,
    academies: GraduationCap,
    coaching: Building2,
    tuition: Users,
  };
  return (
    <section id="solutions" className="scroll-mt-20 bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHead
          kicker="Solutions"
          title="Made for Every Kind of Institution"
          highlight={['Every', 'Kind']}
        >
          Whether you teach two hundred children across twenty sections or twenty students in one
          room, Trafiloop adapts to the way you already work.
        </SectionHead>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map((a, i) => {
            const Icon = icons[a.id]!;
            return (
              <div
                key={a.id}
                className="reveal glow-card group relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-soft p-7 transition-all duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl hover:shadow-brand-purple/10"
                style={delay(i * 100)}
              >
                <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-lg shadow-brand-blue/25 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                  <Icon aria-hidden className="size-7" />
                </span>
                <h3 className="mt-6 text-xl font-semibold text-navy">{a.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{a.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* 8. Parent communication */
function Parents() {
  return (
    <section id="parents" className="relative overflow-hidden py-24 lg:py-32">
      <div
        aria-hidden
        className="blob absolute top-1/3 -left-40 size-[28rem] rounded-full bg-brand-cyan/15 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHead
          kicker="Coming soon · Parent communication"
          title="Keep Parents Connected With Their Child's Education"
          highlight={['Connected']}
        >
          Homework, announcements and updates about their own child, delivered to the right family
          at the right moment. Here is how it is designed to work once it launches.
        </SectionHead>
        <div className="mt-16">
          <ParentFlow />
        </div>
      </div>
    </section>
  );
}

/* 9. Security */
function Security() {
  const icons: LucideIcon[] = [KeyRound, UserCog, Lock, ShieldCheck, FileClock, Database];
  return (
    <section
      id="security"
      className="relative scroll-mt-20 overflow-hidden bg-navy py-24 text-white lg:py-32"
    >
      <div aria-hidden className="grid-fade-dark absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHead
          dark
          kicker="Security"
          title="Your Institution's Information Deserves Protection"
          highlight={['Deserves', 'Protection']}
        >
          Student and staff records are personal. Trafiloop is built so that only the right people
          in your own institute can ever see them.
        </SectionHead>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SECURITY.map((s, i) => {
            const Icon = icons[i] ?? Eye;
            return (
              <div
                key={s.title}
                className="reveal group rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-brand-cyan/40 hover:bg-white/[0.07]"
                style={delay(i * 80)}
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-cyan/20 to-brand-blue/20 text-brand-cyan ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-110">
                  <Icon aria-hidden className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{s.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* 10. Product preview */
function Preview() {
  return (
    <section id="preview" className="mx-auto max-w-7xl px-5 py-24 sm:px-6 lg:py-32">
      <SectionHead
        kicker="Product tour"
        title="Experience the Platform Before You Get Started"
        highlight={['Experience']}
      >
        Click through the main screens. Screens marked soon show the planned design.
      </SectionHead>
      <div className="reveal-scale mt-14">
        <ProductPreview />
      </div>
    </section>
  );
}

/* 11. Pricing */
function Pricing({ plans }: { plans: PlanRow[] }) {
  const anyPrice = plans.some((p) => p.prices.length > 0);
  return (
    <section id="pricing" className="scroll-mt-20 bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHead
          kicker="Pricing"
          title="Start Free. Pay Only When It Works for You."
          highlight={['Start', 'Free.']}
        >
          Every new institute gets seven days free from approval. After that, choose the plan that
          fits your size, shown in your own currency on your billing page.
        </SectionHead>
        {!anyPrice ? (
          <div className="reveal-scale mx-auto mt-14 max-w-2xl overflow-hidden rounded-3xl bg-gradient-to-br from-brand-blue via-brand-purple to-brand-blue p-px shadow-2xl shadow-brand-purple/20">
            <div className="rounded-[calc(1.5rem-1px)] bg-white p-10 text-center">
              <p className="text-sm font-semibold tracking-widest text-brand-purple uppercase">
                Free trial
              </p>
              <p className="mt-3 text-4xl font-semibold tracking-tight text-navy">
                Your first seven days cost nothing
              </p>
              <p className="mt-4 text-slate-600">
                Plan prices are being finalised for each country. Register now and you will see them
                in your own currency on your billing page before your trial ends.
              </p>
              <ul className="mx-auto mt-6 grid max-w-md gap-2 text-left text-sm text-slate-600 sm:grid-cols-2">
                {[
                  'Individual fee for every student',
                  'Salary history for every staff member',
                  'Team sign-ins by role',
                  'Card or bank transfer',
                ].map((t) => (
                  <li key={t} className="flex gap-2">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                    {t}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-blue to-brand-purple px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/30 transition hover:-translate-y-0.5"
              >
                Start free trial <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan, i) => {
              const featured = plans.length > 2 && i === 1;
              return (
                <div
                  key={plan.id}
                  className={`reveal flex flex-col rounded-3xl border p-7 transition-all duration-300 hover:-translate-y-1 ${
                    featured
                      ? 'border-brand-blue bg-navy text-white shadow-2xl shadow-brand-blue/25'
                      : 'border-slate-200 bg-slate-soft hover:shadow-xl'
                  }`}
                  style={delay(i * 90)}
                >
                  {featured && (
                    <span className="mb-3 w-fit rounded-full bg-brand-cyan/20 px-2.5 py-0.5 text-xs font-medium text-brand-cyan">
                      Most chosen size
                    </span>
                  )}
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  {plan.description && (
                    <p className={`mt-2 text-sm ${featured ? 'text-white/65' : 'text-slate-500'}`}>
                      {plan.description}
                    </p>
                  )}
                  <div className="mt-5 space-y-1">
                    {plan.prices.length === 0 ? (
                      <p className="text-sm font-medium">Priced for your institute</p>
                    ) : (
                      plan.prices.slice(0, 4).map((p) => (
                        <p key={`${p.currency}-${p.interval}`} className="text-sm">
                          <span className="text-2xl font-semibold">
                            {formatMoney(p.amountMinor, p.currency)}
                          </span>{' '}
                          <span className={featured ? 'text-white/60' : 'text-slate-500'}>
                            {p.interval === 'monthly' ? 'per month' : 'per year'}
                          </span>
                        </p>
                      ))
                    )}
                  </div>
                  <ul
                    className={`mt-6 flex-1 space-y-2.5 text-sm ${featured ? 'text-white/75' : 'text-slate-600'}`}
                  >
                    {[
                      limit(plan.studentLimit, 'students'),
                      limit(plan.staffLimit, 'staff'),
                      'Per-student fees and salary history',
                    ].map((t) => (
                      <li key={t} className="flex gap-2">
                        <Check
                          aria-hidden
                          className={`mt-0.5 size-4 shrink-0 ${featured ? 'text-brand-cyan' : 'text-brand-blue'}`}
                        />
                        {t}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/register"
                    className={`mt-7 rounded-full px-4 py-2.5 text-center text-sm font-semibold transition ${
                      featured
                        ? 'bg-white text-navy hover:bg-brand-cyan'
                        : 'border border-slate-300 bg-white text-navy hover:border-navy'
                    }`}
                  >
                    {plan.prices.length === 0 ? 'Register and ask us' : 'Start free trial'}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

/* About */
function About() {
  return (
    <section id="about" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-6 lg:py-32">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <Kicker>About Trafiloop</Kicker>
          <h2 className="reveal mt-5 text-3xl font-semibold tracking-tight text-balance text-navy sm:text-4xl lg:text-5xl">
            Built for{' '}
            <RotatingWords
              words={['schools', 'academies', 'coaching centers', 'tuition centers']}
            />
            <br />
            everywhere.
          </h2>
          <p className="reveal mt-6 text-lg leading-relaxed text-slate-600" style={delay(150)}>
            Trafiloop started from a simple observation: most institutes don’t charge everyone the
            same fee. Siblings, scholarships, early admissions and agreements made years ago mean a
            single class can hold dozens of different amounts, and most software can’t cope.
          </p>
          <p className="reveal mt-4 text-lg leading-relaxed text-slate-600" style={delay(250)}>
            So we built a platform around individual records: every student with their own fee,
            every teacher with their own salary, and every change kept with its date and reason. It
            works in any currency and any time zone, on any device with a browser.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            ['Individual', 'fee for every student'],
            ['Dated', 'history of every raise'],
            ['Any', 'currency and time zone'],
            ['Every', 'institute reviewed by a person'],
          ].map(([big, small], i) => (
            <div
              key={big}
              className="reveal-scale glow-card rounded-3xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/5"
              style={delay(i * 100)}
            >
              <p className="text-gradient text-3xl font-semibold tracking-tight">{big}</p>
              <p className="mt-2 text-sm text-slate-600">{small}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 12. Stories */
function Stories() {
  return (
    <section
      aria-labelledby="stories-title"
      className="bg-gradient-to-b from-white to-slate-soft py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div id="stories-title">
          <SectionHead
            kicker="Real situations"
            title="Designed Around the Needs of Educational Institutions"
            highlight={['Needs']}
          >
            The everyday situations that shaped how Trafiloop works.
          </SectionHead>
        </div>
        <div className="reveal mt-14">
          <StoriesCarousel />
        </div>
      </div>
    </section>
  );
}

/* 13. FAQ */
function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-4xl scroll-mt-20 px-5 py-24 sm:px-6 lg:py-32">
      <SectionHead kicker="FAQ" title="Questions Institutes Ask Us" highlight={['Ask', 'Us']}>
        Straight answers, including what is not built yet.
      </SectionHead>
      <div className="mt-12 space-y-3">
        {FAQS.map((f, i) => (
          <details
            key={f.q}
            className="reveal group rounded-2xl border border-slate-200 bg-white px-6 shadow-sm transition-shadow open:shadow-lg open:shadow-brand-blue/5"
            style={delay(i * 40)}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium text-navy [&::-webkit-details-marker]:hidden">
              {f.q}
              <span
                aria-hidden
                className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-lg text-slate-500 transition-transform duration-300 group-open:rotate-45 group-open:bg-brand-blue group-open:text-white"
              >
                +
              </span>
            </summary>
            <p className="pb-5 leading-relaxed text-slate-600">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* 14. Final call */
function FinalCall() {
  return (
    <section className="px-5 pb-24 sm:px-6">
      <div className="reveal-scale relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy via-[#1e1b4b] to-navy px-6 py-20 text-center text-white shadow-2xl shadow-navy/30 sm:px-12">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="grid-fade-dark absolute inset-0" />
          <div className="blob absolute -top-32 -left-20 size-96 rounded-full bg-brand-blue/40 blur-3xl" />
          <div
            className="blob absolute -right-20 -bottom-32 size-96 rounded-full bg-brand-purple/40 blur-3xl"
            style={{ animationDelay: '-7s' }}
          />
        </div>
        <div className="relative mx-auto max-w-3xl">
          <SplitText
            as="h2"
            text="Ready to Make Your Institution Smarter?"
            highlight={['Smarter?']}
            className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl"
          />
          <p className="reveal mt-6 text-lg text-white/70" style={delay(300)}>
            Register in about five minutes. Once we approve your institute, your first seven days
            are free, with no card needed.
          </p>
          <div className="reveal mt-10 flex flex-wrap justify-center gap-3" style={delay(450)}>
            <Magnetic>
              <Link
                href="/register"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-navy shadow-xl transition hover:bg-brand-cyan"
              >
                Get started{' '}
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-1"
                />
              </Link>
            </Magnetic>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Contact us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
