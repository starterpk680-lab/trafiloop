'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';

const SELECTOR =
  '.reveal, .reveal-blur, .reveal-left, .reveal-right, .reveal-scale, [data-split], [data-observe]';

/**
 * One observer for the whole page: marks elements with data-inview as they
 * scroll into view, which starts their CSS transitions. Elements added later
 * (tabs, carousels) are picked up too.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    (window as { __revealReady?: boolean }).__revealReady = true;
    root.classList.add('js');
    const show = (el: Element) => el.setAttribute('data-inview', '');
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll(SELECTOR).forEach(show);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            show(entry.target);
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    const watch = (scope: ParentNode) =>
      scope.querySelectorAll(SELECTOR).forEach((el) => {
        if (!el.hasAttribute('data-inview')) io.observe(el);
      });
    watch(document);
    const mo = new MutationObserver((records) => {
      for (const r of records)
        r.addedNodes.forEach((n) => {
          if (n instanceof Element) {
            if (n.matches(SELECTOR) && !n.hasAttribute('data-inview')) io.observe(n);
            watch(n);
          }
        });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}

/** True once the element has been on screen. */
export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  { once = true, margin = '0px 0px -10% 0px' } = {},
): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      const frame = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(frame);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { rootMargin: margin, threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, margin]);
  return inView;
}

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';
const subscribeReduce = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
};

/** True when the visitor asked for less motion. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false,
  );
}

/** Counts from 0 to `value` once in view. Shows the final number to screen readers at once. */
export function CountUp({
  value,
  duration = 1400,
  decimals = 0,
  prefix = '',
  suffix = '',
  className,
}: {
  value: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const reduce = usePrefersReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(value * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduce, value, duration]);
  const current = reduce ? value : shown;
  const text = `${prefix}${current.toLocaleString('en', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}${suffix}`;
  const final = `${prefix}${value.toLocaleString('en', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}${suffix}`;
  return (
    <span ref={ref} className={`tabular-nums ${className ?? ''}`}>
      <span aria-hidden>{text}</span>
      <span className="sr-only">{final}</span>
    </span>
  );
}

/** Cycles through phrases with a soft rise. Pauses for reduced motion. */
export function RotatingWords({
  words,
  interval = 2400,
  className,
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [i, setI] = useState(0);
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    if (reduce || words.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [reduce, words.length, interval]);
  return (
    <span className={`relative inline-grid ${className ?? ''}`} aria-live="off">
      {/* The longest word reserves the width so nothing jumps. */}
      <span className="invisible col-start-1 row-start-1" aria-hidden>
        {words.reduce((a, b) => (b.length > a.length ? b : a), '')}
      </span>
      <span key={i} className="fade-swap col-start-1 row-start-1">
        {words[i]}
      </span>
    </span>
  );
}

/** Pulls a button slightly toward the pointer. Off on touch and for reduced motion. */
export function Magnetic({
  children,
  strength = 0.25,
}: {
  children: React.ReactNode;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = usePrefersReducedMotion();
  return (
    <span
      ref={ref}
      className="inline-block transition-transform duration-300 ease-out will-change-transform"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * strength;
        const y = (e.clientY - (r.top + r.height / 2)) * strength;
        ref.current.style.transform = `translate(${x}px, ${y}px)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = '';
      }}
    >
      {children}
    </span>
  );
}
