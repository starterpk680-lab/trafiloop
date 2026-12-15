'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/components/landing/motion';

/** White fading to indigo and cyan along the word. */
function letterColor(index: number, count: number): string {
  const t = count > 1 ? index / (count - 1) : 0;
  const stops = [
    [255, 255, 255],
    [199, 210, 254],
    [103, 232, 249],
  ] as const;
  const [a, b, local] = t < 0.5 ? [stops[0], stops[1], t * 2] : [stops[1], stops[2], (t - 0.5) * 2];
  const mix = a.map((v, k) => Math.round(v + (b[k]! - v) * local));
  return `rgb(${mix.join(' ')})`;
}

const GLYPHS = '01<>/{}[]#$%&*+=?ABCDEFXYZ';
const FRAMES = 9;
const FRAME_MS = 38;

function randomGlyph() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? '#';
}

/**
 * The company name as a large, interactive wordmark. Each letter decodes
 * through code characters when the pointer touches it, the word splits into
 * cyan and violet channels that follow the pointer, and a scan beam tracks it.
 */
export function TechWordmark({ word = 'Trafiloop' }: { word?: string }) {
  const letters = [...word];
  const reduce = usePrefersReducedMotion();
  const [shown, setShown] = useState<string[]>(letters);
  const [hot, setHot] = useState<number | null>(null);
  const timers = useRef(new Map<number, ReturnType<typeof setInterval>>());
  const box = useRef<HTMLDivElement>(null);

  const scramble = useCallback(
    (index: number, delay = 0) => {
      if (reduce || timers.current.has(index)) return;
      const start = () => {
        let frame = 0;
        const timer = setInterval(() => {
          frame += 1;
          setShown((prev) => {
            const next = [...prev];
            next[index] = frame >= FRAMES ? (letters[index] ?? '') : randomGlyph();
            return next;
          });
          if (frame >= FRAMES) {
            clearInterval(timer);
            timers.current.delete(index);
          }
        }, FRAME_MS);
        timers.current.set(index, timer);
      };
      if (delay) setTimeout(start, delay);
      else start();
    },
    // letters is derived from word
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reduce, word],
  );

  // Decode the whole word once when the page opens.
  useEffect(() => {
    const all = timers.current;
    letters.forEach((_, i) => scramble(i, 120 + i * 70));
    return () => {
      all.forEach((t) => clearInterval(t));
      all.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scramble]);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = box.current;
    if (!el || reduce) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    el.style.setProperty('--px', `${event.clientX - rect.left}px`);
    el.style.setProperty('--split', `${((x - 0.5) * 10).toFixed(2)}px`);
    el.style.setProperty('--tilt', `${((0.5 - y) * 6).toFixed(2)}deg`);
  };

  const onLeave = () => {
    const el = box.current;
    setHot(null);
    if (!el) return;
    el.style.setProperty('--split', '0px');
    el.style.setProperty('--tilt', '0deg');
  };

  return (
    <div
      ref={box}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="tech-wordmark group/word relative -mx-2 cursor-default px-2 py-1 select-none"
    >
      <span
        aria-hidden
        className="tech-beam pointer-events-none absolute inset-y-0 w-px opacity-0 transition-opacity duration-300 group-hover/word:opacity-100"
      />
      <p
        aria-label={word}
        className="tech-word relative text-6xl leading-none font-bold tracking-tighter xl:text-7xl 2xl:text-8xl"
      >
        {shown.map((char, i) => (
          <span
            key={i}
            aria-hidden
            onPointerEnter={() => {
              setHot(i);
              scramble(i);
            }}
            data-hot={hot === i ? '' : undefined}
            data-near={hot !== null && Math.abs(hot - i) === 1 ? '' : undefined}
            className="tech-letter inline-block"
            style={{ color: letterColor(i, shown.length) }}
          >
            {char}
          </span>
        ))}
      </p>
    </div>
  );
}

/**
 * A field of dots behind a panel that light up, swell and push away around the
 * pointer. A click sends out a ring. Draws nothing while idle.
 */
export function DotField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    const el = canvas.current;
    const host = el?.parentElement;
    const ctx = el?.getContext('2d');
    if (!el || !host || !ctx) return;

    const GAP = 24;
    const RADIUS = 150;
    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, strength: 0, target: 0 };
    const rings: { x: number; y: number; born: number }[] = [];

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = host.clientWidth;
      height = host.clientHeight;
      el.width = width * ratio;
      el.height = height * ratio;
      el.style.width = `${width}px`;
      el.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      pointer.x += (pointer.tx - pointer.x) * 0.18;
      pointer.y += (pointer.ty - pointer.y) * 0.18;
      pointer.strength += (pointer.target - pointer.strength) * 0.08;
      for (let i = rings.length - 1; i >= 0; i -= 1) {
        if (now - rings[i]!.born > 1400) rings.splice(i, 1);
      }
      for (let y = GAP / 2; y < height; y += GAP) {
        for (let x = GAP / 2; x < width; x += GAP) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          let glow = dist < RADIUS ? (1 - dist / RADIUS) ** 2 * pointer.strength : 0;
          for (const ring of rings) {
            const age = (now - ring.born) / 1400;
            const r = age * 420;
            const d = Math.abs(Math.hypot(x - ring.x, y - ring.y) - r);
            if (d < 26) glow = Math.max(glow, (1 - d / 26) * (1 - age));
          }
          const push = glow * 10;
          const px = dist ? x + (dx / dist) * push : x;
          const py = dist ? y + (dy / dist) * push : y;
          const size = 0.9 + glow * 2.6;
          const hue = 195 + (x / width) * 80;
          ctx.fillStyle =
            glow > 0.02
              ? `hsla(${hue}, 95%, 68%, ${0.18 + glow * 0.8})`
              : 'rgba(148, 163, 184, 0.16)';
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Faint links between lit dots near the pointer.
      if (pointer.strength > 0.05) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, RADIUS);
        g.addColorStop(0, `rgba(37, 99, 235, ${0.18 * pointer.strength})`);
        g.addColorStop(1, 'rgba(37, 99, 235, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(pointer.x - RADIUS, pointer.y - RADIUS, RADIUS * 2, RADIUS * 2);
      }
    };

    const loop = (now: number) => {
      draw(now);
      if (pointer.target === 0 && pointer.strength < 0.01 && rings.length === 0) {
        running = false;
        draw(now);
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (reduce || running) return;
      running = true;
      frame = requestAnimationFrame(loop);
    };

    const local = (event: globalThis.PointerEvent) => {
      const rect = host.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const onMove = (event: globalThis.PointerEvent) => {
      const p = local(event);
      if (pointer.target === 0) {
        pointer.x = p.x;
        pointer.y = p.y;
      }
      pointer.tx = p.x;
      pointer.ty = p.y;
      pointer.target = 1;
      wake();
    };
    const onLeave = () => {
      pointer.target = 0;
      wake();
    };
    const onDown = (event: globalThis.PointerEvent) => {
      const p = local(event);
      rings.push({ x: p.x, y: p.y, born: performance.now() });
      wake();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointerdown', onDown);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointerdown', onDown);
    };
  }, [reduce]);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0" />;
}

/** Feature card with a light that follows the pointer across it. */
export function SpotlightCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  return (
    <li
      ref={ref}
      onPointerMove={(event) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--sx', `${event.clientX - rect.left}px`);
        el.style.setProperty('--sy', `${event.clientY - rect.top}px`);
      }}
      className="spotlight-card glow-card group/card relative flex gap-4 overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
    >
      {children}
    </li>
  );
}
