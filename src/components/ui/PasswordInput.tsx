'use client';

import React, { useState, forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';

interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  hasError?: boolean;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput({ hasError = false, className = '', ...props }, ref) {
    const [visible, setVisible] = useState(false);

    return (
      <div className="relative">
        <input
          ref={ref}
          type={visible ? 'text' : 'password'}
          className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition-all ${
            hasError
              ? 'border-rose-400 dark:border-rose-500 bg-rose-50/30 dark:bg-rose-950/20 ring-1 ring-rose-400/20'
              : 'border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas focus:border-brand'
          } ${className}`}
          {...props}
        />

        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />

        {/* Animated Eye Visibility Toggle */}
        <motion.button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          aria-label={visible ? 'Hide password' : 'Show password'}
          title={visible ? 'Hide password' : 'Show password'}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-brand dark:hover:text-brand-light hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors touch-manipulation focus:outline-none"
        >
          <motion.svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={{ scaleY: visible ? [1, 0.25, 1] : [1, 0.25, 1] }}
            transition={{ duration: 0.26, ease: 'easeInOut' }}
            className={visible ? 'text-brand dark:text-brand-light' : ''}
          >
            {/* Outer Eye Contour */}
            <motion.path
              d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
              initial={false}
              animate={{ opacity: visible ? 1 : 0.78 }}
              transition={{ duration: 0.2 }}
            />

            {/* Animated Iris / Pupil */}
            <motion.circle
              cx="12"
              cy="12"
              r="3"
              initial={false}
              animate={{
                scale: visible ? 1.15 : 0.85,
                opacity: visible ? 1 : 0.5,
              }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              style={{ transformOrigin: '12px 12px' }}
            />

            {/* Animated Slash Line when password is hidden */}
            <motion.path
              d="M4 4L20 20"
              initial={false}
              animate={{
                pathLength: visible ? 0 : 1,
                opacity: visible ? 0 : 1,
              }}
              transition={{ duration: 0.24, ease: 'easeInOut' }}
            />
          </motion.svg>
        </motion.button>
      </div>
    );
  }
);
