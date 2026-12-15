'use client';

import { ChevronDown, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const SOLUTIONS = [
  { href: '/#solutions', label: 'Schools', note: 'Classes, sections, fees and staff' },
  { href: '/#solutions', label: 'Academies', note: 'Batches and individual fees' },
  { href: '/#solutions', label: 'Coaching centers', note: 'Batches, individual fees and staff' },
  { href: '/#solutions', label: 'Tuition centers', note: 'Students, fees and teachers' },
];

const LINKS = [
  { href: '/#top', id: 'top', label: 'Home' },
  { href: '/#features', id: 'features', label: 'Features' },
  { href: '/#how-it-works', id: 'how-it-works', label: 'How it works' },
  { href: '/#pricing', id: 'pricing', label: 'Pricing' },
  { href: '/#about', id: 'about', label: 'About' },
  { href: '/contact', id: 'contact', label: 'Contact' },
];

function Mark() {
  return (
    <span
      aria-hidden
      className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-brand-blue via-brand-purple to-brand-cyan text-sm font-bold text-white shadow-md shadow-brand-blue/30"
    >
      T
    </span>
  );
}

export function LandingLogo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2 font-semibold tracking-tight ${light ? 'text-white' : 'text-navy'}`}
    >
      <Mark />
      Trafiloop
    </Link>
  );
}

/** Sticky header: clear at the top, solid once scrolled, with a reading-progress bar. */
export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const [solutions, setSolutions] = useState(false);
  const pathname = usePathname();
  const [sectionInView, setActive] = useState('top');
  const active = pathname === '/contact' ? 'contact' : pathname === '/' ? sectionInView : '';
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        const h = document.documentElement.scrollHeight - window.innerHeight;
        setScrolled(y > 12);
        setProgress(h > 0 ? Math.min(1, y / h) : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Marks the section in view as active; sections without a menu link clear it.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
    if (!('IntersectionObserver' in window) || els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!solutions) return;
    const close = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setSolutions(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setSolutions(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [solutions]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const linkClass = (id: string) =>
    `relative rounded-md px-3 py-2 text-sm transition-colors ${
      active === id ? 'text-navy' : 'text-slate-600 hover:text-navy'
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-slate-200/70 bg-white/80 shadow-sm shadow-slate-900/5 backdrop-blur-xl'
          : 'bg-transparent'
      }`}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-brand-blue via-brand-purple to-brand-cyan"
        style={{ transform: `scaleX(${progress})` }}
      />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-6">
        <LandingLogo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.slice(0, 2).map((l) => (
            <Link key={l.id} href={l.href} className={linkClass(l.id)}>
              {l.label}
              {active === l.id && (
                <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-brand-blue" />
              )}
            </Link>
          ))}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-expanded={solutions}
              aria-haspopup="true"
              onClick={() => setSolutions((v) => !v)}
              className={`${linkClass('solutions')} inline-flex items-center gap-1`}
            >
              Solutions
              <ChevronDown
                aria-hidden
                className={`size-4 transition-transform duration-200 ${solutions ? 'rotate-180' : ''}`}
              />
            </button>
            <div
              className={`absolute left-1/2 top-full mt-2 w-72 -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 transition-all duration-200 ${
                solutions
                  ? 'visible translate-y-0 opacity-100'
                  : 'invisible -translate-y-1 opacity-0'
              }`}
            >
              {SOLUTIONS.map((s) => (
                <Link
                  key={s.label}
                  href={s.href}
                  onClick={() => setSolutions(false)}
                  className="block rounded-xl px-3 py-2.5 hover:bg-slate-50"
                >
                  <span className="block text-sm font-medium text-navy">{s.label}</span>
                  <span className="block text-xs text-slate-500">{s.note}</span>
                </Link>
              ))}
            </div>
          </div>
          {LINKS.slice(2).map((l) => (
            <Link key={l.id} href={l.href} className={linkClass(l.id)}>
              {l.label}
              {active === l.id && (
                <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-brand-blue" />
              )}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:text-navy sm:inline-block"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="hidden rounded-full bg-navy px-4 py-2 text-sm font-medium text-white shadow-lg shadow-navy/20 transition hover:-translate-y-0.5 hover:bg-brand-blue sm:inline-block"
          >
            Get started
          </Link>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg text-navy lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`fixed inset-x-0 top-16 bottom-0 overflow-y-auto bg-white/95 px-5 pb-10 backdrop-blur-xl transition-all duration-300 lg:hidden ${
          open ? 'visible opacity-100' : 'invisible -translate-y-2 opacity-0'
        }`}
      >
        <nav aria-label="Mobile" className="flex flex-col divide-y divide-slate-100">
          {[
            ...LINKS.slice(0, 2),
            { href: '/#solutions', id: 'solutions', label: 'Solutions' },
            ...LINKS.slice(2),
          ].map((l, i) => (
            <Link
              key={l.id}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`py-4 text-lg font-medium text-navy ${open ? 'slide-in-up' : ''}`}
              style={{ '--delay': `${i * 40}ms` } as React.CSSProperties}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 grid gap-3">
          <Link
            href="/login"
            onClick={() => setOpen(false)}
            className="rounded-xl border border-slate-200 py-3 text-center font-medium text-navy"
          >
            Login
          </Link>
          <Link
            href="/register"
            onClick={() => setOpen(false)}
            className="rounded-xl bg-navy py-3 text-center font-medium text-white"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
