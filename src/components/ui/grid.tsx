import * as React from 'react';
import { cn } from '@/lib/utils';

interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  columns?: 1 | 2 | 3 | 4 | 5 | 6 | 12 | 'auto-fit' | 'auto-fill';
  cols?: { base?: number; sm?: number; md?: number; lg?: number; xl?: number };
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}

const gapStyles = {
  none: 'gap-0',
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
  '2xl': 'gap-12',
};

const columnStyles: Record<string, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
  12: 'grid-cols-12',
  'auto-fit': 'grid-cols-[repeat(auto-fit,minmax(0,1fr))]',
  'auto-fill': 'grid-cols-[repeat(auto-fill,minmax(0,1fr))]',
};

export function Grid({
  columns,
  cols,
  gap = 'md',
  className,
  children,
  ...props
}: GridProps) {
  const gridTemplateColumns = cols
    ? [
        cols.base && `grid-cols-${cols.base}`,
        cols.sm && `sm:grid-cols-${cols.sm}`,
        cols.md && `md:grid-cols-${cols.md}`,
        cols.lg && `lg:grid-cols-${cols.lg}`,
        cols.xl && `xl:grid-cols-${cols.xl}`,
      ].filter(Boolean).join(' ')
    : columns
    ? columnStyles[columns]
    : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div
      className={cn('grid', gridTemplateColumns, gapStyles[gap], className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface BentoGridProps extends React.HTMLAttributes<HTMLDivElement> {
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BentoGrid({ gap = 'md', className, children, ...props }: BentoGridProps) {
  return (
    <div
      className={cn(
        'grid',
        'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
        gapStyles[gap],
        className
      )}
      {...props}
    >
      {React.Children.map(children, (child, index) => {
        if (!React.isValidElement(child)) return child;
        const spans = [
          'lg:col-span-2 lg:row-span-1',
          'lg:col-span-1 lg:row-span-1',
          'lg:col-span-1 lg:row-span-2',
          'lg:col-span-2 lg:row-span-2',
          'lg:col-span-1 lg:row-span-1',
          'lg:col-span-1 lg:row-span-1',
        ];
        const childProps = child.props as React.HTMLAttributes<HTMLDivElement>;
        return React.cloneElement(child as React.ReactElement<any>, {
          className: cn(spans[index] || '', childProps.className),
        });
      })}
    </div>
  );
}