import { LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from '@/components/site-chrome';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '')).toUpperCase() ||
    '?'
  );
}

/** Header, side menu and page area shared by a school's workspace and the admin console. */
export function AppShell({
  badge,
  userName,
  userRole,
  signOut,
  extras,
  banner,
  nav,
  children,
}: {
  badge: ReactNode;
  userName: string;
  userRole?: string;
  /** A form whose submit button should be rendered with `SignOutButton`. */
  signOut: ReactNode;
  extras?: ReactNode;
  banner?: ReactNode;
  nav: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative min-h-dvh bg-slate-soft text-navy">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-80 overflow-hidden"
      >
        <div className="grid-fade absolute inset-0 opacity-70" />
        <div className="absolute -top-40 left-1/4 size-[28rem] rounded-full bg-brand-blue/10 blur-3xl" />
        <div className="absolute -top-40 right-0 size-[24rem] rounded-full bg-brand-purple/10 blur-3xl" />
      </div>
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Logo className="shrink-0" />
            <span aria-hidden className="hidden h-6 w-px bg-slate-200 sm:block" />
            {badge}
          </div>
          <div className="flex items-center gap-3 text-sm sm:gap-4">
            {extras}
            <div className="hidden items-center gap-2.5 sm:flex">
              <span
                aria-hidden
                className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-blue to-brand-purple text-xs font-semibold text-white shadow-md shadow-brand-blue/25"
              >
                {initials(userName)}
              </span>
              <span className="leading-tight">
                <span className="block max-w-40 truncate font-medium">{userName}</span>
                {userRole && (
                  <span className="block max-w-40 truncate text-xs text-slate-500">{userRole}</span>
                )}
              </span>
            </div>
            {signOut}
          </div>
        </div>
        <div
          aria-hidden
          className="h-px bg-gradient-to-r from-transparent via-brand-blue/40 to-transparent"
        />
      </header>
      {banner}
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:py-8">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-2 shadow-sm backdrop-blur">
            {nav}
          </div>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}

export function SignOutButton() {
  return (
    <button
      type="submit"
      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-slate-600 shadow-xs transition-all hover:-translate-y-0.5 hover:border-brand-blue/40 hover:text-brand-blue"
    >
      <LogOut className="size-4" aria-hidden />
      <span className="hidden sm:inline">Sign out</span>
      <span className="sr-only sm:hidden">Sign out</span>
    </button>
  );
}
