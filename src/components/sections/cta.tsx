'use client';

import * as React from 'react';
import Link from 'next/link';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Reveal } from '@/components/ui/animated';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const MotionLink = motion.create(Link);

const buttonPrimary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)]';
const buttonPrimaryXl = 'h-16 px-10 py-4 text-lg gap-3';
const buttonOutline = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground';
const buttonOutlineXl = 'h-16 px-10 py-4 text-lg gap-3';

export function CTASection() {
  return (
    <Section variant="gradient" padding="xl" aria-labelledby="cta-heading">
      <Reveal variant="up">
        <div className="text-center max-w-3xl mx-auto">
          <Heading id="cta-heading" level={2} className="mb-4">
            Ready to Begin?
            <br />
            <span className="text-primary">Your First Session Is On Us.</span>
          </Heading>
          <Text variant="lead" muted className="mb-10">
            Book a complimentary movement assessment. No obligation. Experience the difference expert coaching makes.
          </Text>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <MotionLink
              href="/join"
              className={cn(buttonPrimary, buttonPrimaryXl)}
              whileHover={{ scale: 1.03, boxShadow: 'var(--shadow-elevated), 0 0 60px -15px var(--color-primary-glow)' }}
              whileTap={{ scale: 0.97 }}
            >
              Start Free Trial
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </MotionLink>
            <MotionLink
              href="/contact"
              className={cn(buttonOutline, buttonOutlineXl)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              Schedule a Tour
            </MotionLink>
          </div>
          <Text variant="small" muted className="mt-8 max-w-sm mx-auto">
            30-day experience guarantee. Cancel anytime. No enrollment fees.
          </Text>
        </div>
      </Reveal>
    </Section>
  );
}