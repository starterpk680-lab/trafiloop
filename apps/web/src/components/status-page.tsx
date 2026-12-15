import type { ReactNode } from 'react';
import { Logo, PageBackdrop } from '@/components/brand';

/** A full-page message, such as "not found" or "could not open", in the site's style. */
export function StatusPage({
  code,
  title,
  children,
  actions,
}: {
  code: ReactNode;
  title: ReactNode;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-slate-soft px-5 text-navy sm:px-6">
      <PageBackdrop />
      <div className="relative mx-auto w-full max-w-6xl py-6">
        <Logo />
      </div>
      <div className="relative mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center pb-24 text-center">
        {typeof code === 'string' ? (
          <p className="slide-in-up text-8xl font-bold tracking-tighter sm:text-9xl">
            <span className="text-gradient">{code}</span>
          </p>
        ) : (
          <div className="slide-in-up">{code}</div>
        )}
        <h1
          className="slide-in-up mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
          style={{ '--delay': '80ms' } as never}
        >
          {title}
        </h1>
        <div
          className="slide-in-up mt-4 text-lg leading-relaxed text-slate-600"
          style={{ '--delay': '160ms' } as never}
        >
          {children}
        </div>
        <div
          className="slide-in-up mt-8 flex flex-wrap items-center justify-center gap-3"
          style={{ '--delay': '240ms' } as never}
        >
          {actions}
        </div>
      </div>
    </main>
  );
}

export const primaryLinkClass = 'btn-brand px-6 py-3 text-sm';
export const secondaryLinkClass =
  'inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-navy shadow-xs transition-all hover:-translate-y-0.5 hover:border-brand-blue/40 hover:text-brand-blue';
