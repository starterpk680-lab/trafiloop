'use client';

import { BellRing, BookOpen, CheckCheck, Eye, NotebookPen, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useInView, usePrefersReducedMotion } from './motion';

const FLOW = [
  {
    icon: NotebookPen,
    title: 'Teacher assigns homework',
    text: 'Science · Chapter 4 questions, due Thursday.',
  },
  {
    icon: BellRing,
    title: 'Parent gets a notification',
    text: 'Only the families of that class are told.',
  },
  {
    icon: Eye,
    title: 'Parent opens the update',
    text: 'Everything about their own child, in one place.',
  },
  { icon: BookOpen, title: 'Student sees the task', text: 'Clear instructions and the due date.' },
  { icon: Send, title: 'Work is marked submitted', text: 'The teacher sees who has finished.' },
];

/** A phone that steps through the planned homework flow. */
export function ParentFlow() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false });
  const reduce = usePrefersReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setInterval(() => setStep((s) => (s + 1) % FLOW.length), 2400);
    return () => clearInterval(t);
  }, [inView, reduce]);

  return (
    <div ref={ref} className="grid items-center gap-10 lg:grid-cols-2">
      <ol className="space-y-2">
        {FLOW.map((f, i) => (
          <li key={f.title}>
            <button
              type="button"
              onClick={() => setStep(i)}
              aria-current={i === step ? 'step' : undefined}
              className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-300 ${
                i === step
                  ? 'border-brand-blue/30 bg-white shadow-lg shadow-brand-blue/10'
                  : 'border-transparent hover:bg-white/60'
              }`}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl transition-colors duration-300 ${
                  i === step
                    ? 'bg-gradient-to-br from-brand-blue to-brand-purple text-white'
                    : i < step
                      ? 'bg-emerald-500/10 text-emerald-600'
                      : 'bg-slate-100 text-slate-500'
                }`}
              >
                <f.icon aria-hidden className="size-5" />
              </span>
              <span>
                <span className="block font-medium text-navy">
                  {i + 1}. {f.title}
                </span>
                <span className="block text-sm text-slate-500">{f.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="relative mx-auto w-full max-w-[290px]" aria-hidden>
        <div className="absolute -inset-10 rounded-full bg-gradient-to-br from-brand-cyan/25 via-brand-blue/20 to-brand-purple/25 blur-3xl" />
        <div className="relative rounded-[2.6rem] border-[10px] border-navy bg-navy shadow-2xl shadow-navy/40">
          <div className="absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-navy" />
          <div className="h-[520px] overflow-hidden rounded-[1.9rem] bg-gradient-to-b from-slate-50 to-white">
            <div className="flex items-center justify-between px-5 pb-2 pt-9 text-[11px] text-slate-500">
              <span>9:41</span>
              <span>Planned design</span>
            </div>
            <div className="px-4">
              <p className="text-xs text-slate-500">Good morning,</p>
              <p className="text-lg font-semibold text-navy">Sara’s parent</p>
              <div className="mt-3 rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple p-4 text-white">
                <p className="text-xs text-white/70">Sara Ahmed · Grade 7-A</p>
                <p className="mt-1 text-sm font-medium">Present today · 2 tasks this week</p>
              </div>
              <div className="mt-4 space-y-2.5">
                {FLOW.slice(0, step + 1).map((f, i) => (
                  <div
                    key={f.title}
                    className={`slide-in-up flex items-start gap-2.5 rounded-2xl bg-white p-3 shadow-sm ring-1 ${i === step ? 'ring-brand-blue/40' : 'ring-slate-100'}`}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue">
                      <f.icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-navy">{f.title}</p>
                      <p className="truncate text-[11px] text-slate-500">{f.text}</p>
                    </div>
                    {i < step && <CheckCheck className="size-4 shrink-0 text-emerald-500" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
