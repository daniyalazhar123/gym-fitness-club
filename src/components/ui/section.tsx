import * as React from 'react';
import { cn } from '@/lib/utils';
import { Container } from './container';

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  variant?: 'default' | 'muted' | 'bordered' | 'gradient';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  containerSize?: 'narrow' | 'content' | 'full';
  as?: React.ElementType;
  className?: string;
}

export function Section({
  className,
  variant = 'default',
  padding = 'md',
  containerSize = 'content',
  as: Component = 'section',
  children,
  ...props
}: SectionProps) {
  const paddingStyles = {
    none: '',
    sm: 'py-[var(--section-space-sm)]',
    md: 'py-[var(--section-space-md)]',
    lg: 'py-[var(--section-space-lg)]',
    xl: 'py-[var(--section-space-xl)]',
  };

  const variantStyles = {
    default: 'bg-background',
    muted: 'bg-surface',
    bordered: 'bg-background border-y border-border',
    gradient: 'bg-background gradient-mesh',
  };

  return (
    <Component
      className={cn(
        'w-full',
        variantStyles[variant],
        paddingStyles[padding],
        className
      )}
      {...props}
    >
      <Container size={containerSize}>{children}</Container>
    </Component>
  );
}