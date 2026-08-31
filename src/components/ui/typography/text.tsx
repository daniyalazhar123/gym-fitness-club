import * as React from 'react';
import { cn } from '@/lib/utils';

interface TextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  variant?: 'lead' | 'body' | 'small' | 'caption' | 'label';
  weight?: 'light' | 'normal' | 'medium' | 'semibold' | 'bold';
  align?: 'left' | 'center' | 'right';
  muted?: boolean;
  className?: string;
}

const variantStyles = {
  lead: 'text-lg md:text-xl lg:text-2xl leading-relaxed',
  body: 'text-base md:text-lg leading-relaxed',
  small: 'text-sm leading-normal',
  caption: 'text-xs leading-normal',
  label: 'text-xs font-medium uppercase tracking-wider',
};

const weightStyles = {
  light: 'font-light',
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
};

const alignStyles = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export const Text = React.forwardRef<HTMLParagraphElement, TextProps>(
  ({ variant = 'body', weight = 'normal', align = 'left', muted = false, className, children, ...props }, ref) => {
    return (
      <p
        ref={ref}
        className={cn(
          'font-body',
          variantStyles[variant],
          weightStyles[weight],
          alignStyles[align],
          muted ? 'text-muted-foreground' : 'text-foreground',
          className
        )}
        {...props}
      >
        {children}
      </p>
    );
  }
);
Text.displayName = 'Text';