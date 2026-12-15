import Link from 'next/link';

/** The gradient "T" used across the site. */
export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`grid size-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-brand-blue via-brand-purple to-brand-cyan text-sm font-bold text-white shadow-md shadow-brand-blue/30 ${className}`}
    >
      T
    </span>
  );
}

export function Logo({ className = '', light = false }: { className?: string; light?: boolean }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2 font-semibold tracking-tight ${
        light ? 'text-white' : 'text-navy'
      } ${className}`}
    >
      <LogoMark />
      Trafiloop
    </Link>
  );
}

/** Soft blobs and grid behind a page, as on the home page. */
export function PageBackdrop({ dark = false }: { dark?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className={`${dark ? 'grid-fade-dark' : 'grid-fade'} absolute inset-0`} />
      <div className="blob absolute -top-40 left-1/4 size-[30rem] rounded-full bg-brand-blue/15 blur-3xl" />
      <div
        className="blob absolute top-1/3 -right-40 size-[26rem] rounded-full bg-brand-purple/10 blur-3xl"
        style={{ animationDelay: '-6s' }}
      />
      <div
        className="blob absolute -bottom-40 -left-32 size-[22rem] rounded-full bg-brand-cyan/10 blur-3xl"
        style={{ animationDelay: '-12s' }}
      />
    </div>
  );
}
