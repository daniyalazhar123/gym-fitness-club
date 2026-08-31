'use client';

import * as React from 'react';
import NextImage from 'next/image';
import { cn } from '@/lib/utils';

interface ImageProps extends Omit<React.ComponentProps<typeof NextImage>, 'alt' | 'src'> {
  src: string;
  alt: string;
  variant?: 'default' | 'rounded' | 'circle' | 'hero';
  priority?: boolean;
  fill?: boolean;
  className?: string;
  unoptimized?: boolean;
  sizes?: string;
}

export function Image({
  src,
  alt,
  variant = 'default',
  priority = false,
  fill = false,
  className,
  unoptimized = false,
  sizes,
  ...props
}: ImageProps) {
  const [hasError, setHasError] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  const imgRef = React.useRef<HTMLImageElement | null>(null);

  const attachImg = (node: HTMLImageElement | null) => {
    imgRef.current = node;
    if (node && node.complete && node.naturalWidth > 0) {
      setIsLoading(false);
    }
  };

  const variantStyles = {
    default: '',
    rounded: 'rounded-[var(--radius-image)]',
    circle: 'rounded-full',
    hero: 'rounded-[var(--radius-card)]',
  };

  const isExternal = src.startsWith('http');

  const wrapperClassName = cn(
    'relative overflow-hidden',
    fill && 'absolute inset-0',
    variantStyles[variant],
    className
  );

  const resolvedSizes = sizes ?? (fill ? '100vw' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw');

  return (
    <div className={wrapperClassName}>
      {!hasError && (
        <NextImage
          ref={attachImg}
          src={src}
          alt={alt}
          priority={priority}
          fill={fill}
          unoptimized={isExternal ? true : unoptimized}
          sizes={resolvedSizes}
          className={cn(
            'object-cover object-center transition-opacity duration-300',
            !fill && 'w-full h-full',
            variantStyles[variant],
            isLoading ? 'opacity-0' : 'opacity-100'
          )}
          onLoad={() => setIsLoading(false)}
          onError={() => {
            setHasError(true);
            setIsLoading(false);
          }}
          {...props}
        />
      )}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted border border-border/50">
          <div className="text-center p-4">
            <svg className="w-10 h-10 mx-auto mb-2 text-muted-foreground/40" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <p className="text-xs text-muted-foreground/60">{alt}</p>
          </div>
        </div>
      )}
      {isLoading && !hasError && (
        <div className="absolute inset-0 bg-muted/30 animate-pulse" aria-hidden="true" />
      )}
    </div>
  );
}

interface PictureProps {
  src: string;
  alt: string;
  variant?: 'default' | 'rounded' | 'circle' | 'hero';
  priority?: boolean;
  className?: string;
  widths?: number[];
}

export function ResponsiveImage({
  src,
  alt,
  variant = 'default',
  priority = false,
  className,
  widths = [640, 960, 1280, 1920],
}: PictureProps) {
  return (
    <Image
      src={src}
      alt={alt}
      variant={variant}
      priority={priority}
      className={className}
      sizes={`(max-width: 768px) 100vw, (max-width: ${widths[1]}px) 50vw, ${widths[2]}px`}
    />
  );
}