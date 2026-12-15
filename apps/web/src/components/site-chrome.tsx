import type { ReactNode } from 'react';
import { LandingFooter } from '@/components/landing/footer';
import { RevealObserver } from '@/components/landing/motion';
import { LandingNav } from '@/components/landing/nav';
import { PageBackdrop } from './brand';

export { Logo, LogoMark, PageBackdrop } from './brand';

/** A page with the site's menu and footer, for forms and messages. */
export function PublicShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-soft text-navy">
      <RevealObserver />
      <LandingNav />
      <main className="relative flex-1 overflow-hidden pt-28 pb-20 sm:pt-32">
        <PageBackdrop />
        <div className={`relative mx-auto w-full px-5 sm:px-6 ${wide ? 'max-w-4xl' : 'max-w-xl'}`}>
          {wide ? (
            children
          ) : (
            <div className="slide-in-up rounded-3xl border border-white/70 bg-white/85 p-7 shadow-[0_24px_60px_-28px_rgb(15_23_42/0.35)] ring-1 ring-slate-900/5 backdrop-blur-xl sm:p-10">
              {children}
            </div>
          )}
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
