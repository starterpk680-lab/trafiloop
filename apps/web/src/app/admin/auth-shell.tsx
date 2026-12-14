import type { ReactNode } from 'react';
import { Logo } from '@/components/site-chrome';

export function AdminAuthShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 px-6 py-12">
      <div className="w-full max-w-sm">
        <Logo />
        <div className="mt-8 rounded-xl border bg-card p-6 shadow-xs">
          <p className="text-xs font-medium uppercase tracking-wide text-primary">
            Platform administration
          </p>
          <h1 className="mt-2 text-xl font-semibold">{title}</h1>
          <div className="mt-2 text-sm text-muted-foreground">{intro}</div>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
