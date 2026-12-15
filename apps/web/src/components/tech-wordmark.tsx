'use client';

import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/components/landing/motion';

type Pt = { x: number; y: number };

const W = 560; // word width in SVG units
const BASE = 176; // word baseline
const CYCLE = 12000; // ms for one full drawing loop

// The arc over the word, as in a pen-tool icon: two end anchors and one top
// anchor with a level handle on each side.
const START: Pt = { x: 2, y: 128 };
const END: Pt = { x: W - 2, y: 128 };
const TOP: Pt = { x: W / 2, y: 26 };
const HANDLE = 150;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function arcPath(top: Pt, h1: Pt, h2: Pt) {
  return `M${START.x},${START.y} C${START.x},${START.y - 60} ${h1.x},${h1.y} ${top.x},${top.y} C${h2.x},${h2.y} ${END.x},${END.y - 60} ${END.x},${END.y}`;
}

/**
 * The company name drawn the way a designer draws with a pen tool. A pen
 * nib travels along a curve over the word, laying down the path; square
 * anchor points appear as it passes them, the top anchor shows its two
 * handles, and the word inks in under the pen. It holds, the curve breathes
 * a little, then fades and draws again, without end.
 *
 * With the pointer over it, the pen follows the pointer, the top anchor is
 * pulled toward it with its handles turning to match, the nearest anchor is
 * selected, and a light follows the pointer inside the letters.
 */
