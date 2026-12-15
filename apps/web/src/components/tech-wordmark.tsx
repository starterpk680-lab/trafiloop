'use client';

import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/components/landing/motion';

/**
 * The company name drawn like a pen tool. On its own the outline is traced
 * around every letter, the word fills in, holds, and the pen traces it
 * again, without end. When the pointer comes over it, the word stays filled,
 * a light inside the letters follows the pointer, and the outline turns into
 * a moving selection line, as in a design app.
 */
export function TechWordmark({ word = 'Trafiloop' }: { word?: string }) {
  const reduce = usePrefersReducedMotion();
  const [hover, setHover] = useState(false);
  const box = useRef<SVGSVGElement>(null);
  const id = useId().replace(/:/g, '');

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    const el = box.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--lx', `${x.toFixed(1)}%`);
    el.style.setProperty('--ly', `${y.toFixed(1)}%`);
    const light = el.querySelector<SVGRadialGradientElement>(`#${id}-light`);
    light?.setAttribute('cx', `${x.toFixed(1)}%`);
    light?.setAttribute('cy', `${y.toFixed(1)}%`);
  };

  const text = (props: Record<string, string | number | undefined>) => (
    <text
      x="0"
      y="96"
      textLength="560"
      lengthAdjust="spacingAndGlyphs"
      fontSize="122"
      fontWeight="800"
      letterSpacing="-4"
      {...props}
    >
      {word}
    </text>
  );

  return (
    <svg
      ref={box}
      role="img"
      aria-label={word}
      viewBox="-6 -6 572 126"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onPointerMove={onMove}
      data-hover={hover ? '' : undefined}
      data-still={reduce ? '' : undefined}
      className="pen-word -mx-1 block w-full overflow-visible select-none"
    >
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#c7d2fe" />
          <stop offset="1" stopColor="#67e8f9" />
        </linearGradient>
        <linearGradient id={`${id}-ink`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#67e8f9" />
          <stop offset="0.5" stopColor="#a78bfa" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <radialGradient id={`${id}-light`} cx="50%" cy="50%" r="38%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#67e8f9" />
          <stop offset="1" stopColor="#6d28d9" />
        </radialGradient>
      </defs>
      {/* A faint guide outline that is always there. */}
      {text({
        className: 'pen-guide',
        fill: 'none',
        stroke: 'rgb(148 163 184 / 0.28)',
        strokeWidth: 1,
      })}
      {/* The fill that comes and goes with the pen. */}
      {text({ className: 'pen-fill', fill: `url(#${id}-fill)` })}
      {/* The light that follows the pointer on hover. */}
      {text({ className: 'pen-light', fill: `url(#${id}-light)` })}
      {/* The pen line itself. */}
      {text({
        className: 'pen-ink',
        fill: 'none',
        stroke: `url(#${id}-ink)`,
        strokeWidth: 2.2,
        strokeLinejoin: 'round',
        strokeLinecap: 'round',
      })}
    </svg>
  );
}

/**
 * The panel's background: a slow star field that keeps drifting toward you
 * without end, whether the pointer is there or not. With the pointer over
 * the panel the stars brighten and lean toward it, and the dots near it
 * light up softly. A click sends out a slow ring. It only stops when the
 * panel is off screen or the reader asked for reduced motion.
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
      const bright = 0.7 + 0.3 * show;
      {
        const cx = width / 2 + (pointer.x > -999 ? (pointer.x - width / 2) * 0.15 : 0);
        const cy = height / 2 + (pointer.y > -999 ? (pointer.y - height / 2) * 0.15 : 0);
        const speed = (0.03 + 0.025 * show) * dt;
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
          ctx.fillStyle = `hsla(${star.hue}, 90%, ${72 + near * 20}%, ${bright * near * twinkle * 0.95})`;
          ctx.beginPath();
          ctx.arc(sx, sy, size, 0, Math.PI * 2);
          ctx.fill();
          if (near > 0.75) {
            ctx.fillStyle = `hsla(${star.hue}, 95%, 75%, ${bright * (near - 0.75) * 0.5})`;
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

    let visible = true;
    const loop = (now: number) => {
      const dt = Math.min(now - (last || now), 50);
      last = now;
      if (width > 0) draw(now, dt);
      if (!visible) {
        running = false;
        last = 0;
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (reduce || running || !visible) return;
      running = true;
      frame = requestAnimationFrame(loop);
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      wake();
    });
    seen.observe(host);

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
    wake();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      seen.disconnect();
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
