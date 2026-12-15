'use client';

import { useState } from 'react';
import { BarChart, DonutChart, LineChart, type Point } from './charts';
import { CountUp } from './motion';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const series = (values: number[]): Point[] =>
  values.map((value, i) => ({ label: MONTHS[i]!, value }));

const TABS = [
  {
    id: 'growth',
    label: 'Student growth',
    title: 'Enrolment over the year',
    note: 'Active students at the end of each month',
    render: () => (
      <LineChart
        data={series([812, 840, 905, 931, 948, 960, 1004, 1088, 1132, 1170, 1214, 1248])}
        compare={series([760, 772, 801, 830, 842, 851, 880, 925, 958, 980, 1003, 1021])}
        compareLabel="Last year"
        area
        height={240}
        width={760}
        label="Sample student enrolment by month, this year against last year"
      />
    ),
  },
  {
    id: 'fees',
    label: 'Fee collection',
    title: 'Fees collected each month',
    note: 'In thousands, your own currency',
    render: () => (
      <BarChart
        data={series([380, 392, 405, 398, 410, 401, 412, 438, 455, 449, 472, 498])}
        unit="k"
        height={240}
        width={760}
        color="#2563eb"
        highlightColor="#6d28d9"
        label="Sample monthly fee collection in thousands"
      />
    ),
  },
  {
    id: 'results',
    label: 'Academic performance',
    title: 'Average exam score by term',
    note: 'All classes, out of 100',
    render: () => (
      <LineChart
        data={[
          { label: 'Term 1 · 2025', value: 68 },
          { label: 'Term 2 · 2025', value: 71 },
          { label: 'Term 3 · 2025', value: 70 },
          { label: 'Term 1 · 2026', value: 74 },
          { label: 'Term 2 · 2026', value: 77 },
          { label: 'Term 3 · 2026', value: 79 },
        ]}
        color="#6d28d9"
        area
        height={240}
        width={760}
        unit="%"
        label="Sample average exam score by term"
      />
    ),
  },
];

const FINANCE = [
  {
    label: 'Total collected',
    value: 5110,
    prefix: '',
    suffix: 'k',
    tone: 'from-brand-blue to-brand-cyan',
  },
  {
    label: 'Pending fees',
    value: 286,
    prefix: '',
    suffix: 'k',
    tone: 'from-amber-500 to-orange-500',
  },
  {
    label: 'Monthly income',
    value: 498,
    prefix: '',
    suffix: 'k',
    tone: 'from-emerald-500 to-teal-500',
  },
  {
    label: 'Salary expenses',
    value: 214,
    prefix: '',
    suffix: 'k',
    tone: 'from-brand-purple to-brand-blue',
  },
];

/** The analytics showcase. Every figure is sample data. */
export function AnalyticsShowcase() {
  const [tab, setTab] = useState(TABS[0]!.id);
  const active = TABS.find((t) => t.id === tab) ?? TABS[0]!;
  return (
    <div className="relative rounded-3xl border border-white/10 bg-white/[0.04] p-3 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-4">
        <div
          role="tablist"
          aria-label="Charts"
          className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-white/5 p-1 ring-1 ring-white/10"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === tab}
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm transition-all duration-300 ${
                t.id === tab ? 'bg-white text-navy shadow' : 'text-white/70 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-medium text-amber-200 ring-1 ring-amber-300/30">
          Sample data · reports are coming soon
        </span>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <div role="tabpanel" className="rounded-2xl bg-white p-4 text-navy lg:col-span-2">
          <div key={active.id} className="fade-swap">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-semibold">{active.title}</h3>
              <span className="text-xs text-slate-500">{active.note}</span>
            </div>
            <div className="no-scrollbar -mx-1 overflow-x-auto px-1">
              <div className="min-w-[520px]">{active.render()}</div>
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-4 text-navy">
          <h3 className="font-semibold">Attendance today</h3>
          <p className="mb-3 text-xs text-slate-500">All classes</p>
          <DonutChart
            data={[
              { label: 'Present', value: 1162, color: '#10b981' },
              { label: 'Absent', value: 54, color: '#ef4444' },
              { label: 'Late', value: 32, color: '#f59e0b' },
            ]}
            centerLabel="students today"
            label="Sample attendance today: present, absent and late"
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {FINANCE.map((f) => (
          <div
            key={f.label}
            className="group relative overflow-hidden rounded-2xl bg-white p-4 text-navy"
          >
            <span
              aria-hidden
              className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${f.tone}`}
            />
            <p className="text-xs text-slate-500">{f.label}</p>
            <CountUp
              value={f.value}
              suffix={f.suffix}
              className="mt-1 block text-2xl font-semibold tracking-tight"
            />
            <p className="text-[11px] text-slate-400">This year · sample</p>
          </div>
        ))}
      </div>
    </div>
  );
}
