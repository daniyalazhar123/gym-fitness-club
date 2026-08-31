import * as React from 'react';
import { cn } from '@/lib/utils';

interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: 'horizontal' | 'vertical';
  variant?: 'default' | 'strong' | 'subtle' | 'dashed';
  className?: string;
}

export function Divider({ orientation = 'horizontal', variant = 'default', className, ...props }: DividerProps) {
  const orientationStyles = {
    horizontal: 'w-full',
    vertical: 'h-full',
  };

  const variantStyles = {
    default: 'border-border',
    strong: 'border-border-strong',
    subtle: 'border-border/50',
    dashed: 'border-border border-dashed',
  };

  return (
    <hr
      role="separator"
      aria-orientation={orientation}
      className={cn(
        'border-0',
        orientationStyles[orientation],
        variantStyles[variant],
        orientation === 'horizontal' ? 'border-t' : 'border-l',
        className
      )}
      {...props}
    />
  );
}