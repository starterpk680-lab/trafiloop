'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

interface InlineErrorProps {
  message?: string | null;
  className?: string;
}

export function InlineError({ message, className = '' }: InlineErrorProps) {
  return (
    <AnimatePresence mode="wait">
      {message && (
        <motion.div
          initial={{ opacity: 0, height: 0, y: -4 }}
          animate={{
            opacity: 1,
            height: 'auto',
            y: 0,
            x: [-4, 4, -3, 3, 0],
          }}
          exit={{ opacity: 0, height: 0, y: -4 }}
          transition={{
            type: 'spring',
            stiffness: 420,
            damping: 28,
            duration: 0.35,
          }}
          className={`overflow-hidden ${className}`}
        >
          <div className="flex items-center gap-2 mt-1.5 px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-300 text-xs font-semibold shadow-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span className="leading-tight">{message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
