'use client';

import { useState } from 'react';

const TABS = ['Dashboard', 'Students', 'Attendance', 'Fees', 'Examinations', 'Reports'] as const;
type Tab = (typeof TABS)[number];
const READY: Record<Tab, boolean> = {
  Dashboard: true,
  Students: true,
  Attendance: false,
  Fees: true,
  Examinations: false,
  Reports: false,
};

const STUDENTS = [
  ['2041', 'Sara Ahmed', 'Grade 7-A', '4,860'],
  ['2042', 'Omar Farooq', 'Grade 7-A', '4,104'],
  ['2043', 'Lina Mendes', 'Grade 7-B', '5,616'],
  ['2044', 'Yusuf Khan', 'Grade 8-A', '3,950'],
  ['2045', 'Mia Chen', 'Grade 8-A', '4,200'],
];

/** Sample screens of the app, one per tab. */
export function ProductPreview() {
  const [tab, setTab] = useState<Tab>('Dashboard');
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
      <div
        role="tablist"
        aria-label="Screens"
        className="no-scrollbar flex gap-1 overflow-x-auto border-b border-slate-100 bg-slate-50/70 p-2"
      >
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={t === tab}
            onClick={() => setTab(t)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-sm transition-all ${
              t === tab
                ? 'bg-white font-medium text-navy shadow-sm ring-1 ring-slate-200'
                : 'text-slate-500 hover:text-navy'
            }`}
          >
            {t}
            {!READY[t] && (
              <span className="rounded-full bg-amber-500/10 px-1.5 text-[10px] font-medium text-amber-700">
                Soon
              </span>
            )}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="min-h-[340px] p-5 sm:p-7">
        <div key={tab} className="fade-swap">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-semibold text-navy">{tab}</h3>
            <span className="text-xs text-slate-400">
              {READY[tab] ? 'Sample data' : 'Planned design · sample data'}
            </span>
          </div>
          <Screen tab={tab} />
        </div>
      </div>
    </div>
  );
}

function Screen({ tab }: { tab: Tab }) {
  if (tab === 'Students' || tab === 'Fees') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr className="border-b border-slate-100">
              <th className="py-2 font-medium">Adm. no.</th>
              <th className="py-2 font-medium">Student</th>
              <th className="py-2 font-medium">Class</th>
              <th className="py-2 text-right font-medium">
                {tab === 'Fees' ? 'Monthly fee' : 'Fee'}
              </th>
              {tab === 'Fees' && <th className="py-2 text-right font-medium">Last change</th>}
            </tr>
          </thead>
          <tbody>
            {STUDENTS.map(([no, name, cls, fee], i) => (
              <tr
                key={no}
                className="slide-in-up border-b border-slate-50"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <td className="py-2.5 text-slate-400">{no}</td>
                <td className="py-2.5 font-medium text-navy">{name}</td>
                <td className="py-2.5 text-slate-600">{cls}</td>
                <td className="py-2.5 text-right font-medium text-navy">{fee}</td>
                {tab === 'Fees' && (
                  <td className="py-2.5 text-right text-xs text-emerald-600">+8% · Mar 2026</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (tab === 'Attendance') {
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        {STUDENTS.map(([no, name], i) => (
          <div
            key={no}
            className="slide-in-up flex items-center justify-between rounded-xl border border-slate-100 p-3"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <span className="text-sm font-medium text-navy">{name}</span>
            <span className="flex gap-1 text-xs">
              {['P', 'A', 'L'].map((s) => (
                <span
                  key={s}
                  className={`grid size-7 place-items-center rounded-lg ${s === (i === 3 ? 'A' : 'P') ? (s === 'P' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white') : 'bg-slate-100 text-slate-400'}`}
                >
                  {s}
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>
    );
  }
  if (tab === 'Examinations') {
    return (
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['Mid-term · Mathematics', 'Grade 7', '42 papers marked'],
          ['Unit test · Science', 'Grade 8', 'Results published'],
          ['Final · English', 'Grade 9', 'Paper ready to print'],
        ].map(([t, c, s], i) => (
          <div
            key={t}
            className="slide-in-up rounded-2xl border border-slate-100 p-4"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <p className="font-medium text-navy">{t}</p>
            <p className="text-xs text-slate-500">{c}</p>
            <p className="mt-3 inline-block rounded-full bg-brand-blue/10 px-2 py-0.5 text-xs text-brand-blue">
              {s}
            </p>
          </div>
        ))}
      </div>
    );
  }
  if (tab === 'Reports') {
    const bars = [52, 61, 58, 70, 76, 83, 79, 88];
    return (
      <div className="flex h-56 items-end gap-3 rounded-2xl bg-slate-50 p-4">
        {bars.map((v, i) => (
          <div
            key={i}
            className="slide-in-up flex-1 rounded-t-lg bg-gradient-to-t from-brand-blue to-brand-purple"
            style={{ height: `${v}%`, animationDelay: `${i * 60}ms` }}
          />
        ))}
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <DashboardCards />
      <div className="rounded-2xl border border-slate-100 p-4">
        <p className="mb-2 text-sm font-medium text-navy">Latest changes</p>
        {[
          ['Fee raised for Grade 7-A', '8% · 42 students', 'Today'],
          ['Salary updated for Ms. Hana R.', '74,000 → 80,000', 'Yesterday'],
          ['New student: Yusuf Khan', 'Grade 8-A · fee 3,950', 'Mon'],
        ].map(([t, d, w], i) => (
          <div
            key={t}
            className="slide-in-up flex items-center justify-between gap-3 border-t border-slate-50 py-2.5 text-sm"
            style={{ animationDelay: `${200 + i * 80}ms` }}
          >
            <span className="min-w-0">
              <span className="block truncate text-navy">{t}</span>
              <span className="block text-xs text-slate-400">{d}</span>
            </span>
            <span className="shrink-0 text-xs text-slate-400">{w}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DashboardCards() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {[
        ['Students', '1,248', 'Across 36 classes'],
        ['Staff', '86', 'Including 64 teachers'],
        ['Fee changes this month', '42', 'Saved with history'],
      ].map(([l, v, n], i) => (
        <div
          key={l}
          className="slide-in-up rounded-2xl border border-slate-100 bg-gradient-to-b from-white to-slate-50 p-5"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <p className="text-sm text-slate-500">{l}</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-navy">{v}</p>
          <p className="mt-1 text-xs text-slate-400">{n}</p>
        </div>
      ))}
    </div>
  );
}
