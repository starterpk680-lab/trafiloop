import type { ReactNode } from 'react';
import { PublicShell } from './site-chrome';

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <PublicShell wide>
      <article className="mx-auto max-w-3xl">
        <p className="reveal text-xs font-semibold tracking-widest text-brand-blue uppercase">
          Legal
        </p>
        <h1 className="reveal mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          <span className="text-gradient">{title}</span>
        </h1>
        <p className="reveal mt-3 text-sm text-slate-500">Last updated {updated}</p>
        <div className="reveal mt-10 space-y-6 rounded-3xl border border-white/70 bg-white/85 p-7 leading-relaxed text-slate-600 shadow-[0_24px_60px_-28px_rgb(15_23_42/0.3)] ring-1 ring-slate-900/5 backdrop-blur-xl sm:p-10 [&_h2:first-child]:mt-0 [&_h2]:mt-10 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
          {children}
        </div>
      </article>
    </PublicShell>
  );
}
