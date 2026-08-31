'use client';

import * as React from 'react';
import Link from 'next/link';
import { Section } from '@/components/ui/section';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';

const methodologySteps = [
  {
    number: '01',
    title: 'Assess',
    description: 'Comprehensive movement screen, strength testing, and goal clarification. We establish your baseline before prescribing anything.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Program',
    description: 'Individualized periodized plan built on your assessment. Progressive overload, exercise selection, and volume tailored to your physiology.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Coach',
    description: 'Weekly check-ins, technique refinement, and real-time adjustments. Your coach ensures execution matches intention.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Adapt',
    description: 'Data-driven modifications based on readiness, progress, and life demands. Training evolves with you, not against you.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
  },
];

export function MethodologySection() {
  return (
    <Section variant="bordered" padding="lg" aria-labelledby="methodology-heading">
      <Reveal variant="up">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Heading id="methodology-heading" level={2} className="mb-4">
            Our Training Methodology
          </Heading>
          <Text variant="lead" muted>
            A systematic, evidence-based approach that delivers consistent results.
          </Text>
        </div>
      </Reveal>

      <Reveal variant="up">
        <StaggerContainer staggerDelay={0.1}>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {methodologySteps.map((step, _index) => (
              <StaggerItem key={step.number} variant="fade">
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                <Card className="h-full relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-14 h-14 rounded-[var(--radius-button)] bg-primary/10 flex items-center justify-center text-primary mb-4">
                        {step.icon}
                      </div>
                      <div className="flex-1">
                        <div className="text-3xl font-display font-bold text-primary/30 mb-2" aria-hidden="true">
                          {step.number}
                        </div>
                        <Heading level={3} className="mb-2">
                          {step.title}
                        </Heading>
                        <Text variant="body" muted>
                          {step.description}
                        </Text>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                </motion.div>
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>
      </Reveal>

      <div className="mt-16">
        <Reveal variant="up">
          <div className="bg-surface border border-border rounded-[var(--radius-card)] p-8 md:p-12 text-center">
            <Heading level={3} className="mb-4">
              Ready to Experience the Difference?
            </Heading>
            <Text variant="lead" muted className="mb-8 max-w-2xl mx-auto">
              Book a complimentary movement assessment and experience our methodology firsthand.
            </Text>
            <Link
              href="/join"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3 rounded-[var(--radius-button)] font-medium hover:bg-primary-hover transition-colors focus-ring"
            >
              Book Free Assessment
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}