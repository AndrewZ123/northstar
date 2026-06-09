import { type HTMLAttributes, forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center rounded-sm px-1.5 py-0.5 text-2xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-accent-100 text-accent-700 dark:bg-accent-900 dark:text-accent-300',
        positive: 'bg-positive-bg text-positive-dark dark:text-positive-light',
        negative: 'bg-negative-bg text-negative-dark dark:text-negative-light',
        warn: 'bg-warn-bg text-warn-dark dark:text-warn-light',
        neutral: 'bg-surface-2 text-ink-secondary',
        outline: 'border text-ink-secondary',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
);
Badge.displayName = 'Badge';

export { Badge, badgeVariants };