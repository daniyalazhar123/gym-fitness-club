'use client';

import * as React from 'react';
import { Section } from '@/components/ui/section';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent } from '@/components/ui/card';
import { config } from '@/config/demo-data';
import { motion } from 'framer-motion';

const iconList = (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);
const iconScience = (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);
const iconFacilities = (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
);
const iconCommunity = (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 18.1c0 2.829-3.672 4.943-7.937 4.943-4.252 0-7.944-2.102-7.944-4.93 0-.762.072-2.27.224-3.99" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const iconMap: Record<string, React.ReactNode> = {
  'Expert Coaching': iconList,
  'Science-Based Programming': iconScience,
  'Premium Facilities': iconFacilities,
  'Community Driven': iconCommunity,
};

export function TrustSection() {
  const { trust } = config;

  return (
    <Section variant="muted" padding="lg" aria-labelledby="trust-heading">
      <Reveal variant="up">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Heading id="trust-heading" level={2} className="mb-4">
            {trust.headline}
          </Heading>
          {trust.subheadline && (
            <Text variant="lead" muted>
              {trust.subheadline}
            </Text>
          )}
        </div>
      </Reveal>

      <Reveal variant="up">
        <StaggerContainer staggerDelay={0.08}>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {trust.values.map((value, _index) => (
              <StaggerItem key={value.title} variant="fade">
                <motion.div
                  whileHover={{ y: -6, boxShadow: 'var(--shadow-elevated), 0 0 30px -10px var(--color-primary-glow)' }}
                  transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                <Card className="h-full">
                  <CardContent className="pt-6">
                    <div className="w-12 h-12 rounded-[var(--radius-button)] bg-primary/10 flex items-center justify-center mb-4 text-primary">
                      {iconMap[value.title] || iconList}
                    </div>
                    <Heading level={3} className="mb-2">
                      {value.title}
                    </Heading>
                    <Text variant="body" muted>
                      {value.description}
                    </Text>
                  </CardContent>
                </Card>
                </motion.div>
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>
      </Reveal>
    </Section>
  );
}