'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal } from '@/components/ui/animated';
import { cn } from '@/lib/utils';

const MotionLink = motion.create(Link);

export function TestimonialsCarousel() {
  return (
    <Section variant="muted" padding="lg" aria-labelledby="testimonials-heading">
      <Reveal variant="up">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <Badge variant="outline" className="mb-4 border-primary/30 text-primary">
            Community &amp; Results
          </Badge>
          <Heading id="testimonials-heading" level={2} className="mb-4">
            Member Testimonials Coming Soon
          </Heading>
          <Text variant="lead" muted>
            We only publish verified stories from real AURA FITNESS members. Authenticated member
            reviews and progress milestones are currently being collected.
          </Text>
        </div>
      </Reveal>

      <Reveal variant="up">
        <Card className="max-w-3xl mx-auto glass-card metallic-border-subtle">
          <CardContent className="p-8 sm:p-10 text-center space-y-6">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto text-primary">
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.75}
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
              </svg>
            </div>

            <div className="space-y-2 max-w-xl mx-auto">
              <Heading level={3} className="text-xl sm:text-2xl">
                Testimonials Coming Soon
              </Heading>
              <Text variant="body" muted>
                Experience our coaching, facilities, and programming firsthand — and share your own
                progress story as an AURA FITNESS member.
              </Text>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <MotionLink
                href="/programs"
                className={cn(
                  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background h-12 px-6 py-2 bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)] hover-glow-primary w-full sm:w-auto'
                )}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Explore Programs
              </MotionLink>
              <MotionLink
                href="/contact"
                className={cn(
                  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background h-12 px-6 py-2 border-2 border-border bg-transparent text-foreground hover:bg-muted hover:border-primary/50 w-full sm:w-auto'
                )}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Schedule a Tour
              </MotionLink>
            </div>
          </CardContent>
        </Card>
      </Reveal>
    </Section>
  );
}