export function TechWordmark({ word = 'Trafiloop' }: { word?: string }) {
  const reduce = usePrefersReducedMotion();
  const id = useId().replace(/:/g, '');
  const svg = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState(false);
  const hoverRef = useRef(false);
  const pointer = useRef<Pt>({ x: TOP.x, y: TOP.y });

  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const q = <T extends Element>(name: string) => root.querySelector<T>(`[data-pen="${name}"]`)!;
    const path = q<SVGPathElement>('path');
    const guide = q<SVGPathElement>('guide');
    const reveal = q<SVGRectElement>('reveal');
    const nib = q<SVGGElement>('nib');
    const fill = q<SVGTextElement>('fill');
    const light = q<SVGTextElement>('light');
    const lightGrad = root.querySelector<SVGRadialGradientElement>(`#${id}-light`)!;
    const anchors = ['a0', 'a1', 'a2'].map((n) => q<SVGRectElement>(n));
    const handles = ['h1', 'h2'].map((n) => q<SVGRectElement>(n));
    const handleLines = ['l1', 'l2'].map((n) => q<SVGLineElement>(n));

    // Smoothed values, so every change glides.
    const cur = { top: { ...TOP }, nib: { ...START }, hover: 0, reveal: 0, show: 0 };
    let frame = 0;
    let start = performance.now();

    const place = (el: SVGRectElement, p: Pt, size: number) => {
      el.setAttribute('x', (p.x - size / 2).toFixed(1));
      el.setAttribute('y', (p.y - size / 2).toFixed(1));
      el.setAttribute('width', size.toFixed(1));
      el.setAttribute('height', size.toFixed(1));
    };

    const render = (now: number) => {
      const hov = hoverRef.current && !reduce;
      cur.hover += ((hov ? 1 : 0) - cur.hover) * 0.06;
      const k = cur.hover;
      const t = reduce ? 0.6 : ((now - start) % CYCLE) / CYCLE;

      // Drawing phase 0 to 0.45, hold to 0.8, fade to 1.
      const draw = reduce ? 1 : ease(clamp01(t / 0.45));
      const fade = reduce ? 1 : t < 0.8 ? 1 : 1 - ease(clamp01((t - 0.8) / 0.2));
      const breathe = Math.sin(now / 1400) * 10 * (1 - k);

      // The top anchor: still, breathing, or pulled toward the pointer.
      const p = pointer.current;
      const targetTop = {
        x: lerp(TOP.x, lerp(TOP.x, p.x, 0.45), k),
        y: lerp(TOP.y + breathe * 0.4, Math.min(lerp(TOP.y, p.y, 0.45), 120), k),
      };
      cur.top.x += (targetTop.x - cur.top.x) * 0.08;
      cur.top.y += (targetTop.y - cur.top.y) * 0.08;
      const tilt = k * Math.atan2(p.y - cur.top.y, p.x - cur.top.x) * 0.25;
      const len = HANDLE + breathe + k * 30;
      const h1 = { x: cur.top.x - Math.cos(tilt) * len, y: cur.top.y - Math.sin(tilt) * len };
      const h2 = { x: cur.top.x + Math.cos(tilt) * len, y: cur.top.y + Math.sin(tilt) * len };
      const d = arcPath(cur.top, h1, h2);
      path.setAttribute('d', d);
      guide.setAttribute('d', d);

      const total = path.getTotalLength();
      const drawn = lerp(draw, 1, k);
      path.style.strokeDasharray = `${total}`;
      path.style.strokeDashoffset = `${total * (1 - drawn)}`;
      const show = lerp(fade, 1, k);
      cur.show += (show - cur.show) * 0.12;
      path.style.opacity = `${cur.show}`;

      // The pen: on the path while drawing, resting at the end, or at the pointer.
      const onPath = path.getPointAtLength(total * drawn);
      const restBob = t > 0.45 && t < 0.8 ? Math.sin(now / 500) * 2 : 0;
      const target = {
        x: lerp(onPath.x, p.x, k),
        y: lerp(onPath.y + restBob, p.y, k),
      };
      cur.nib.x += (target.x - cur.nib.x) * (k > 0.05 ? 0.14 : 0.35);
      cur.nib.y += (target.y - cur.nib.y) * (k > 0.05 ? 0.14 : 0.35);
      nib.setAttribute('transform', `translate(${cur.nib.x.toFixed(1)} ${cur.nib.y.toFixed(1)})`);
      nib.style.opacity = `${Math.min(cur.show * 1.4, 1)}`;

      // The word inks in under the pen.
      const revealTo = lerp(onPath.x + 12, W + 20, k);
      cur.reveal += (revealTo - cur.reveal) * 0.2;
      reveal.setAttribute(
        'width',
        `${Math.max(0, cur.reveal * (fade < 1 ? fade : 1) + 10).toFixed(1)}`,
      );
      fill.style.opacity = `${0.12 + 0.88 * cur.show}`;
      light.style.opacity = `${k * 0.95}`;
      lightGrad.setAttribute('cx', `${((p.x / W) * 100).toFixed(1)}%`);
      lightGrad.setAttribute('cy', `${(((p.y - 60) / 130) * 100).toFixed(1)}%`);

      // Anchors appear as the pen reaches them; the nearest is selected on hover.
      const points = [START, cur.top, END];
      const at = [0, 0.5, 1];
      let nearest = -1;
      if (k > 0.3) {
        let best = Infinity;
        points.forEach((pt, i) => {
          const dd = Math.hypot(pt.x - p.x, pt.y - p.y);
          if (dd < best) {
            best = dd;
            nearest = i;
          }
        });
      }
      anchors.forEach((el, i) => {
        const on = clamp01((drawn - at[i]!) * 12 + 1) * cur.show;
        const selected = i === nearest;
        place(el, points[i]!, selected ? 15 : 11);
        el.style.opacity = `${on}`;
        el.setAttribute('data-selected', selected ? 'true' : 'false');
      });
      const handlesOn = clamp01((drawn - 0.5) * 6) * cur.show;
      [h1, h2].forEach((h, i) => {
        place(handles[i]!, h, 9);
        handles[i]!.style.opacity = `${handlesOn}`;
        const line = handleLines[i]!;
        line.setAttribute('x1', cur.top.x.toFixed(1));
        line.setAttribute('y1', cur.top.y.toFixed(1));
        line.setAttribute('x2', h.x.toFixed(1));
        line.setAttribute('y2', h.y.toFixed(1));
        line.style.opacity = `${handlesOn}`;
      });
    };

    const loop = (now: number) => {
      render(now);
      frame = requestAnimationFrame(loop);
    };
    if (reduce) render(performance.now());
    else frame = requestAnimationFrame(loop);
    const restart = () => {
      start = performance.now();
    };
    root.addEventListener('pen-restart', restart);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener('pen-restart', restart);
    };
  }, [reduce, id]);

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    const el = svg.current;
    if (!el) return;
    const m = el.getScreenCTM();
    if (!m) return;
    const pt = new DOMPoint(event.clientX, event.clientY).matrixTransform(m.inverse());
    pointer.current = { x: pt.x, y: pt.y };
  };

  const text = (props: Record<string, string | number | undefined>) => (
    <text
      x="0"
      y={BASE}
      textLength={W}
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
      ref={svg}
      role="img"
      aria-label={word}
      viewBox="-14 -6 588 210"
      onPointerEnter={(event) => {
        onMove(event);
        hoverRef.current = true;
        setHover(true);
      }}
      onPointerMove={onMove}
      onPointerLeave={() => {
        hoverRef.current = false;
        setHover(false);
        svg.current?.dispatchEvent(new Event('pen-restart'));
      }}
      data-hover={hover ? '' : undefined}
      className="pen-word -mx-3 block w-full overflow-visible select-none"
      style={{ cursor: hover ? 'none' : undefined }}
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
        <linearGradient id={`${id}-nib`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.5" stopColor="#22d3ee" />
          <stop offset="0.5" stopColor="#7c3aed" />
        </linearGradient>
        <radialGradient id={`${id}-light`} cx="50%" cy="50%" r="38%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#67e8f9" />
          <stop offset="1" stopColor="#a5b4fc" />
        </radialGradient>
        <clipPath id={`${id}-reveal`}>
          <rect data-pen="reveal" x="-20" y="-10" width="0" height="230" />
        </clipPath>
      </defs>

      {/* The word: a faint outline always, ink under the pen, light on hover. */}
      {text({
        className: 'pen-guide',
        fill: 'none',
        stroke: 'rgb(148 163 184 / 0.3)',
        strokeWidth: 1,
      })}
      <g clipPath={`url(#${id}-reveal)`}>
        {text({ 'data-pen': 'fill', fill: `url(#${id}-fill)` })}
      </g>
      {text({ 'data-pen': 'light', fill: `url(#${id}-light)`, opacity: 0 })}

      {/* The vector path, its handles and anchors. */}
      <path
        data-pen="guide"
        fill="none"
        stroke="rgb(148 163 184 / 0.14)"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <path
        data-pen="path"
        className="pen-path"
        fill="none"
        stroke={`url(#${id}-ink)`}
        strokeWidth="3"
        strokeLinecap="round"
      />
      {['l1', 'l2'].map((n) => (
        <line key={n} data-pen={n} stroke="rgb(226 232 240 / 0.85)" strokeWidth="1.5" />
      ))}
      {['h1', 'h2'].map((n) => (
        <rect key={n} data-pen={n} className="pen-handle" />
      ))}
      {['a0', 'a1', 'a2'].map((n) => (
        <rect key={n} data-pen={n} className="pen-anchor" />
      ))}

      {/* The pen nib, tip at 0,0, two-tone like a pen-tool icon. */}
      <g data-pen="nib" className="pen-nib">
        <path
          d="M0 0 L-11 -19 L-8.5 -36 L8.5 -36 L11 -19 Z"
          fill={`url(#${id}-nib)`}
          stroke="#0f172a"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M0 -1 L0 -17" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="0" cy="-19" r="3" fill="#0f172a" />
        <rect
          x="-10"
          y="-47"
          width="20"
          height="10"
          rx="2"
          fill="#1e293b"
          stroke="#64748b"
          strokeWidth="1"
        />
      </g>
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
