import Link from 'next/link';
import { LandingLogo } from './nav';

/**
 * Social profiles shown in the footer. Empty until real accounts exist,
 * so the footer never links to profiles that are not there.
 */
const SOCIAL_LINKS: { label: string; href: string }[] = [];

const COLUMNS = [
  {
    title: 'Product',
    links: [
      ['Features', '/#features'],
      ['How it works', '/#how-it-works'],
      ['Pricing', '/#pricing'],
      ['Security', '/#security'],
    ],
  },
  {
    title: 'Company',
    links: [
      ['About', '/#about'],
      ['Contact', '/contact'],
      ['Register your institute', '/register'],
      ['Sign in', '/login'],
    ],
  },
  {
    title: 'Resources',
    links: [
      ['Help center (FAQ)', '/#faq'],
      ['Getting started', '/#how-it-works'],
      ['Support', '/contact'],
    ],
  },
  {
    title: 'Legal',
    links: [
      ['Privacy policy', '/privacy'],
      ['Terms of service', '/terms'],
    ],
  },
] as const;

export function LandingFooter() {
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      <div aria-hidden className="grid-fade-dark absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_3fr]">
          <div>
            <LandingLogo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
              One secure workspace for schools, academies, coaching centers and tuition centers to
              manage students, staff, individual fees and salaries.
            </p>
            {SOCIAL_LINKS.length > 0 && (
              <ul className="mt-6 flex gap-3">
                {SOCIAL_LINKS.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      rel="noopener"
                      className="rounded-full bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLUMNS.map((c) => (
              <div key={c.title}>
                <p className="text-sm font-semibold">{c.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {c.links.map(([label, href]) => (
                    <li key={label}>
                      <Link
                        href={href}
                        className="text-sm text-white/60 transition-colors hover:text-white"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Trafiloop. All rights reserved.</p>
          <p>Made for schools, academies, coaching centers and tuition centers everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
