'use client';

import React from 'react';
import { ShieldCheck, Clock, Users, CheckCircle } from 'lucide-react';

interface RetentionGaugeProps {
  averageDwellSec?: number;
  completionRate?: number;
  totalDelivered?: number;
  activeCampaigns?: number;
}

export function RetentionGauge({
  averageDwellSec = 48,
  completionRate = 97.4,
  totalDelivered = 1420,
  activeCampaigns = 4,
}: RetentionGaugeProps) {
  return (
    <div className="w-full p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-4">
      <div>
        <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100">
          Delivery Quality & Retention
        </h3>
        <p className="text-xs text-neutral-500">
          Anti-bounce dwell time verification telemetry across all channels
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/60 dark:bg-neutral-900/60 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-neutral-500">
            <Clock className="w-3.5 h-3.5" />
            <span>Avg Active Dwell</span>
          </div>
          <div className="text-xl font-black text-neutral-900 dark:text-neutral-100 font-mono">
            {averageDwellSec}s
          </div>
          <p className="text-[10px] text-neutral-400">
            100% focused tab time
          </p>
        </div>

        <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/60 dark:bg-neutral-900/60 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-neutral-500">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Dwell Pass Rate</span>
          </div>
          <div className="text-xl font-black text-neutral-900 dark:text-neutral-100 font-mono">
            {completionRate}%
          </div>
          <p className="text-[10px] text-neutral-400">
            Zero auto-clicker bypass
          </p>
        </div>

        <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/60 dark:bg-neutral-900/60 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-neutral-500">
            <Users className="w-3.5 h-3.5" />
            <span>Total Delivered</span>
          </div>
          <div className="text-xl font-black text-neutral-900 dark:text-neutral-100 font-mono">
            {totalDelivered}
          </div>
          <p className="text-[10px] text-neutral-400">
            Verified visits & actions
          </p>
        </div>

        <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/60 dark:bg-neutral-900/60 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-neutral-500">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Active Listings</span>
          </div>
          <div className="text-xl font-black text-neutral-900 dark:text-neutral-100 font-mono">
            {activeCampaigns}
          </div>
          <p className="text-[10px] text-neutral-400">
            In rotation queues
          </p>
        </div>
      </div>
    </div>
  );
}
