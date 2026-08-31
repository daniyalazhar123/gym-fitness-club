'use client';

import * as React from 'react';
import { motion, type MotionProps, type Variants, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import {
  getReducedMotionVariants,
  fadeIn,
  fadeInUp,
  fadeInDown,
  fadeInLeft,
  fadeInRight,
  scaleIn,
  scaleInUp,
  staggerItem,
  staggerItemFade,
  slideUpReveal,
  slideDownReveal,
  motionPresets,
  // Premium animations
  fadeInUpSlow,
  fadeInUpFast,
  scaleInSlow,
  textRevealLines,
  imageReveal,
  cardHover,
  cardHoverGlow,
  staggerContainerPremium,
  staggerContainerFast,
  buttonPress,
  linkUnderline,
  scrollReveal,
  sectionReveal,
} from '@/lib/animations';

type MotionVariantKey =
  | 'fadeIn'
  | 'fadeInUp'
  | 'fadeInDown'
  | 'fadeInLeft'
  | 'fadeInRight'
  | 'scaleIn'
  | 'scaleInUp'
  | 'slideUpReveal'
  | 'slideDownReveal'
  | 'none'
  // Premium variants
  | 'fadeInUpSlow'
  | 'fadeInUpFast'
  | 'scaleInSlow'
  | 'textRevealLines'
  | 'imageReveal'
  | 'cardHover'
  | 'cardHoverGlow'
  | 'staggerContainerPremium'
  | 'staggerContainerFast'
  | 'buttonPress'
  | 'linkUnderline'
  | 'scrollReveal'
  | 'sectionReveal';

const motionVariants: Record<MotionVariantKey, Variants> = {
  fadeIn,
  fadeInUp,
  fadeInDown,
  fadeInLeft,
  fadeInRight,
  scaleIn,
  scaleInUp,
  slideUpReveal,
  slideDownReveal,
  // Premium
  fadeInUpSlow,
  fadeInUpFast,
  scaleInSlow,
  textRevealLines,
  imageReveal,
  cardHover,
  cardHoverGlow,
  staggerContainerPremium,
  staggerContainerFast,
  buttonPress,
  linkUnderline,
  scrollReveal,
  sectionReveal,
  none: {
    initial: { opacity: 1 },
    animate: { opacity: 1 },
    exit: { opacity: 1 },
  },
};

interface AnimatedProps extends Omit<MotionProps, 'variants' | 'initial' | 'animate' | 'exit' | 'transition'> {
  variant?: MotionVariantKey;
  customVariants?: Variants;
  preset?: keyof typeof motionPresets;
  children: React.ReactNode;
}

export function Animated({
  variant = 'fadeInUp',
  customVariants,
  preset,
  children,
  ...props
}: AnimatedProps) {
  const reducedMotion = useReducedMotion();

  const variants = customVariants ?? motionVariants[variant];

  const resolvedVariants = reducedMotion
    ? getReducedMotionVariants(variants)
    : variants;

  const transition = preset ? motionPresets[preset] : undefined;

  return (
    <motion.div
      variants={resolvedVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={transition}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface StaggerContainerProps extends Omit<MotionProps, 'variants' | 'initial' | 'animate' | 'exit' | 'transition'> {
  staggerDelay?: number;
  delayChildren?: number;
  slow?: boolean;
  premium?: boolean;
  fast?: boolean;
  children: React.ReactNode;
}

export function StaggerContainer({
  staggerDelay = 0.06,
  delayChildren = 0.1,
  slow = false,
  premium = false,
  fast = false,
  children,
  ...props
}: StaggerContainerProps) {
  const reducedMotion = useReducedMotion();

  let childStagger = staggerDelay;
  if (slow) childStagger = Math.max(childStagger, 0.1);
  if (premium) childStagger = Math.max(childStagger, 0.08);
  if (fast) childStagger = Math.min(childStagger, 0.04);

  const variants: Variants = React.useMemo(
    () => ({
      initial: {},
      animate: {
        transition: {
          staggerChildren: reducedMotion ? 0 : childStagger,
          delayChildren: reducedMotion ? 0 : delayChildren,
        },
      },
    }),
    [childStagger, delayChildren, reducedMotion]
  );

  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps extends Omit<MotionProps, 'variants' | 'initial' | 'animate' | 'exit' | 'transition'> {
  variant?: 'default' | 'fade';
  children: React.ReactNode;
}

export function StaggerItem({ variant = 'default', children, ...props }: StaggerItemProps) {
  const reducedMotion = useReducedMotion();

  const variants = variant === 'fade' ? staggerItemFade : staggerItem;

  const resolvedVariants = reducedMotion
    ? getReducedMotionVariants(variants)
    : variants;

  return (
    <motion.div
      variants={resolvedVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface HoverAnimatedProps extends Omit<MotionProps, 'variants' | 'initial' | 'animate' | 'exit' | 'transition' | 'whileHover' | 'whileTap'> {
  lift?: boolean;
  scale?: boolean;
  glow?: boolean;
  children: React.ReactNode;
}

export function HoverAnimated({ lift = false, scale = false, glow = false, children, ...props }: HoverAnimatedProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={!reducedMotion && (lift || scale || glow)
        ? {
            y: lift ? -8 : 0,
            scale: scale ? 1.02 : 1,
            boxShadow: glow ? 'var(--shadow-elevated), 0 0 40px -10px var(--color-primary)' : undefined,
            transition: motionPresets.normal,
          }
        : undefined}
      whileTap={!reducedMotion && (lift || scale)
        ? {
            y: lift ? -4 : 0,
            scale: scale ? 0.98 : 1,
            transition: motionPresets.fast,
          }
        : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface RevealProps extends Omit<MotionProps, 'variants' | 'initial' | 'animate' | 'exit' | 'transition'> {
  variant?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'section' | 'scroll';
  once?: boolean;
  margin?: string;
  amount?: number;
  children: React.ReactNode;
}

export function Reveal({
  variant = 'up',
  once = true,
  margin = '0px 0px -100px 0px',
  amount = 0.1,
  children,
  ...props
}: RevealProps) {
  const reducedMotion = useReducedMotion();

  const variants = {
    up: slideUpReveal,
    down: slideDownReveal,
    left: fadeInLeft,
    right: fadeInRight,
    scale: scaleInUp,
    section: sectionReveal,
    scroll: scrollReveal,
  }[variant];

  const resolvedVariants = reducedMotion
    ? getReducedMotionVariants(variants)
    : variants;

  return (
    <motion.div
      variants={resolvedVariants}
      initial="initial"
      whileInView="animate"
      viewport={{ once, margin, amount }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface PresenceProps {
  present: boolean;
  children: React.ReactNode;
  variant?: MotionVariantKey;
}

export function Presence({
  present,
  children,
  variant = 'fadeIn',
}: PresenceProps) {
  const reducedMotion = useReducedMotion();
  const variants = motionVariants[variant];
  const resolvedVariants = reducedMotion ? getReducedMotionVariants(variants) : variants;

  return (
    <AnimatePresence mode="wait">
      {present && (
        <motion.div
          variants={resolvedVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}