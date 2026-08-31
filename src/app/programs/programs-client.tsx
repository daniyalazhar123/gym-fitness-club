'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardMedia } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { Image } from '@/components/ui/image';
import { config } from '@/config/demo-data';
import { PROGRAM_CATEGORIES, DIFFICULTY_LEVELS } from '@/config/types';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { motion } from 'framer-motion';

const MotionLink = motion.create(Link);

const difficultyColors = {
  beginner: 'accent',
  intermediate: 'primary',
  advanced: 'warning',
  'all-levels': 'secondary',
} as const;

export function ProgramsPageClient() {
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get('category');
  const activeCategory = rawCategory && rawCategory in PROGRAM_CATEGORIES ? (rawCategory as keyof typeof PROGRAM_CATEGORIES) : null;
  const visiblePrograms = activeCategory
    ? config.programs.filter((p) => p.category === activeCategory)
    : config.programs;

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Section variant="gradient" padding="xl" aria-labelledby="programs-hero" className="relative">
        <div className="absolute inset-0 bg-gradient-mesh-hero opacity-50" aria-hidden="true" />
        <div className="absolute inset-0 grid-pattern-fine" aria-hidden="true" />
        <div className="relative max-w-3xl mx-auto text-center">
          <Reveal variant="up">
            <Heading id="programs-hero" level={1} className="mb-4 text-balance">
              Training Programs
            </Heading>
          </Reveal>
          <Reveal variant="up">
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto text-balance">
              Science-backed programming for every goal and experience level. Each program is periodized, progressive, and coached.
            </Text>
          </Reveal>
          <Reveal variant="up">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <MotionLink
                href="/join"
                className={cn(
                  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)] hover-glow-primary',
                  'h-14 px-8 py-3 text-base gap-2.5 min-h-[44px]'
                )}
              >
                Start Your Journey
              </MotionLink>
              <MotionLink
                href="/contact"
                className={cn(
                  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground hover:border-primary/50',
                  'h-14 px-8 py-3 text-base gap-2.5 min-h-[44px]'
                )}
              >
                Book a Consultation
              </MotionLink>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="all-programs" className="relative">
        <div className="absolute inset-0 bg-grid-white\/5" aria-hidden="true" />
        <Reveal variant="up">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
            <div>
              <Heading id="all-programs" level={2} className="mb-2 text-balance">
                {activeCategory ? PROGRAM_CATEGORIES[activeCategory].label : 'All Programs'}
              </Heading>
              <Text variant="body" muted className="text-balance">
                Filter by category or browse all options below.
              </Text>
              {activeCategory && (
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 mt-3 px-4 py-2 rounded-[var(--radius-badge)] bg-primary/10 border border-primary/20 text-sm font-medium text-primary hover:bg-primary/20 transition-colors focus-ring"
                >
                  Clear filter: {PROGRAM_CATEGORIES[activeCategory].label}
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </Link>
              )}
            </div>
          </div>
        </Reveal>

        <Reveal variant="up">
          <StaggerContainer staggerDelay={0.08}>
            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
              {visiblePrograms.map((program) => (
                <StaggerItem key={program.slug}>
                  <motion.article
                    whileHover={{ y: -8, scale: 1.02 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="group"
                  >
                    <Card className="h-full flex flex-col overflow-hidden glass-card metallic-border-subtle border-zinc-800 hover:border-orange-500/50 hover:shadow-[var(--shadow-card-glow-primary)] transition-all duration-500 ease-expo">
                      <CardMedia aspectRatio="video" className="relative overflow-hidden">
                        <Image
                          src={program.image.src}
                          alt={program.image.alt}
                          fill
                          priority={visiblePrograms.indexOf(program) < 3}
                          className="object-cover transition-transform duration-700 group-hover:scale-110"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                        <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
                        <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap gap-2">
                          <Badge variant="secondary" size="sm" className="px-3 py-1.5 backdrop-blur-sm">
                            {PROGRAM_CATEGORIES[program.category].label}
                          </Badge>
                          <Badge
                            size="sm"
                            variant={difficultyColors[program.difficulty] as 'accent' | 'primary' | 'warning' | 'secondary'}
                            className="px-3 py-1.5 backdrop-blur-sm"
                          >
                            {DIFFICULTY_LEVELS[program.difficulty].label}
                          </Badge>
                        </div>
                      </CardMedia>
                      <CardContent className="flex-1 flex flex-col p-6 pt-6 space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <Heading level={3} className="mb-1 line-clamp-2 text-balance pr-4">
                            {program.title}
                          </Heading>
                        </div>
                        <Text variant="small" muted className="flex-1 leading-relaxed text-balance">
                          {program.shortDescription}
                        </Text>
                        <div className="flex flex-wrap items-center gap-3 mb-2 pt-2 border-t border-border/50" role="list" aria-label="Program details">
                          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground ">
                            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium text-foreground">{program.duration}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground ">
                            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857" />
                            </svg>
                            <span className="font-medium text-foreground">{program.frequency}</span>
                          </span>
                        </div>
                        <div className="mt-auto pt-4">
                          <MotionLink
                            href={program.cta.href}
                            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto font-medium text-primary hover:text-orange-400 transition-colors focus-ring group relative overflow-hidden"
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            View Details
                            <motion.svg
                              className="w-4 h-4 flex-shrink-0"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                              initial={{ x: 0 }}
                              whileHover={{ x: 4 }}
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                            </motion.svg>
                          </MotionLink>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.article>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
        </Reveal>
      </Section>

      <Section variant="muted" padding="lg" aria-labelledby="categories-heading" className="relative">
        <div className="absolute inset-0 bg-grid-white\/5" aria-hidden="true" />
        <Reveal variant="up">
          <Heading id="categories-heading" level={2} className="mb-8 text-center text-balance">
            Program Categories
          </Heading>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
            {Object.entries(PROGRAM_CATEGORIES).map(([key, category]) => (
              <motion.article
                key={key}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <Card className="hover-lift glass-card metallic-border-subtle border-zinc-800 hover:border-orange-500/50 transition-all duration-500">
                  <Link href={`/programs?category=${key}`} className="flex flex-col justify-center p-6 text-center min-h-[200px]">
                    <Heading level={3} className="mb-2 text-balance">{category.label}</Heading>
                    <Text variant="body" muted className="text-balance">{category.description}</Text>
                  </Link>
                </Card>
              </motion.article>
            ))}
          </div>
        </Reveal>
      </Section>
    </div>
  );
}