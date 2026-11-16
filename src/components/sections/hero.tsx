'use client';

import * as React from 'react';
import Link from 'next/link';
import { StaggerContainer, StaggerItem, Reveal, Animated } from '@/components/ui/animated';
import { Image } from '@/components/ui/image';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';

// --- Magic UI: Meteor Background Effect ---
const Meteor = ({ speed = 6, size = 1 }) => {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      className="fixed inset-0 pointer-events-none overflow-hidden"
      animate={reducedMotion ? undefined : {
        x: [-200, 200],
        rotation: [0, 360],
        opacity: [0.3, 0.7],
        transition: {
          duration: 20 + speed,
          easing: 'linear',
          repeat: Infinity,
        },
      }}
      style={{ animationDelay: `${Math.random() * 20}s` }}
    >
      <motion.div
        className="absolute rounded-full bg-white"
        style={{
          bottom: '-10%',
          left: `${Math.random() * 100}%`,
          width: `${size * 20}px`,
          height: `${size * 20}px`,
          opacity: reducedMotion ? 0 : 0.03,
          filter: `blur(${size * 4}px)`,
        }}
        animate={reducedMotion ? undefined : {
          translateY: ['-10%', '110%'],
          opacity: [0.5, 0.1],
          transition: {
            duration: 10 + speed,
            easing: 'linear',
          },
        }}
      />
    </motion.div>
  );
};

// --- Magic UI: Shimmer Button ---
const ShimmerButton = ({
  className,
  children,
  href = '#',
  onClick,
  disabled,
  ...props
}: {
  className?: string;
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <motion.a
      href={href}
      whileHover={{ scale: 1.05, boxShadow: 'var(--shadow-elevated), 0 0 60px -15px var(--color-primary-glow)' }}
      whileTap={{ scale: 0.95, transition: { duration: 0.08 } }}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)] hover-glow-primary',
        reducedMotion ? 'transition-none' : ''
      )}
      // @ts-ignore
      disabled={disabled || reducedMotion}
      aria-disabled={disabled || reducedMotion}
      onClick={onClick}
      {...props}
    >
      <span className="relative z-10">
        {children}
      </span>
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden opacity-70 rounded-[var(--radius-button)]"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%, rgba(255,255,255,0.1) 100%)',
          animation: reducedMotion ? 'none' : 'shimmer 3s ease-in-out infinite',
        }}
      />
    </motion.a>
  );
};

