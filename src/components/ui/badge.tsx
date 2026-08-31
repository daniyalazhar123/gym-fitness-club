import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-[var(--radius-badge)] border px-2.5 py-0.5 text-xs font-medium tracking-wide transition-all duration-[var(--transition-fast)] focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 select-none',
  {
    variants: {
      variant: {
        default: 'border-white/10 bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15),var(--shadow-subtle)] hover:bg-primary-hover',
        primary: 'border-white/10 bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15),var(--shadow-subtle)] hover:bg-primary-hover',
        secondary: 'border-white/10 bg-secondary text-secondary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15),var(--shadow-subtle)] hover:bg-secondary-hover',
        accent: 'border-white/10 bg-accent text-accent-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15),var(--shadow-subtle)] hover:bg-accent-hover',
        outline: 'border-border bg-transparent backdrop-blur-sm hover:border-border-strong hover:bg-muted',
        destructive: 'border-white/10 bg-destructive text-destructive-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15),var(--shadow-subtle)] hover:bg-destructive/90',
        muted: 'border-border/60 bg-muted text-muted-foreground',
        success: 'border-white/10 bg-success text-success-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15),var(--shadow-subtle)] hover:bg-success/90',
        warning: 'border-white/10 bg-warning text-warning-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15),var(--shadow-subtle)] hover:bg-warning/90',
      },
      size: {
        sm: 'px-2 py-0.5 text-[10px]',
        default: 'px-2.5 py-0.5 text-xs',
        lg: 'px-3 py-1 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}

export { Badge, badgeVariants };