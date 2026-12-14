import type * as React from 'react';
import { cn } from '../lib/utils';

export const fieldClass =
  'flex w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/30';

export function Input({ className, ...props }: React.ComponentProps<'input'>) {
  return <input className={cn(fieldClass, 'h-10 py-2', className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return <textarea className={cn(fieldClass, 'min-h-24 py-2', className)} {...props} />;
}

export function Select({ className, ...props }: React.ComponentProps<'select'>) {
  return <select className={cn(fieldClass, 'h-10 py-2 pr-8', className)} {...props} />;
}

export function Label({
  className,
  as: Component = 'label',
  ...props
}: React.ComponentProps<'label'> & { as?: 'label' | 'span' }) {
  return (
    <Component className={cn('block text-sm font-medium leading-none', className)} {...props} />
  );
}
