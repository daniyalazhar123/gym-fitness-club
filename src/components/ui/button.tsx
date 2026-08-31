'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale',
  {
    variants: {
      variant: {
        primary: 'border border-white/10 bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18),var(--shadow-card)] hover:bg-primary-hover hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),var(--shadow-card-hover)]',
        secondary: 'border border-white/10 bg-secondary text-secondary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18),var(--shadow-card)] hover:bg-secondary-hover',
        accent: 'border border-white/10 bg-accent text-accent-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18),var(--shadow-card)] hover:bg-accent-hover',
        outline: 'border-2 border-border bg-transparent hover:border-border-strong hover:bg-muted hover:text-foreground',
        ghost: 'bg-transparent hover:bg-muted hover:text-foreground',
        destructive: 'border border-white/10 bg-destructive text-destructive-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18),var(--shadow-card)] hover:bg-destructive/90',
        subtle: 'bg-primary-muted text-primary hover:bg-primary/20',
      },
      size: {
        sm: 'h-10 px-4 py-1.5 text-xs gap-1.5',
        default: 'h-12 px-6 py-2 gap-2',
        lg: 'h-14 px-8 py-3 text-base gap-2.5',
        xl: 'h-16 px-10 py-4 text-lg gap-3',
        icon: 'h-12 w-12',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
      fullWidth: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, asChild = false, loading, disabled, children, icon, iconPosition = 'left', ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  const showIcon = icon && !loading;

  const content = asChild ? (
    children
  ) : (
    <>
      {loading && (
        <svg
          className="mr-2 h-4 w-4 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {showIcon && iconPosition === 'left' && <span aria-hidden="true">{icon}</span>}
      {children}
      {showIcon && iconPosition === 'right' && <span aria-hidden="true">{icon}</span>}
    </>
  );

  return (
    <Comp
      className={cn(buttonVariants({ variant, size, fullWidth, className }))}
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading}
      aria-disabled={disabled || loading}
      {...props}
    >
      {content}
    </Comp>
  );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };