import { CalendarClock, Check, ShieldCheck, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { LogoMark } from '@/components/brand';
import { RevealObserver } from '@/components/landing/motion';
import { Logo } from '@/components/site-chrome';
import { DotField, SpotlightCard, TechWordmark } from '@/components/tech-wordmark';

export type AuthAside = {
  heading: ReactNode;
  text: string;
  points: { title: string; text: string }[];
};

const ICONS = [Wallet, CalendarClock, ShieldCheck];

const SCHOOL_ASIDE: AuthAside = {
  heading: (
    <>
      Your whole institute, <span className="text-gradient-light">in one place</span>
    </>
  ),
  text: 'Students, fees, staff and salaries for schools, academies, coaching and tuition centers.',
  points: [
    {
      title: 'Each student’s own fee',
      text: 'Set a fee per student, and keep every raise with its date.',
    },
    {
      title: 'Staff salaries with history',
      text: 'Every salary change is kept, so past months stay correct.',
    },
    {
      title: 'Your own private workspace',
      text: 'Your institute’s records stay in its own workspace and address.',
    },
  ],
};

/** A split page for sign-in, password and similar short forms. */
export function AuthShell({
  kicker,
  title,
  intro,
  children,
  footer,
  aside = SCHOOL_ASIDE,
}: {
  kicker: string;
  title: string;
  intro: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  aside?: AuthAside;
}) {
  return (
    <div className="grid min-h-dvh bg-slate-soft text-navy lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <RevealObserver />
      <aside className="relative hidden overflow-hidden bg-navy text-white lg:flex lg:flex-col lg:justify-between lg:gap-6 lg:p-12 xl:p-16">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="grid-fade-dark absolute inset-0" />
          <div className="blob absolute -top-32 -left-24 size-[28rem] rounded-full bg-brand-blue/30 blur-3xl" />
          <div
            className="blob absolute -right-32 bottom-0 size-[26rem] rounded-full bg-brand-purple/40 blur-3xl"
            style={{ animationDelay: '-8s' }}
          />
          <div
            className="blob absolute top-1/2 left-1/3 size-64 rounded-full bg-brand-cyan/20 blur-3xl"
            style={{ animationDelay: '-14s' }}
          />
        </div>
        <DotField />
        <Link href="/" className="relative inline-flex items-center gap-3 self-start">
          <LogoMark />
          <span className="text-sm font-medium tracking-wide text-slate-300">
            School management platform
          </span>
        </Link>
        <div className="relative">
          <TechWordmark />
          <div className="max-w-lg">
            <h2 className="reveal mt-3 text-2xl leading-snug font-semibold tracking-tight text-balance xl:text-3xl">
              {aside.heading}
            </h2>
            <p
              className="reveal mt-3 text-base text-slate-300 xl:text-lg"
              style={{ '--delay': '80ms' } as never}
            >
              {aside.text}
            </p>
            <ul className="mt-6 space-y-3 xl:mt-8">
              {aside.points.map((point, index) => {
                const Icon = ICONS[index % ICONS.length] ?? Check;
                return (
                  <SpotlightCard key={point.title}>
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-purple shadow-lg shadow-brand-blue/30 transition-transform duration-300 group-hover/card:rotate-6 group-hover/card:scale-110">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block font-semibold">{point.title}</span>
                      <span className="mt-0.5 block text-sm text-slate-300">{point.text}</span>
                    </span>
                  </SpotlightCard>
                );
              })}
            </ul>
          </div>
        </div>
        <p className="relative text-xs text-slate-400">
          © {new Date().getFullYear()} Trafiloop · Schools · Academies · Coaching centers
        </p>
      </aside>

      <main className="relative flex items-center justify-center overflow-hidden px-5 py-12 sm:px-8">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="grid-fade absolute inset-0" />
          <div className="blob absolute -top-32 right-0 size-80 rounded-full bg-brand-blue/15 blur-3xl" />
          <div
            className="blob absolute -bottom-32 -left-16 size-80 rounded-full bg-brand-purple/10 blur-3xl"
            style={{ animationDelay: '-9s' }}
          />
        </div>
        <div className="relative w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <div className="slide-in-up rounded-3xl border border-white/70 bg-white/85 p-7 shadow-[0_24px_60px_-28px_rgb(15_23_42/0.35)] ring-1 ring-slate-900/5 backdrop-blur-xl sm:p-9">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-blue/20 bg-brand-blue/5 px-3 py-1 text-[11px] font-semibold tracking-widest text-brand-blue uppercase">
              <span className="pulse-dot size-1.5 rounded-full bg-brand-blue" aria-hidden />
              {kicker}
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
            <div className="mt-2 text-sm leading-relaxed text-slate-600">{intro}</div>
            <div className="mt-7">{children}</div>
          </div>
          {footer && (
            <div
              className="slide-in-up mt-6 text-center text-sm text-slate-600"
              style={{ '--delay': '120ms' } as never}
            >
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
