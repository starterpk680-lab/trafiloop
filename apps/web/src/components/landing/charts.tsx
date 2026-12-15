'use client';

import { useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useInView } from './motion';

/*
 * Small SVG charts for the landing page. No chart library: they draw in
 * view, show a tooltip on hover, focus or tap, and scale to any width.
 */

export interface Point {
  label: string;
  value: number;
}

const fmt = (n: number, unit = '') => `${n.toLocaleString('en')}${unit}`;

function Tooltip({ x, y, title, value }: { x: number; y: number; title: string; value: string }) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-white/10 bg-navy px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg"
      style={{ left: `${x}%`, top: `${y}%`, marginTop: -8 }}
    >
      <span className="text-white/60">{title}</span> <span className="font-semibold">{value}</span>
    </div>
  );
}

interface LineChartProps {
  data: Point[];
  color?: string;
  unit?: string;
  area?: boolean;
  height?: number;
  /** Width of the drawing; wider suits wide panels. */
  width?: number;
  /** Second series drawn dashed, for comparison. */
  compare?: Point[];
  compareLabel?: string;
  label: string;
}

/** A line or area chart. */
export function LineChart({
  data,
  color = '#2563eb',
  unit = '',
  area = false,
  height = 180,
  width = 400,
  compare,
  compareLabel,
  label,
}: LineChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [active, setActive] = useState<number | null>(null);
  const gradientId = useId();
  const W = width;
  const H = height;
  const pad = { t: 12, r: 8, b: 24, l: 8 };
  const all = [...data, ...(compare ?? [])].map((d) => d.value);
  const max = Math.max(...all) * 1.12;
  const min = Math.min(...all) * 0.8;
  const x = (i: number) => pad.l + (i * (W - pad.l - pad.r)) / Math.max(1, data.length - 1);
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);
  const path = (pts: Point[]) =>
    pts
      .map((d, i) => {
        if (i === 0) return `M${x(0)},${y(d.value)}`;
        const px = x(i - 1);
        const py = y(pts[i - 1]!.value);
        const cx = (px + x(i)) / 2;
        return `C${cx},${py} ${cx},${y(d.value)} ${x(i)},${y(d.value)}`;
      })
      .join(' ');
  const line = path(data);
  const fill = `${line} L${x(data.length - 1)},${H - pad.b} L${x(0)},${H - pad.b} Z`;

  return (
    <div ref={ref} className="relative" data-inview={inView ? '' : undefined}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full overflow-visible"
        role="img"
        aria-label={`${label}: ${data.map((d) => `${d.label} ${fmt(d.value, unit)}`).join(', ')}`}
        onPointerLeave={() => setActive(null)}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={pad.l}
            x2={W - pad.r}
            y1={pad.t + f * (H - pad.t - pad.b)}
            y2={pad.t + f * (H - pad.t - pad.b)}
            stroke="currentColor"
            strokeOpacity="0.08"
          />
        ))}
        {area && <path d={fill} fill={`url(#${gradientId})`} className="chart-area" />}
        {compare && (
          <path
            d={path(compare)}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeDasharray="4 5"
          />
        )}
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth="2.75"
          strokeLinecap="round"
          pathLength={1}
          className="chart-line"
        />
        {data.map((d, i) => (
          <g key={d.label}>
            <circle
              cx={x(i)}
              cy={y(d.value)}
              r={active === i ? 5 : 3}
              fill="white"
              stroke={color}
              strokeWidth="2"
              className="transition-all"
              opacity={inView ? 1 : 0}
              style={{ transitionDelay: `${800 + i * 60}ms` }}
            />
            <text
              x={x(i)}
              y={H - 6}
              textAnchor="middle"
              className="fill-current text-[10px] opacity-50"
            >
              {d.label}
            </text>
            {/* Wide invisible hit area for each point. */}
            <rect
              x={x(i) - W / data.length / 2}
              y={0}
              width={W / data.length}
              height={H}
              fill="transparent"
              tabIndex={0}
              aria-label={`${d.label}: ${fmt(d.value, unit)}`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(i)}
              className="cursor-pointer outline-none"
            />
          </g>
        ))}
      </svg>
      {active !== null && (
        <Tooltip
          x={(x(active) / W) * 100}
          y={(y(data[active]!.value) / H) * 100}
          title={data[active]!.label}
          value={`${fmt(data[active]!.value, unit)}${
            compare?.[active]
              ? ` · ${compareLabel ?? 'before'} ${fmt(compare[active]!.value, unit)}`
              : ''
          }`}
        />
      )}
    </div>
  );
}

