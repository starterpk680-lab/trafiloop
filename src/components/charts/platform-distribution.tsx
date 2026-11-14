'use client';

import React from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip 
} from 'recharts';
import { Globe, Youtube, Instagram, Layers } from 'lucide-react';

interface PlatformShareProps {
  distribution?: Array<{ name: string; value: number }>;
}

const DEFAULT_DATA = [
  { name: 'Websites', value: 42, icon: Globe },
  { name: 'YouTube', value: 28, icon: Youtube },
  { name: 'Instagram', value: 18, icon: Instagram },
  { name: 'TikTok', value: 12, icon: Layers },
];

export function PlatformDistribution({ distribution = DEFAULT_DATA }: PlatformShareProps) {
  // Neutral monochrome opacities: 100%, 75%, 50%, 25% (No hex colors!)
  const OPACITIES = [0.95, 0.70, 0.45, 0.25];

  return (
    <div className="w-full p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-4">
      <div>
        <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100">
          Platform Channel Split
        </h3>
        <p className="text-xs text-neutral-500">
          Strictly isolated platform queues with zero cross-contamination
        </p>
      </div>

      <div className="h-48 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={distribution}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={75}
              paddingAngle={3}
              dataKey="value"
            >
              {distribution.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill="hsl(var(--foreground))" 
                  fillOpacity={OPACITIES[index % OPACITIES.length]}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                borderColor: 'hsl(var(--border))',
                borderRadius: '0.5rem',
                fontSize: '12px',
                color: 'hsl(var(--popover-foreground))',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        {distribution.map((item, index) => (
          <div 
            key={item.name} 
            className="flex items-center justify-between p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70"
          >
            <div className="flex items-center gap-2">
              <div 
                className="w-2.5 h-2.5 rounded-full" 
                style={{ 
                  backgroundColor: 'hsl(var(--foreground))', 
                  opacity: OPACITIES[index % OPACITIES.length] 
                }} 
              />
              <span className="font-medium text-neutral-700 dark:text-neutral-300">
                {item.name}
              </span>
            </div>
            <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">
              {item.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
