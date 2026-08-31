'use client';

import * as React from 'react';
import { Section } from '@/components/ui/section';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';

const experienceFeatures = [
  {
    title: 'Member App',
    description: 'Track workouts, book classes, message coaches, and monitor progress — all in one place.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 10h6M9 14h6M9 18h6" />
      </svg>
    ),
  },
  {
    title: 'Nutrition Guidance',
    description: 'Evidence-based nutrition coaching tailored to your training goals and lifestyle.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2H15a2.5 2.5 0 002.5-2.5V5.5M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
      </svg>
    ),
  },
  {
    title: 'Recovery Suite',
    description: 'Normatec, infrared sauna, cold plunge, and massage therapy — included in Performance & Elite.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364M12 20h.01M16.682 6.318a4.5 4.5 0 010 6.364M12 20a6 6 0 110-12 6 6 0 010 12z" />
      </svg>
    ),
  },
  {
    title: 'Community Events',
    description: 'Monthly challenges, workshops, and social events. Training is better together.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 18.1c0 2.829-3.672 4.943-7.937 4.943-4.252 0-7.944-2.102-7.944-4.93 0-.762.072-2.27.224-3.99" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

export function ExperienceSection() {
  return (
    <Section variant="gradient" padding="lg" aria-labelledby="experience-heading">
      <Reveal variant="up">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Heading id="experience-heading" level={2} className="mb-4">
            More Than a Gym
          </Heading>
          <Text variant="lead" muted>
            An ecosystem designed for your complete physical development.
          </Text>
        </div>
      </Reveal>

      <Reveal variant="up">
        <StaggerContainer staggerDelay={0.1}>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {experienceFeatures.map((feature, _index) => (
              <StaggerItem key={feature.title} variant="fade">
                <motion.div
                  whileHover={{ y: -6, boxShadow: 'var(--shadow-elevated), 0 0 30px -10px var(--color-primary-glow)' }}
                  transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                <Card className="h-full text-center p-8">
                  <CardContent className="pt-0">
                    <div className="w-14 h-14 rounded-[var(--radius-button)] bg-primary/10 flex items-center justify-center mx-auto mb-6 text-primary">
                      {feature.icon}
                    </div>
                    <Heading level={3} className="mb-2">
                      {feature.title}
                    </Heading>
                    <Text variant="body" muted>
                      {feature.description}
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