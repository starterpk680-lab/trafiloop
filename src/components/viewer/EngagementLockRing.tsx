'use client';

import React from 'react';

interface EngagementLockRingProps {
  progress: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  locked?: boolean;
}

export function EngagementLockRing({
  progress,
  size = 48,
  strokeWidth = 4,
  locked = true,
}: EngagementLockRingProps) {
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, progress)) / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          className="stroke-slate-200 dark:stroke-white/10"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Animated progress ring */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke={locked ? '#F59E0B' : '#10B981'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-300 ease-linear"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[10px] sm:text-[11px] font-mono font-black text-slate-800 dark:text-white tabular-nums">
        {Math.round(progress)}%
      </div>
    </div>
  );
}
