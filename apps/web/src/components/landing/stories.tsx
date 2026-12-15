'use client';

import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SCENARIOS, TESTIMONIALS } from './content';
import { usePrefersReducedMotion } from './motion';

/**
 * Shows real testimonials once TESTIMONIALS has entries. Until then it
 * shows the situations the product is designed for, labelled as such.
 */
export function StoriesCarousel() {
  const real = TESTIMONIALS.length > 0;
  const items = real
    ? TESTIMONIALS.map((t) => ({ title: `${t.name}, ${t.role}`, text: t.quote, meta: t.institute }))
    : SCENARIOS.map((s) => ({ title: s.title, text: s.text, meta: 'A situation we designed for' }));
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    if (paused || reduce) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [paused, reduce, items.length]);

  const go = (d: number) => setIndex((i) => (i + d + items.length) % items.length);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {items.map((it, i) => (
            <figure
              key={it.title}
              aria-hidden={i !== index}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}`}
              className="w-full shrink-0 px-1"
            >
              <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12">
                <Quote aria-hidden className="mx-auto size-8 text-brand-blue/30" />
                <p className="mt-3 text-xs font-medium tracking-widest text-brand-purple uppercase">
                  {it.meta}
                </p>
                <figcaption className="mt-2 text-xl font-semibold text-navy sm:text-2xl">
                  {it.title}
                </figcaption>
                <blockquote className="mt-4 text-lg leading-relaxed text-slate-600">
                  {it.text}
                </blockquote>
              </div>
            </figure>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous"
          className="grid size-10 place-items-center rounded-full border border-slate-200 bg-white text-navy transition hover:-translate-x-0.5 hover:shadow"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <div className="flex gap-2">
          {items.map((it, i) => (
            <button
              key={it.title}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show ${i + 1}`}
              aria-current={i === index}
              className={`h-2 rounded-full transition-all duration-300 ${i === index ? 'w-8 bg-brand-blue' : 'w-2 bg-slate-300 hover:bg-slate-400'}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next"
          className="grid size-10 place-items-center rounded-full border border-slate-200 bg-white text-navy transition hover:translate-x-0.5 hover:shadow"
        >
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>
      {!real && (
        <p className="mt-4 text-center text-xs text-slate-400">
          Reviews from institutes using Trafiloop will appear here once they share them.
        </p>
      )}
    </div>
  );
}
