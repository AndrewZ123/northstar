'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={id}
            className="block text-sm font-medium text-ink-secondary"
          >
            {label}
          </label>
        )}
        <input
          id={id}
          className={cn(
            'flex h-9 w-full rounded-md border bg-surface-0 px-3 py-1.5 text-sm text-ink-primary shadow-xs transition-colors',
            'placeholder:text-ink-disabled',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-600/40 focus-visible:ring-offset-1',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-negative focus-visible:ring-negative/40',
            className
          )}
          ref={ref}
          {...props}
        />
        {error && <p className="text-xs text-negative">{error}</p>}
        {hint && !error && (
          <p className="text-xs text-ink-tertiary">{hint}</p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input };