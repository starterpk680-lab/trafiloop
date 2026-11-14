import React from 'react';

export function SkeletonCard() {
  return (
    <div className="w-full p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-3 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-4 w-24 bg-neutral-300 dark:bg-neutral-800 rounded" />
        <div className="h-4 w-12 bg-neutral-300 dark:bg-neutral-800 rounded" />
      </div>
      <div className="h-6 w-3/4 bg-neutral-300 dark:bg-neutral-800 rounded" />
      <div className="h-3 w-1/2 bg-neutral-200 dark:bg-neutral-800 rounded" />
      <div className="pt-2 flex items-center justify-between">
        <div className="h-8 w-28 bg-neutral-300 dark:bg-neutral-800 rounded-lg" />
        <div className="h-4 w-16 bg-neutral-200 dark:bg-neutral-800 rounded" />
      </div>
    </div>
  );
}

export function SkeletonTable() {
  return (
    <div className="w-full rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 p-4 space-y-3 animate-pulse">
      <div className="h-5 w-32 bg-neutral-300 dark:bg-neutral-800 rounded" />
      <div className="space-y-2 pt-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 w-full bg-neutral-200 dark:bg-neutral-800/60 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