// --- Magic UI: Infinite Marquee - FIXED NAME ---
const InfiniteMarquee = ({
  items,
  className,
  style,
}: {
  items: React.ReactNode[];
  className?: string;
  style?: React.CSSProperties;
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(
        'overflow-hidden bg-gradient-to-r from-background/10 to-transparent w-full',
        className,
      )}
      style={{
        ...style,
        ...(reducedMotion ? { animation: 'none' } : {
          overflow: 'hidden',
        }),
      }}
    >
      <motion.div
        className="flex flex-nowrap gap-8 px-8"
        style={{ animationTimingFunction: 'linear' }}
        animate={reducedMotion ? undefined : {
          x: reducedMotion ? 0 : ['100%', '-100%'],
        }}
        transition={reducedMotion ? undefined : {
          duration: reducedMotion ? 0 : 20,
          repeat: Infinity,
          ease: 'linear',
        } as any}
      >
        {items.map((item, index) => (
          <motion.div
            key={index}
            className="flex items-center gap-4 min-w-[200px] px-4"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            {item}
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

// --- Hero Component ---
const buttonPrimary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)] hover-glow-primary';
const buttonPrimaryLg = 'h-14 px-8 py-3 text-base gap-2.5';
const buttonOutline = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground hover:border-primary/50';
const buttonOutlineLg = 'h-14 px-8 py-3 text-base gap-2.5';

interface HeroSlide {
  src: string;
  alt: string;
  headline: string;
  subheadline: string;
  primaryCTA: { label: string; href: string };
  secondaryCTA?: { label: string; href: string };
  badges: { label: string }[];
}

const heroSlides: HeroSlide[] = [
  {
    src: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1920',
    alt: 'Athlete performing Olympic lift in premium gym facility',
    headline: 'Train with Purpose.\nAchieve Beyond Limits.',
    subheadline: 'World-class coaching, science-backed programming, and a community that pushes you forward. This is fitness elevated.',
    primaryCTA: { label: 'Start Your Journey', href: '/join' },
    secondaryCTA: { label: 'Explore Programs', href: '/programs' },
    badges: [
      { label: '50+ Expert Trainers' },
      { label: '200+ Weekly Classes' },
      { label: 'Open 5AM–11PM' },
    ],
  },
  {
    src: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1920',
    alt: 'Strength training area with Olympic platforms',
    headline: 'Build Raw Strength.\nMaster the Fundamentals.',
    subheadline: 'Olympic platforms, calibrated plates, and expert coaching. The strongest version of you starts here.',
    primaryCTA: { label: 'Join Strength Hall', href: '/programs?category=strength' },
    secondaryCTA: { label: 'View Facilities', href: '/facilities' },
    badges: [
      { label: '12 Olympic Platforms' },
      { label: 'Eleiko Equipment' },
      { label: 'Competition Grade' },
    ],
  },
  {
    src: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=1920',
    alt: 'Recovery suite with sauna and cold plunge',
    headline: 'Recover Like a Pro.\nAdapt Faster.',
    subheadline: 'Infrared sauna, cold plunge, Normatec compression, and massage therapy. Recovery is where growth happens.',
    primaryCTA: { label: 'Experience Recovery', href: '/facilities#recovery' },
    secondaryCTA: { label: 'Elite Membership', href: '/membership' },
    badges: [
      { label: 'Infrared Sauna' },
      { label: 'Cold Plunge 39°F' },
      { label: 'Normatec Boots' },
    ],
  },
];

const stats = [
  { value: '50+', label: 'Expert Trainers' },
  { value: '200+', label: 'Weekly Classes' },
  { value: '30K+', label: 'Sq Ft Facility' },
  { value: '10K+', label: 'Active Members' },
];

export function Hero() {
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const resumeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const imageColumnRef = React.useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: imageColumnRef,
    offset: ['start end', 'end start'],
  });
  const rawParallaxY = useTransform(heroScrollProgress, [0, 1], [0, 48]);
  const parallaxY = useSpring(rawParallaxY, { stiffness: 60, damping: 20, mass: 0.6 });

  React.useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPlaying, reducedMotion]);

  React.useEffect(() => {
    return () => {
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
    };
  }, []);

  const slide = heroSlides[currentSlide];

  return (
    <section aria-labelledby="hero-headline" className="relative min-h-screen overflow-hidden bg-background gradient-mesh">
      <Meteor speed={8} size={1.2} />
      <Meteor speed={5} size={0.8} />
      <Meteor speed={3} size={1.5} />

      <div className="absolute inset-0 bg-gradient-mesh-hero pointer-events-none" aria-hidden="true" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_20%,var(--color-primary-glow)_0%,transparent_60%),radial-gradient(ellipse_50%_30%_at_10%_80%,var(--color-secondary-glow)_0%,transparent_60%)] pointer-events-none" aria-hidden="true" />
      <div className="absolute inset-0 grid-pattern-fine pointer-events-none" aria-hidden="true" />
      <div className="absolute inset-0 opacity-[0.015] noise-overlay pointer-events-none" aria-hidden="true" />

      <div className="relative z-10">
        <div className="mx-auto max-w-[var(--container-full)] px-[var(--container-padding)]">
          <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center min-h-screen">

            <div className="relative z-10 lg:pl-4 flex flex-col">
              <StaggerContainer staggerDelay={0.08} premium>
                <StaggerItem>
                  <Animated variant="fadeInUpFast">
                    <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-[var(--radius-badge)] px-4 py-2 mb-8 max-w-fit">
                      <span className="relative">
                        <span className="absolute -inset-0.5 bg-primary/20 blur-md opacity-50" aria-hidden="true" />
                        <span className="relative text-xs font-medium text-primary uppercase tracking-widest">Elite Performance Center</span>
                      </span>
                      <span className="text-xs text-muted-foreground font-medium">AURA FITNESS</span>
                    </div>
                  </Animated>
                </StaggerItem>

                <StaggerItem>
                  <Animated variant="textRevealLines" customVariants={{
                    initial: { opacity: 0, y: '120%' },
                    animate: { opacity: 1, y: '0%', transition: { duration: 1, ease: [0.25, 0.46, 0.45, 0.94] } },
                    exit: { opacity: 0, y: '-100%', transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } },
                  }}>
                    <h1
                      id="hero-headline"
                      className="font-display font-black tracking-[-0.04em] text-foreground leading-[1.05] text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl"
                    >
                      {slide.headline.split('\n').map((line, i) => (
                        <span key={i} className="block">{line}</span>
                      ))}
                    </h1>
                  </Animated>
                </StaggerItem>

                <StaggerItem>
                  <Animated variant="fadeInUp" customVariants={{
                    initial: { opacity: 0, y: 24 },
                    animate: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.2 } },
                  }}>
                    <p className="mt-8 text-lg md:text-xl lg:text-2xl xl:text-3xl text-muted-foreground max-w-2xl leading-relaxed font-light">
                      {slide.subheadline}
                    </p>
                  </Animated>
                </StaggerItem>

                <StaggerItem>
                  <Animated variant="fadeInUp" customVariants={{
                    initial: { opacity: 0, y: 24 },
                    animate: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.3 } },
                  }}>
                    <div className="mt-10 flex flex-col sm:flex-row gap-4">
                      <ShimmerButton
                        href={slide.primaryCTA.href}
                        className={cn(buttonPrimary, buttonPrimaryLg)}
                      >
                        {slide.primaryCTA.label}
                        <motion.span
                          className="ml-2 inline-flex"
                          animate={reducedMotion ? undefined : { x: [0, 4, 0] }}
                          transition={{ duration: 1.5, repeat: reducedMotion ? 0 : Infinity, ease: 'easeInOut' }}
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                        </motion.span>
                      </ShimmerButton>
                      {slide.secondaryCTA && (
                        <motion.a
                          href={slide.secondaryCTA.href}
                          className={cn(buttonOutline, buttonOutlineLg)}
                          whileHover={{ scale: 1.02, borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {slide.secondaryCTA.label}
                        </motion.a>
                      )}
                    </div>
                  </Animated>
                </StaggerItem>
              </StaggerContainer>

              <div className="mt-14 pt-8 border-t border-border/40">
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-xs font-medium text-muted-foreground/60 uppercase tracking-widest">Trusted By</span>
                  <div className="flex-1 h-px bg-gradient-to-r from-border/40 to-transparent" aria-hidden="true" />
                </div>
                {slide.badges && slide.badges.length > 0 && (
                  <div className="flex flex-wrap gap-3" role="list" aria-label="Trust indicators">
                    {slide.badges.map((badge, index) => (
                      <motion.div
                        key={`${currentSlide}-${index}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 * (index + 1), ease: [0.25, 0.46, 0.45, 0.94] }}
                        whileHover={{ y: -4, scale: 1.02 }}
                      >
                        <Badge variant="outline" className="gap-2 px-4 py-2.5 text-sm border-border/50 hover:border-primary/50 transition-colors glass-card">
                          <span className="text-primary" aria-hidden="true">✓</span>
                          {badge.label}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-10">
                <motion.div
                  className="flex flex-col items-center gap-2 text-muted-foreground/50"
                  animate={reducedMotion ? undefined : { y: [0, 8, 0] }}
                  transition={{ duration: 2, repeat: reducedMotion ? 0 : Infinity, ease: 'easeInOut' }}
                >
                  <span className="text-xs uppercase tracking-widest font-medium">Scroll to explore</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V4" />
                  </svg>
                </motion.div>
              </div>
            </div>

            <div ref={imageColumnRef} className="relative min-w-0 lg:pr-4">
              <Reveal variant="section" amount={0.2}>
                <motion.div
                  className="relative aspect-[4/5] md:aspect-[3/4] lg:aspect-square rounded-[var(--radius-card)] overflow-hidden shadow-[var(--shadow-elevated)]"
                  style={reducedMotion ? undefined : { y: parallaxY }}
                >
                  <div className="absolute inset-0 z-0">
                    {heroSlides.map((s, i) => (
                      <motion.div
                        key={i}
                        className="absolute inset-0 transition-opacity duration-1000"
                        style={{ opacity: i === currentSlide ? 1 : 0 }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: i === currentSlide ? 1 : 0 }}
                      >
                        <Image
                          src={s.src}
                          alt={s.alt}
                          fill
                          priority={i === 0}
                          className="object-cover"
                          sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                      </motion.div>
                    ))}
                  </div>
                  <Animated variant="imageReveal">
                    <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-background/20 to-transparent pointer-events-none" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--color-primary)_5%,transparent),transparent_70%)] pointer-events-none" />
                  </Animated>
                </motion.div>
              </Reveal>

              <Reveal variant="up" margin="0px 0px -150px 0px" amount={0.15}>
                <motion.div
                  className="absolute -bottom-4 -left-3 sm:-bottom-8 sm:-left-8 md:-bottom-10 md:-left-10 lg:-bottom-12 lg:-left-12"
                  whileHover={reducedMotion ? undefined : { y: -8, scale: 1.02, boxShadow: 'var(--shadow-elevated), 0 0 60px -15px var(--color-primary-glow)' }}
                  animate={reducedMotion ? undefined : { y: [0, -5, 0] }}
                  transition={{ duration: 4, repeat: reducedMotion ? 0 : Infinity, ease: 'easeInOut' }}
                >
                  <div className="glass-card rounded-[var(--radius-card)] p-5 sm:p-6 md:p-8 shadow-[var(--shadow-elevated)] max-w-sm lg:max-w-md metallic-border-subtle">
                    <div className="flex items-center gap-4 mb-5">
                      <motion.div
                        className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center"
                        animate={reducedMotion ? undefined : { rotate: [0, 0, 5, -5, 0] }}
                        transition={{ duration: 4, repeat: reducedMotion ? 0 : Infinity, ease: 'easeInOut' }}
                      >
                        <svg className="w-7 h-7 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </motion.div>
                      <div>
                        <p className="font-display font-bold text-foreground text-lg md:text-xl">Free 7-Day Trial</p>
                        <p className="text-sm text-muted-foreground font-medium">No commitment. Full access.</p>
                      </div>
                    </div>
                    <ul className="space-y-3 text-sm" role="list">
                      {[
                        'All facilities & equipment',
                        'Unlimited group classes',
                        'Coach consultation included',
                        'Member app access',
                        'Nutrition guidance',
                        'Progress tracking',
                      ].map((item, i) => (
                        <motion.li
                          key={i}
                          className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.4, delay: 0.1 * (i + 1), ease: [0.25, 0.46, 0.45, 0.94] }}
                        >
                          <motion.div
                            className="w-5 h-5 text-accent flex-shrink-0"
                            animate={reducedMotion ? undefined : { scale: [1, 1.2, 1] }}
                            transition={{ duration: 1.5, repeat: reducedMotion ? 0 : Infinity, delay: i * 0.2, ease: 'easeInOut' }}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                          </motion.div>
                          {item}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </Reveal>

              <InfiniteMarquee
                items={[
                  <div key="1" className="flex items-center gap-2 text-sm text-primary/60">
                    <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                    AURA Member
                  </div>,
                  <div key="2" className="flex items-center gap-2 text-sm text-primary/60">
                    <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                    30K+ Members
                  </div>,
                  <div key="3" className="flex items-center gap-2 text-sm text-primary/60">
                    <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                    50+ Trainers
                  </div>,
                  <div key="4" className="flex items-center gap-2 text-sm text-primary/60">
                    <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                    Open 24/7
                  </div>,
                ]}
              />
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-12 px-[var(--container-padding)] pb-8 lg:mt-0">
          <div className="mx-auto max-w-[var(--container-max)] mb-10" aria-hidden="true">
            <div className="h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent" />
            <div className="flex justify-center mt-3">
              <div className="w-12 h-1 rounded-full bg-primary/20" />
            </div>
          </div>
          <Reveal variant="up" margin="0px 0px -50px 0px" amount={0.1}>
            <div className="mx-auto max-w-[var(--container-max)] overflow-hidden">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
                {stats.map((stat, i) => (
                  <motion.div
                    key={i}
                    className="relative text-center px-4 py-3 rounded-[var(--radius-card)] bg-background/40 backdrop-blur-sm border border-border/20 hover:border-primary/20 transition-colors"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 * (i + 1), ease: [0.25, 0.46, 0.45, 0.94] }}
                    whileHover={{ y: -2 }}
                  >
                    <div className="relative inline-flex items-center justify-center">
                      <span className="font-display font-black text-foreground text-3xl md:text-4xl lg:text-5xl leading-none">{stat.value}</span>
                      <span className="ml-0.5 text-primary/20 font-display font-black text-2xl md:text-3xl lg:text-4xl self-start mt-1" aria-hidden="true">+</span>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm md:text-base text-muted-foreground font-medium uppercase tracking-wider">{stat.label}</p>
                    {i < stats.length - 1 && (
                      <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-px h-1/2 bg-gradient-to-b from-transparent via-border/30 to-transparent" aria-hidden="true" />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}