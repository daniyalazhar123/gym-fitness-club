'use client';

import { type Variants, type Transition } from 'framer-motion';

export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const fadeInUp: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
};

export const fadeInDown: Variants = {
  initial: { opacity: 0, y: -16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 16 },
};

export const fadeInLeft: Variants = {
  initial: { opacity: 0, x: -24 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 24 },
};

export const fadeInRight: Variants = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -24 },
};

export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.96 },
};

export const scaleInUp: Variants = {
  initial: { opacity: 0, scale: 0.96, y: 12 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.96, y: -12 },
};

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
};

export const staggerContainerSlow: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
};

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

export const staggerItemFade: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
};

export const slideUpReveal: Variants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, y: -24, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const slideDownReveal: Variants = {
  initial: { opacity: 0, y: -24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, y: 24, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

export const pageTransitionOptions: Transition = {
  duration: 0.35,
  ease: [0.25, 0.46, 0.45, 0.94],
};

export const pageExitOptions: Transition = {
  duration: 0.25,
  ease: [0.25, 0.46, 0.45, 0.94],
};

export const modalTransition: Variants = {
  initial: { opacity: 0, scale: 0.96, y: 12 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.3, ease: [0.34, 1.56, 0.64, 1.0] } },
  exit: { opacity: 0, scale: 0.96, y: 12, transition: { duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const modalBackdropTransition: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const drawerTransition: Variants = {
  initial: { opacity: 0, x: '100%' },
  animate: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, x: '100%', transition: { duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const drawerBackdropTransition: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const getReducedMotionVariants = (variants: Variants): Variants => ({
  ...variants,
  initial: { opacity: 1, ...variants.initial },
  animate: { opacity: 1, ...variants.animate },
  exit: { opacity: 1, ...variants.exit },
});

export const hoverLiftTransition: Transition = {
  duration: 0.2,
  ease: [0.25, 0.46, 0.45, 0.94],
};

export const pressScaleTransition: Transition = {
  duration: 0.05,
  ease: [0.25, 0.46, 0.45, 0.94],
};

export const motionPresets = {
  fast: { duration: 0.15, ease: [0.25, 0.46, 0.45, 0.94] },
  normal: { duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] },
  slow: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] },
  slower: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  spring: { duration: 0.5, ease: [0.34, 1.56, 0.64, 1.0] },
  springGentle: { duration: 0.6, ease: [0.34, 1.2, 0.64, 1.0] },
} as const;

export type MotionPresetKey = keyof typeof motionPresets;

// Premium animation variants
export const fadeInUpSlow: Variants = {
  initial: { opacity: 0, y: 32 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, y: -32, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const fadeInUpFast: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const scaleInSlow: Variants = {
  initial: { opacity: 0, scale: 0.94 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.7, ease: [0.34, 1.2, 0.64, 1.0] } },
  exit: { opacity: 0, scale: 0.94, transition: { duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const textRevealLines: Variants = {
  initial: { opacity: 0, y: '100%' },
  animate: { opacity: 1, y: '0%', transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, y: '-100%', transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const imageReveal: Variants = {
  initial: { opacity: 0, scale: 1.08 },
  animate: { opacity: 1, scale: 1, transition: { duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, scale: 1.02, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const cardHover: Variants = {
  initial: { y: 0, scale: 1 },
  hover: { y: -8, scale: 1.01, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
  tap: { y: -4, scale: 0.99, transition: { duration: 0.1, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const staggerContainerPremium: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.2,
    },
  },
};

export const staggerContainerFast: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.1,
    },
  },
};

export const cardHoverGlow: Variants = {
  initial: { boxShadow: 'var(--shadow-card)' },
  hover: { boxShadow: 'var(--shadow-elevated), 0 0 40px -10px var(--color-primary)', transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const buttonPress: Variants = {
  initial: { scale: 1 },
  hover: { scale: 1.02, transition: { duration: 0.15, ease: [0.25, 0.46, 0.45, 0.94] } },
  tap: { scale: 0.98, transition: { duration: 0.05, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const linkUnderline: Variants = {
  initial: { width: '0%', left: '50%' },
  hover: { width: '100%', left: '0%', transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const scrollReveal: Variants = {
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const sectionReveal: Variants = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] } },
};