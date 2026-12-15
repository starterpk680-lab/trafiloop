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
/** How long one letter keeps changing before it settles, in ms. */
const SCRAMBLE_MS = 760;
/** How often a changing letter picks a new glyph, in ms. */
const TICK_MS = 85;

function randomGlyph() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? '#';
}

/**
 * The company name as a large, interactive wordmark. Each letter decodes
 * through code characters when the pointer touches it, the word splits into
 * cyan and violet channels that follow the pointer, and a scan beam tracks it.
 *
 * What shows is always worked out from the real word plus a per-letter
 * "changing until" time, so every letter is certain to settle back.
 */
export function TechWordmark({ word = 'Trafiloop' }: { word?: string }) {
  const letters = [...word];
  const reduce = usePrefersReducedMotion();
  const [noise, setNoise] = useState<Record<number, string>>({});
  const [hot, setHot] = useState<number | null>(null);
  const until = useRef(new Map<number, number>());
  const ticking = useRef<ReturnType<typeof setInterval> | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const tick = useCallback(() => {
    const now = performance.now();
    const next: Record<number, string> = {};
    for (const [index, end] of until.current) {
      if (now < end) next[index] = randomGlyph();
      else until.current.delete(index);
    }
    setNoise(next);
    if (until.current.size === 0 && ticking.current) {
      clearInterval(ticking.current);
      ticking.current = null;
    }
  }, []);

  const scramble = useCallback(
    (index: number, delay = 0) => {
      if (reduce) return;
      const end = performance.now() + delay + SCRAMBLE_MS;
      until.current.set(index, Math.max(until.current.get(index) ?? 0, end));
      if (!ticking.current) ticking.current = setInterval(tick, TICK_MS);
    },
    [reduce, tick],
  );

  // Decode the whole word once when the page opens.
  useEffect(() => {
    letters.forEach((_, i) => scramble(i, 150 + i * 110));
    // letters is derived from word
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scramble, word]);

  // Stop the ticker when the page closes, and never leave noise behind.
  useEffect(
    () => () => {
      if (ticking.current) clearInterval(ticking.current);
      ticking.current = null;
      until.current.clear();
    },
    [],
  );

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = box.current;
    if (!el || reduce) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    el.style.setProperty('--px', `${event.clientX - rect.left}px`);
    el.style.setProperty('--split', `${((x - 0.5) * 8).toFixed(2)}px`);
    el.style.setProperty('--tilt', `${((0.5 - y) * 5).toFixed(2)}deg`);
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
      className="tech-wordmark group/word relative -mx-2 cursor-default px-2 py-2 select-none"
    >
      <span
        aria-hidden
        className="tech-beam pointer-events-none absolute inset-y-0 w-px opacity-0 transition-opacity duration-700 group-hover/word:opacity-100"
      />
      <p aria-label={word} className="tech-word relative leading-[0.95] font-bold tracking-tighter">
        {letters.map((letter, i) => (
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
            style={{ color: letterColor(i, letters.length) }}
          >
            {noise[i] ?? letter}
          </span>
        ))}
      </p>
    </div>
  );
}

/**
 * The panel's background. A faint dot grid sits still. While the pointer is
 * over the panel, a slow star field fades in and keeps drifting toward you,
 * on its own, whether the pointer moves or not, and the dots near the pointer
 * light up softly. A click sends out a slow ring. When the pointer leaves, it
 * fades back out and stops drawing.
 */
