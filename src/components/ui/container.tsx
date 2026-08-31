import * as React from 'react';
import { cn } from '@/lib/utils';

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'narrow' | 'content' | 'full';
}

export function Container({ className, size = 'content', children, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto px-[var(--container-padding)]',
        size === 'narrow' && 'max-w-[var(--container-narrow)]',
        size === 'content' && 'max-w-[var(--container-max)]',
        size === 'full' && 'max-w-[var(--container-full)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}