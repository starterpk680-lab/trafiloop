'use client';

import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';

interface ActivityChartProps {
  data7d?: Array<{ day: string; creditsEarned: number; viewsReceived: number }>;
  data30d?: Array<{ day: string; creditsEarned: number; viewsReceived: number }>;
}

const DEFAULT_7D = [
  { day: 'Mon', creditsEarned: 45, viewsReceived: 12 },
  { day: 'Tue', creditsEarned: 80, viewsReceived: 24 },
  { day: 'Wed', creditsEarned: 125, viewsReceived: 38 },
  { day: 'Thu', creditsEarned: 95, viewsReceived: 29 },
  { day: 'Fri', creditsEarned: 160, viewsReceived: 52 },
  { day: 'Sat', creditsEarned: 210, viewsReceived: 65 },
  { day: 'Sun', creditsEarned: 180, viewsReceived: 58 },
];

const DEFAULT_30D = [
  { day: 'Week 1', creditsEarned: 380, viewsReceived: 110 },
  { day: 'Week 2', creditsEarned: 520, viewsReceived: 165 },
  { day: 'Week 3', creditsEarned: 740, viewsReceived: 230 },
  { day: 'Week 4', creditsEarned: 910, viewsReceived: 295 },
];

export function ActivityChart({ data7d = DEFAULT_7D, data30d = DEFAULT_30D }: ActivityChartProps) {
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const data = range === '7d' ? data7d : data30d;

  return (
    <div className="w-full p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100">
            Activity & Exchange Volume
          </h3>
          <p className="text-xs text-neutral-500">
            Dual-series trend comparing Credits Earned vs. Traffic/Views Received
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 self-start sm:self-auto">
          <button
            onClick={() => setRange('7d')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
              range === '7d'
                ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            7 Days
          </button>
          <button
            onClick={() => setRange('30d')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
              range === '30d'
                ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            30 Days
          </button>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="creditsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--foreground))" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(var(--foreground))" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
            <XAxis 
              dataKey="day" 
              stroke="hsl(var(--muted-foreground))" 
              fontSize={11} 
              tickLine={false}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))" 
              fontSize={11} 
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                borderColor: 'hsl(var(--border))',
                borderRadius: '0.5rem',
                fontSize: '12px',
                color: 'hsl(var(--popover-foreground))',
              }}
            />
            <Area
              type="monotone"
              dataKey="creditsEarned"
              name="Credits Earned"
              stroke="hsl(var(--foreground))"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#creditsGrad)"
            />
            <Area
              type="monotone"
              dataKey="viewsReceived"
              name="Views Received"
              stroke="hsl(var(--muted-foreground))"
              strokeWidth={2}
              strokeDasharray="4 4"
              fillOpacity={1}
              fill="url(#viewsGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-center gap-6 text-xs text-neutral-500 pt-1">
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-neutral-900 dark:bg-neutral-100" />
          <span>Credits Earned</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 border-t border-dashed border-neutral-500" />
          <span>Views / Dwell Received</span>
        </div>
      </div>
    </div>
  );
}
