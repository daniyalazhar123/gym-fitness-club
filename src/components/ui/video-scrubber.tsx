'use client';

import * as React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';

interface VideoScrubberProps {
  src: string;
  poster?: string;
  className?: string;
  height?: string;
  overlay?: boolean;
  children?: React.ReactNode;
}

export function VideoScrubber({
  src,
  poster,
  className,
  height = '150vh',
  overlay = true,
  children,
}: VideoScrubberProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = React.useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const videoProgress = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.05, 1, 1.05]);
  const textY = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [60, 0, 0, -60]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const unsubscribe = videoProgress.on('change', (v) => {
      if (video.duration && isFinite(video.duration)) {
        video.currentTime = v * video.duration;
      }
    });

    return () => {
      unsubscribe();
    };
  }, [videoProgress, isLoaded]);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoaded = () => setIsLoaded(true);
    video.addEventListener('loadeddata', handleLoaded);
    return () => video.removeEventListener('loadeddata', handleLoaded);
  }, []);

  return (
    <div ref={containerRef} className={cn('relative', className)} style={{ height }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div
          className="absolute inset-0"
          style={{ opacity, scale }}
        >
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            muted
            playsInline
            preload="auto"
            className="w-full h-full object-cover"
          />

          {!isLoaded && (
            <div className="absolute inset-0 bg-background flex items-center justify-center">
              <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </motion.div>

        {overlay && (
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/20 to-background/80 pointer-events-none" />
        )}

        {children && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ y: textY, opacity: textOpacity }}
          >
            {children}
          </motion.div>
        )}

        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          style={{ opacity: textOpacity }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-foreground/30 flex items-start justify-center p-1.5">
            <motion.div
              className="w-1.5 h-2.5 rounded-full bg-foreground/60"
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

interface ScrubberSectionProps {
  title: string;
  description?: string;
  className?: string;
}

export function ScrubberOverlay({ title, description, className }: ScrubberSectionProps) {
  return (
    <div className={cn('text-center max-w-3xl mx-auto px-6', className)}>
      <h2 className="font-display font-black text-4xl md:text-5xl lg:text-6xl text-foreground mb-4 leading-tight">
        {title}
      </h2>
      {description && (
        <p className="text-lg md:text-xl text-foreground/80 max-w-2xl mx-auto font-light leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
