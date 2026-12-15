'use client';

import {
  Bell,
  CalendarCheck,
  GraduationCap,
  LayoutDashboard,
  Receipt,
  Settings,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BarChart, LineChart, Sparkline } from './charts';
import { CountUp, usePrefersReducedMotion } from './motion';

const REVENUE = [
  { label: 'Jul', value: 412 },
  { label: 'Aug', value: 438 },
  { label: 'Sep', value: 455 },
  { label: 'Oct', value: 449 },
  { label: 'Nov', value: 472 },
  { label: 'Dec', value: 498 },
];

const ATTENDANCE = [
  { label: 'Mon', value: 94 },
  { label: 'Tue', value: 96 },
  { label: 'Wed', value: 92 },
  { label: 'Thu', value: 97 },
  { label: 'Fri', value: 95 },
];

const ACTIVITY = [
  {
    icon: UserPlus,
    text: 'Ayesha K. added to Grade 6-B',
    time: '2 min ago',
    tone: 'text-brand-blue bg-brand-blue/10',
  },
  {
    icon: TrendingUp,
    text: 'Fee raise of 8% applied to Grade 9',
    time: '18 min ago',
    tone: 'text-brand-purple bg-brand-purple/10',
  },
  {
    icon: Wallet,
    text: 'Salary updated for Mr. Daniel R.',
    time: '1 hr ago',
    tone: 'text-emerald-600 bg-emerald-500/10',
  },
  {
    icon: Bell,
    text: 'Trial reminder: 5 days left',
    time: '3 hr ago',
    tone: 'text-amber-600 bg-amber-500/10',
  },
];

/** An illustrative dashboard for the hero. Every figure is sample data. */
export function DashboardPreview() {
  const reduce = usePrefersReducedMotion();
  const [step, setVisible] = useState(1);
  const visible = reduce ? ACTIVITY.length : step;

  useEffect(() => {
    if (reduce || visible >= ACTIVITY.length) return;
    const t = setTimeout(() => setVisible((v) => v + 1), 900);
    return () => clearTimeout(t);
  }, [visible, reduce]);

  return (
    <div className="relative">
      {/* Floating widgets */}
      <div className="float-soft absolute -top-7 left-6 z-20 hidden rounded-2xl border border-white/60 bg-white/85 p-3 shadow-xl shadow-slate-900/10 backdrop-blur md:block xl:-left-10">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <CalendarCheck aria-hidden className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-navy">96% attendance today</p>
            <p className="text-[11px] text-slate-500">Sample · attendance is coming soon</p>
          </div>
        </div>
      </div>
      <div className="float-soft-slow absolute -right-3 top-1/2 z-20 hidden rounded-2xl border border-white/60 bg-white/85 p-3 shadow-xl shadow-slate-900/10 backdrop-blur md:block xl:-right-8">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-brand-purple/10 text-brand-purple">
            <Receipt aria-hidden className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-navy">Fee history updated</p>
            <p className="text-[11px] text-slate-500">42 students · sample</p>
          </div>
        </div>
      </div>
      <div
        className="float-soft absolute -bottom-14 left-4 z-20 hidden rounded-2xl border border-white/60 bg-white/85 p-3 shadow-xl shadow-slate-900/10 backdrop-blur sm:block"
        style={{ animationDelay: '1.2s' }}
      >
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue">
            <UserPlus aria-hidden className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-navy">25 new students registered</p>
            <p className="text-[11px] text-slate-500">This week · sample</p>
          </div>
        </div>
      </div>

      {/* Window */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl shadow-brand-blue/15 ring-1 ring-slate-900/5">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-red-400" />
          <span className="size-2.5 rounded-full bg-amber-400" />
          <span className="size-2.5 rounded-full bg-emerald-400" />
          <span className="ml-3 truncate rounded-md bg-white px-2 py-0.5 text-[11px] text-slate-400 ring-1 ring-slate-200">
            trafiloop.org/your-school
          </span>
          <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase">
            Sample data
          </span>
        </div>
        <div className="flex">
          <aside className="hidden w-40 shrink-0 border-r border-slate-100 bg-slate-50/50 p-3 sm:block">
            {[
              [LayoutDashboard, 'Dashboard', true],
              [GraduationCap, 'Students', false],
              [Users, 'Staff', false],
              [Wallet, 'Fees', false],
              [Settings, 'Settings', false],
            ].map(([Icon, label, on]) => {
              const I = Icon as typeof LayoutDashboard;
              return (
                <div
                  key={label as string}
                  className={`mb-1 flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${
                    on ? 'bg-white font-medium text-navy shadow-sm' : 'text-slate-500'
                  }`}
                >
                  <I aria-hidden className="size-3.5" />
                  {label as string}
                </div>
              );
            })}
          </aside>
          <div className="min-w-0 flex-1 space-y-3 p-3 sm:p-4">
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              <Stat
                label="Active students"
                value={1248}
                spark={[30, 34, 33, 38, 41, 44, 47]}
                color="#2563eb"
              />
              <Stat
                label="Attendance"
                value={96.2}
                decimals={1}
                suffix="%"
                spark={[90, 93, 91, 95, 94, 96, 96]}
                color="#06b6d4"
              />
              <Stat
                label="Fees this month"
                value={498}
                prefix="$"
                suffix="k"
                spark={[41, 43, 45, 44, 47, 48, 50]}
                color="#6d28d9"
              />
              <Stat label="Staff" value={86} spark={[70, 72, 75, 76, 80, 83, 86]} color="#10b981" />
            </div>
            <div className="grid gap-3 lg:grid-cols-5">
              <div className="rounded-xl border border-slate-100 p-3 lg:col-span-3">
                <div className="mb-1 flex items-center justify-between">
                  <p className="text-xs font-semibold text-navy">Fee revenue</p>
                  <span className="text-[11px] text-emerald-600">+20.9% since July</span>
                </div>
                <LineChart
                  data={REVENUE}
                  area
                  unit="k"
                  height={130}
                  label="Sample monthly fee revenue in thousands"
                />
              </div>
              <div className="rounded-xl border border-slate-100 p-3 lg:col-span-2">
                <p className="mb-1 text-xs font-semibold text-navy">Attendance this week</p>
                <BarChart
                  data={ATTENDANCE}
                  unit="%"
                  height={130}
                  color="#06b6d4"
                  highlightColor="#2563eb"
                  label="Sample daily attendance this week"
                />
              </div>
            </div>
            <div className="rounded-xl border border-slate-100 p-3">
              <p className="mb-2 text-xs font-semibold text-navy">Recent activity</p>
              <ul className="space-y-1.5" aria-live="off">
                {ACTIVITY.slice(0, visible).map((a) => (
                  <li key={a.text} className="slide-in-up flex items-center gap-2.5 text-xs">
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-lg ${a.tone}`}
                    >
                      <a.icon aria-hidden className="size-3.5" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-slate-700">{a.text}</span>
                    <span className="shrink-0 text-[11px] text-slate-400">{a.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  decimals = 0,
  prefix,
  suffix,
  spark,
  color,
}: {
  label: string;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  spark: number[];
  color: string;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-gradient-to-b from-white to-slate-50/60 p-2.5">
      <p className="text-[11px] text-slate-500">{label}</p>
      <div className="flex items-end justify-between gap-1">
        <CountUp
          value={value}
          decimals={decimals}
          prefix={prefix}
          suffix={suffix}
          className="text-lg font-semibold tracking-tight text-navy"
        />
        <Sparkline values={spark} color={color} className="h-6 w-12 shrink-0" />
      </div>
    </div>
  );
}
