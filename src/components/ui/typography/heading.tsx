import * as React from 'react';
import { cn } from '@/lib/utils';

interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  align?: 'left' | 'center' | 'right';
  className?: string;
}

const levelStyles: Record<number, string> = {
  1: 'text-4xl md:text-5xl lg:text-6xl font-bold tracking-[-0.03em]',
  2: 'text-3xl md:text-4xl lg:text-5xl font-semibold tracking-[-0.025em]',
  3: 'text-2xl md:text-3xl lg:text-4xl font-semibold',
  4: 'text-xl md:text-2xl lg:text-3xl font-medium',
  5: 'text-lg md:text-xl lg:text-2xl font-medium',
  6: 'text-base md:text-lg lg:text-xl font-medium',
};

const weightStyles = {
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

export const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ level = 1, weight = 'semibold', align = 'left', className, children, ...props }, ref) => {
    const Tag = `h${level}` as React.ElementType;
    return (
      <Tag
        ref={ref}
        className={cn(
          'font-display leading-tight text-foreground',
          levelStyles[level],
          weightStyles[weight],
          alignStyles[align],
          className
        )}
        {...props}
      >
        {children}
      </Tag>
    );
  }
);
Heading.displayName = 'Heading';