export function DotField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    const el = canvas.current;
    const host = el?.parentElement;
    const ctx = el?.getContext('2d');
    if (!el || !host || !ctx) return;

    const GAP = 26;
    const RADIUS = 170;
    const RING_MS = 2600;
    const DEPTH = 1000;
    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;
    let last = 0;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, strength: 0, target: 0 };
    const rings: { x: number; y: number; born: number }[] = [];
    type Star = { x: number; y: number; z: number; hue: number; phase: number };
    let stars: Star[] = [];

    const newStar = (z = Math.random() * DEPTH): Star => ({
      x: (Math.random() - 0.5) * width * 2.2,
      y: (Math.random() - 0.5) * height * 2.2,
      z,
      hue: 200 + Math.random() * 90,
      phase: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = host.clientWidth;
      height = host.clientHeight;
      el.width = width * ratio;
      el.height = height * ratio;
      el.style.width = `${width}px`;
      el.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(260, Math.round((width * height) / 3200));
      stars = Array.from({ length: count }, () => newStar());
      draw(performance.now(), 0);
    };

    const draw = (now: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      pointer.strength += (pointer.target - pointer.strength) * 0.035;
      for (let i = rings.length - 1; i >= 0; i -= 1) {
        if (now - rings[i]!.born > RING_MS) rings.splice(i, 1);
      }

      // Stars: drift slowly toward the viewer from a point that leans
      // gently toward the pointer.
      const show = pointer.strength;
      if (show > 0.01) {
        const cx = width / 2 + (pointer.x > -999 ? (pointer.x - width / 2) * 0.15 : 0);
        const cy = height / 2 + (pointer.y > -999 ? (pointer.y - height / 2) * 0.15 : 0);
        const speed = 0.045 * dt;
        for (let i = 0; i < stars.length; i += 1) {
          const star = stars[i]!;
          star.z -= speed;
          if (star.z <= 1) {
            stars[i] = newStar(DEPTH);
            continue;
          }
          const k = 260 / star.z;
          const sx = cx + star.x * k;
          const sy = cy + star.y * k;
          if (sx < -10 || sx > width + 10 || sy < -10 || sy > height + 10) {
            stars[i] = newStar(DEPTH);
            continue;
          }
          const near = 1 - star.z / DEPTH;
          const twinkle = 0.75 + 0.25 * Math.sin(now / 900 + star.phase);
          const size = 0.4 + near * 1.8;
          ctx.fillStyle = `hsla(${star.hue}, 90%, ${72 + near * 20}%, ${show * near * twinkle * 0.95})`;
          ctx.beginPath();
          ctx.arc(sx, sy, size, 0, Math.PI * 2);
          ctx.fill();
          if (near > 0.75) {
            ctx.fillStyle = `hsla(${star.hue}, 95%, 75%, ${show * (near - 0.75) * 0.5})`;
            ctx.beginPath();
            ctx.arc(sx, sy, size * 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // The dot grid, lit softly around the pointer and by rings.
      for (let y = GAP / 2; y < height; y += GAP) {
        for (let x = GAP / 2; x < width; x += GAP) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          let glow = dist < RADIUS ? (1 - dist / RADIUS) ** 2 * show * 0.8 : 0;
          for (const ring of rings) {
            const age = (now - ring.born) / RING_MS;
            const r = age * 460;
            const d = Math.abs(Math.hypot(x - ring.x, y - ring.y) - r);
            if (d < 30) glow = Math.max(glow, (1 - d / 30) * (1 - age) * 0.9);
          }
          const push = glow * 7;
          const px = dist ? x + (dx / dist) * push : x;
          const py = dist ? y + (dy / dist) * push : y;
          const size = 0.85 + glow * 2.1;
          const hue = 195 + (x / width) * 80;
          ctx.fillStyle =
            glow > 0.02
              ? `hsla(${hue}, 95%, 68%, ${0.16 + glow * 0.7})`
              : 'rgba(148, 163, 184, 0.14)';
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (show > 0.05) {
        const g = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          RADIUS * 1.2,
        );
        g.addColorStop(0, `rgba(37, 99, 235, ${0.14 * show})`);
        g.addColorStop(1, 'rgba(37, 99, 235, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(
          pointer.x - RADIUS * 1.2,
          pointer.y - RADIUS * 1.2,
          RADIUS * 2.4,
          RADIUS * 2.4,
        );
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(now - (last || now), 50);
      last = now;
      draw(now, dt);
      if (pointer.target === 0 && pointer.strength < 0.01 && rings.length === 0) {
        running = false;
        last = 0;
        draw(now, 0);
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
      if (pointer.target === 0 && pointer.strength < 0.05) {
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
    host.addEventListener('pointerenter', onMove);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointerdown', onDown);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener('pointerenter', onMove);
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
