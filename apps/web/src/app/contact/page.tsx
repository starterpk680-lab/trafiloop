import { ArrowRight, BookOpen, Mail, School } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LandingFooter } from '@/components/landing/footer';
import { RevealObserver } from '@/components/landing/motion';
import { LandingNav } from '@/components/landing/nav';
import { env } from '@/server/env';

export const metadata: Metadata = {
  title: 'Contact Trafiloop',
  description:
    'Questions about Trafiloop for your school, academy, coaching center or tuition center.',
};
export const dynamic = 'force-dynamic';

function supportEmail(): string | undefined {
  try {
    return env().SUPPORT_EMAIL;
  } catch {
    return undefined;
  }
}

export default function ContactPage() {
  const email = supportEmail();
  const cards = [
    {
      icon: Mail,
      title: 'Write to us',
      text: email
        ? 'Questions about plans, features or your registration. We reply by email.'
        : 'Our support address is being set up. Until then, register your institute and our team will contact you by email.',
      href: email ? `mailto:${email}` : '/register',
      cta: email ?? 'Register your institute',
    },
    {
      icon: School,
      title: 'Start a free trial',
      text: 'Register your institute. Once we approve it, the first seven days are free, with no card needed.',
      href: '/register',
      cta: 'Register now',
    },
    {
      icon: BookOpen,
      title: 'Read the answers',
      text: 'Fees, salaries, trials, payments and what is coming next, answered in plain words.',
      href: '/#faq',
      cta: 'Open the FAQ',
    },
  ];
  return (
    <div className="flex min-h-dvh flex-col bg-slate-soft text-navy">
      <RevealObserver />
      <LandingNav />
      <main className="relative flex-1 overflow-hidden pt-32 pb-24">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="grid-fade absolute inset-0" />
          <div className="blob absolute -top-40 left-1/4 size-[30rem] rounded-full bg-brand-blue/15 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-5xl px-5 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="reveal text-xs font-semibold tracking-widest text-brand-blue uppercase">
              Contact
            </p>
            <h1 className="reveal mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Let’s talk about <span className="text-gradient">your institution</span>
            </h1>
            <p className="reveal mt-5 text-lg text-slate-600">
              Whether you run a school, an academy, a coaching center or a tuition center, we are
              happy to answer your questions.
            </p>
          </div>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {cards.map((c, i) => (
              <Link
                key={c.title}
                href={c.href}
                className="reveal glow-card group flex flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-lg shadow-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
                style={{ '--delay': `${i * 100}ms` } as React.CSSProperties}
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple text-white">
                  <c.icon aria-hidden className="size-6" />
                </span>
                <h2 className="mt-5 text-lg font-semibold">{c.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{c.text}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold break-all text-brand-blue">
                  {c.cta}
                  <ArrowRight
                    aria-hidden
                    className="size-4 shrink-0 transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