/** A bar chart whose bars grow from the bottom. */
export function BarChart({
  data,
  color = '#2563eb',
  highlightColor = '#6d28d9',
  unit = '',
  height = 180,
  width = 400,
  label,
}: {
  data: Point[];
  color?: string;
  highlightColor?: string;
  unit?: string;
  height?: number;
  width?: number;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [active, setActive] = useState<number | null>(null);
  const W = width;
  const H = height;
  const pad = { t: 12, b: 24 };
  const max = Math.max(...data.map((d) => d.value)) * 1.1;
  const slot = W / data.length;
  const bw = Math.min(28, slot * 0.56);
  const top = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const best = data.reduce((b, d, i) => (d.value > data[b]!.value ? i : b), 0);

  return (
    <div ref={ref} className="relative" data-inview={inView ? '' : undefined}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full overflow-visible"
        role="img"
        aria-label={`${label}: ${data.map((d) => `${d.label} ${fmt(d.value, unit)}`).join(', ')}`}
        onPointerLeave={() => setActive(null)}
      >
        {data.map((d, i) => {
          const cx = slot * i + slot / 2;
          return (
            <g key={d.label}>
              <rect
                x={cx - bw / 2}
                y={pad.t}
                width={bw}
                height={H - pad.t - pad.b}
                rx="6"
                fill="currentColor"
                opacity="0.05"
              />
              <rect
                x={cx - bw / 2}
                y={top(d.value)}
                width={bw}
                height={H - pad.b - top(d.value)}
                rx="6"
                fill={i === best ? highlightColor : color}
                opacity={active === null || active === i ? 1 : 0.45}
                className="chart-bar transition-opacity"
                style={{ '--delay': `${i * 70}ms` } as CSSProperties}
              />
              <text
                x={cx}
                y={H - 6}
                textAnchor="middle"
                className="fill-current text-[10px] opacity-50"
              >
                {d.label}
              </text>
              <rect
                x={slot * i}
                y={0}
                width={slot}
                height={H}
                fill="transparent"
                tabIndex={0}
                aria-label={`${d.label}: ${fmt(d.value, unit)}`}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
                className="cursor-pointer outline-none"
              />
            </g>
          );
        })}
      </svg>
      {active !== null && (
        <Tooltip
          x={((slot * active + slot / 2) / W) * 100}
          y={(top(data[active]!.value) / H) * 100}
          title={data[active]!.label}
          value={fmt(data[active]!.value, unit)}
        />
      )}
    </div>
  );
}

export interface Slice {
  label: string;
  value: number;
  color: string;
}

/** A donut that fills slice by slice. */
export function DonutChart({
  data,
  centerLabel,
  label,
  size = 180,
}: {
  data: Slice[];
  centerLabel?: string;
  label: string;
  size?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [active, setActive] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = 70;
  const c = 2 * Math.PI * r;
  const arcs = useMemo(
    () =>
      data.map((d, i) => ({
        ...d,
        len: (d.value / total) * c,
        offset: data.slice(0, i).reduce((s, x) => s + (x.value / total) * c, 0),
      })),
    [data, total, c],
  );
  const shown = active === null ? null : data[active]!;

  return (
    <div ref={ref} className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 180 180"
          className="size-full -rotate-90"
          role="img"
          aria-label={`${label}: ${data.map((d) => `${d.label} ${Math.round((d.value / total) * 100)}%`).join(', ')}`}
        >
          <circle
            cx="90"
            cy="90"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.07"
            strokeWidth="18"
          />
          {arcs.map((a, i) => (
            <circle
              key={a.label}
              cx="90"
              cy="90"
              r={r}
              fill="none"
              stroke={a.color}
              strokeWidth={active === i ? 22 : 18}
              strokeDasharray={inView ? `${Math.max(0, a.len - 2)} ${c}` : `0 ${c}`}
              strokeDashoffset={-a.offset}
              className="chart-arc cursor-pointer transition-[stroke-width]"
              style={{ '--delay': `${i * 250}ms` } as CSSProperties}
              tabIndex={0}
              aria-label={`${a.label}: ${Math.round((a.value / total) * 100)}%`}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-semibold tabular-nums">
            {shown ? `${Math.round((shown.value / total) * 100)}%` : total.toLocaleString('en')}
          </span>
          <span className="text-xs opacity-60">
            {shown ? shown.label : (centerLabel ?? 'total')}
          </span>
        </div>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {data.map((d, i) => (
          <li
            key={d.label}
            className={`flex items-center justify-between gap-3 rounded-md px-2 py-1 transition-colors ${
              active === i ? 'bg-current/5' : ''
            }`}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
          >
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: d.color }} />
              {d.label}
            </span>
            <span className="font-medium tabular-nums">{d.value.toLocaleString('en')}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A tiny line for stat cards. */
export function Sparkline({
  values,
  color = '#2563eb',
  className = 'h-8 w-24',
}: {
  values: number[];
  color?: string;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const d = values
    .map(
      (v, i) =>
        `${i === 0 ? 'M' : 'L'}${(i / (values.length - 1)) * 100},${28 - ((v - min) / (max - min || 1)) * 24}`,
    )
    .join(' ');
  return (
    <svg
      ref={ref}
      viewBox="0 0 100 30"
      preserveAspectRatio="none"
      className={className}
      aria-hidden
      data-inview={inView ? '' : undefined}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
        className="chart-line"
      />
    </svg>
  );
}
