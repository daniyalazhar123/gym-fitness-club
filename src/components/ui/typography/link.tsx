import * as React from 'react';
import NextLink from 'next/link';
import { cn } from '@/lib/utils';

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: 'default' | 'muted' | 'primary' | 'subtle';
  underline?: 'always' | 'hover' | 'never';
  external?: boolean;
  className?: string;
  href: string;
}

export function Link({
  variant = 'default',
  underline = 'hover',
  external = false,
  className,
  href,
  children,
  ...props
}: LinkProps) {
  const isExternal = external || href.startsWith('http');

  const variantStyles = {
    default: 'text-foreground',
    muted: 'text-muted-foreground',
    primary: 'text-primary',
    subtle: 'text-muted-foreground',
  };

  const underlineStyles = {
    always: 'underline underline-offset-2',
    hover: 'underline-offset-2 hover:underline',
    never: 'no-underline',
  };

  const baseStyles = 'inline-flex items-center gap-1.5 transition-colors duration-[var(--transition-fast)]';

  return (
    <NextLink
      href={href}
      className={cn(
        baseStyles,
        variantStyles[variant],
        underlineStyles[underline],
        className
      )}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      {...props}
    >
      {children}
      {isExternal && (
        <svg
          className="w-3.5 h-3.5 opacity-60"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      )}
    </NextLink>
  );
}