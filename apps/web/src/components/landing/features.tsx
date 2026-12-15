'use client';

import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  Check,
  Clock,
  FileText,
  GitBranch,
  GraduationCap,
  MessageSquare,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { AVAILABILITY_LABEL, MODULES, type Availability } from './content';

const ICONS: Record<string, LucideIcon> = {
  students: GraduationCap,
  staff: Users,
  fees: Wallet,
  attendance: CalendarCheck,
  exams: FileText,
  parents: MessageSquare,
  reports: BarChart3,
  branches: GitBranch,
};

const TONE: Record<Availability, string> = {
  available: 'bg-emerald-500/10 text-emerald-700 ring-emerald-600/20',
  partly: 'bg-brand-blue/10 text-brand-blue ring-brand-blue/20',
  soon: 'bg-amber-500/10 text-amber-700 ring-amber-600/20',
};

export function AvailabilityBadge({ value }: { value: Availability }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${TONE[value]}`}
    >
      {AVAILABILITY_LABEL[value]}
    </span>
  );
}

/** Eight modules: pick one on the left, see what it does on the right. */
export function FeatureExplorer() {
  const [activeId, setActiveId] = useState(MODULES[0]!.id);
  const active = MODULES.find((m) => m.id === activeId) ?? MODULES[0]!;
  const ActiveIcon = ICONS[active.id]!;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div
        role="tablist"
        aria-label="Modules"
        aria-orientation="vertical"
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1"
      >
        {MODULES.map((m, i) => {
          const Icon = ICONS[m.id]!;
          const on = m.id === activeId;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              id={`tab-${m.id}`}
              aria-selected={on}
              aria-controls="module-panel"
              onClick={() => {
                setActiveId(m.id);
                if (window.innerWidth < 1024)
                  document
                    .getElementById('module-panel')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              onKeyDown={(e) => {
                const dir =
                  e.key === 'ArrowDown' || e.key === 'ArrowRight'
                    ? 1
                    : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
                      ? -1
                      : 0;
                if (!dir) return;
                e.preventDefault();
                const next = MODULES[(i + dir + MODULES.length) % MODULES.length]!;
                setActiveId(next.id);
                document.getElementById(`tab-${next.id}`)?.focus();
              }}
              tabIndex={on ? 0 : -1}
              className={`reveal group flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-300 ${
                on
                  ? 'border-brand-blue/30 bg-white shadow-lg shadow-brand-blue/10'
                  : 'border-transparent bg-white/50 hover:border-slate-200 hover:bg-white'
              }`}
              style={{ '--delay': `${i * 50}ms` } as React.CSSProperties}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl transition-all duration-300 group-hover:-translate-y-0.5 ${
                  on
                    ? 'bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-md shadow-brand-blue/30'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Icon aria-hidden className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-navy">{m.title}</span>
                <span className="mt-0.5 block">
                  <AvailabilityBadge value={m.availability} />
                </span>
              </span>
              <ArrowRight
                aria-hidden
                className={`size-4 shrink-0 transition-all duration-300 ${on ? 'translate-x-0 text-brand-blue opacity-100' : '-translate-x-1 opacity-0 group-hover:opacity-60'}`}
              />
            </button>
          );
        })}
      </div>

      <div
        id="module-panel"
        role="tabpanel"
        aria-labelledby={`tab-${active.id}`}
        className="relative scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8 lg:sticky lg:top-24 lg:self-start"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-gradient-to-br from-brand-blue/15 to-brand-purple/15 blur-3xl"
        />
        <div key={active.id} className="fade-swap relative">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-lg shadow-brand-blue/30">
              <ActiveIcon aria-hidden className="size-6" />
            </span>
            <div>
              <h3 className="text-xl font-semibold text-navy">{active.title}</h3>
              <AvailabilityBadge value={active.availability} />
            </div>
          </div>
          <p className="mt-4 text-slate-600">{active.summary}</p>
          <ModuleVisual id={active.id} />
          <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {active.points.map((p) => (
              <li key={p.text} className="flex gap-2.5 text-sm">
                {p.ready ? (
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                ) : (
                  <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-500" />
                )}
                <span className={p.ready ? 'text-slate-700' : 'text-slate-500'}>
                  {p.text}
                  {!p.ready && <span className="sr-only"> (coming soon)</span>}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            {active.availability === 'soon' ? (
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:gap-2.5 transition-all"
              >
                Learn more and ask about it <ArrowRight aria-hidden className="size-4" />
              </Link>
            ) : (
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:gap-2.5 transition-all"
              >
                Learn more by trying it free <ArrowRight aria-hidden className="size-4" />
              </Link>
            )}
            <span className="text-xs text-slate-400">
              <Check aria-hidden className="mr-1 inline size-3.5 text-emerald-600" />
              available today
              <Clock aria-hidden className="ml-3 mr-1 inline size-3.5 text-amber-500" />
              planned
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A small animated illustration for each module. Names and figures are examples. */
function ModuleVisual({ id }: { id: string }) {
  const frame = 'mt-6 rounded-2xl border border-slate-100 bg-slate-50/70 p-4';
  if (id === 'fees') {
    const rows = [
      ['Sara A.', '4,500', '4,860'],
      ['Omar F.', '3,800', '4,104'],
      ['Lina M.', '5,200', '5,616'],
    ];
    return (
      <div className={frame} aria-hidden>
        <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500">
          <span>Grade 7-A · raise of 8% (example)</span>
          <span className="rounded-full bg-brand-purple/10 px-2 py-0.5 font-medium text-brand-purple">
            Bulk raise
          </span>
        </div>
        {rows.map(([n, a, b], i) => (
          <div
            key={n}
            className="slide-in-up flex items-center justify-between border-t border-slate-100 py-2 text-sm"
            style={{ animationDelay: `${i * 120}ms` }}
          >
            <span className="text-slate-700">{n}</span>
            <span className="flex items-center gap-2">
              <span className="text-slate-400 line-through">{a}</span>
              <ArrowRight className="size-3 text-slate-400" />
              <span className="font-semibold text-navy">{b}</span>
            </span>
          </div>
        ))}
      </div>
    );
  }
  if (id === 'staff') {
    const pts = [62, 62, 68, 68, 74, 80];
    return (
      <div className={frame} aria-hidden>
        <p className="mb-2 text-[11px] text-slate-500">Salary history · example teacher</p>
        <div className="flex h-20 items-end gap-2">
          {pts.map((v, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-brand-blue to-brand-cyan slide-in-up"
                style={{ height: `${v}%`, animationDelay: `${i * 90}ms` }}
              />
              <span className="text-[10px] text-slate-400">{2021 + i}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (id === 'students') {
    return (
      <div className={`${frame} flex items-center gap-4`} aria-hidden>
        <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-cyan to-brand-blue text-lg font-semibold text-white">
          SA
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="font-medium text-navy">
            Sara Ahmed{' '}
            <span className="text-xs font-normal text-slate-400">· Adm. 2041 (example)</span>
          </p>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {['Grade 7-A', 'Guardian: Ali Ahmed', 'Fee 4,860 / month'].map((t, i) => (
              <span
                key={t}
                className="slide-in-up rounded-full bg-white px-2 py-0.5 text-slate-600 ring-1 ring-slate-200"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }
  if (id === 'attendance') {
    const days = ['P', 'P', 'A', 'P', 'L', 'P', 'P', 'P', 'P', 'A', 'P', 'P', 'P', 'P'];
    return (
      <div className={frame} aria-hidden>
        <p className="mb-2 text-[11px] text-slate-500">
          Planned design · two weeks for one student
        </p>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((d, i) => (
            <span
              key={i}
              className={`slide-in-up grid h-8 place-items-center rounded-lg text-xs font-medium ${
                d === 'P'
                  ? 'bg-emerald-500/15 text-emerald-700'
                  : d === 'A'
                    ? 'bg-red-500/15 text-red-600'
                    : 'bg-amber-500/15 text-amber-700'
              }`}
              style={{ animationDelay: `${i * 40}ms` }}
            >
              {d}
            </span>
          ))}
        </div>
      </div>
    );
  }
  if (id === 'exams') {
    const subjects = [
      ['Mathematics', 88],
      ['Science', 76],
      ['English', 92],
    ] as const;
    return (
      <div className={frame} aria-hidden>
        <p className="mb-2 text-[11px] text-slate-500">Planned design · report card</p>
        {subjects.map(([s, v], i) => (
          <div key={s} className="mb-2 last:mb-0">
            <div className="flex justify-between text-xs text-slate-600">
              <span>{s}</span>
              <span className="font-semibold text-navy">{v}%</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
              <div
                className="slide-in-up h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-purple"
                style={{ width: `${v}%`, animationDelay: `${i * 120}ms` }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (id === 'parents') {
    return (
      <div className={`${frame} space-y-2`} aria-hidden>
        <p className="text-[11px] text-slate-500">Planned design · a parent’s phone</p>
        {[
          'Homework: Science chapter 4, due Thursday',
          'Sara was marked present today',
          'Parent meeting on Saturday at 10 am',
        ].map((t, i) => (
          <div
            key={t}
            className="slide-in-up flex items-center gap-2 rounded-xl bg-white p-2.5 text-xs text-slate-700 shadow-sm ring-1 ring-slate-100"
            style={{ animationDelay: `${i * 160}ms` }}
          >
            <MessageSquare className="size-3.5 shrink-0 text-brand-blue" />
            {t}
          </div>
        ))}
      </div>
    );
  }
  if (id === 'reports') {
    const bars = [40, 55, 48, 70, 64, 82];
    return (
      <div className={frame} aria-hidden>
        <p className="mb-2 text-[11px] text-slate-500">Planned design · enrolment by month</p>
        <div className="flex h-20 items-end gap-2">
          {bars.map((v, i) => (
            <div
              key={i}
              className="slide-in-up flex-1 rounded-t-md bg-gradient-to-t from-brand-purple to-brand-blue"
              style={{ height: `${v}%`, animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      </div>
    );
  }
  // branches
  return (
    <div className={`${frame} grid grid-cols-3 gap-2`} aria-hidden>
      <p className="col-span-3 text-[11px] text-slate-500">
        Planned design · three campuses side by side
      </p>
      {[
        ['North campus', 420],
        ['City campus', 610],
        ['West campus', 218],
      ].map(([n, v], i) => (
        <div
          key={n as string}
          className="slide-in-up rounded-xl bg-white p-2.5 text-center shadow-sm ring-1 ring-slate-100"
          style={{ animationDelay: `${i * 120}ms` }}
        >
          <p className="text-lg font-semibold text-navy">{v}</p>
          <p className="text-[11px] text-slate-500">{n}</p>
        </div>
      ))}
    </div>
  );
}
