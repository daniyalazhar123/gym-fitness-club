'use client';

import * as React from 'react';
import { Section } from '@/components/ui/section';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardMedia } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Image } from '@/components/ui/image';
import { Link } from '@/components/ui/typography/link';
import { config } from '@/config/demo-data';
import { cn } from '@/lib/utils';

const buttonOutline = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground';
const buttonOutlineLg = 'h-14 px-8 py-3 text-base gap-2.5';

export function TrainersPreview() {
  const featuredTrainers = config.trainers.slice(0, 3);

  return (
    <Section variant="default" padding="lg" aria-labelledby="trainers-heading">
      <Reveal variant="up">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <Heading id="trainers-heading" level={2} className="mb-2">
              Expert Coaching Team
            </Heading>
            <Text variant="lead" muted>
              Certified specialists dedicated to your progress.
            </Text>
          </div>
          <Link
            href="/trainers"
            className={cn(buttonOutline, buttonOutlineLg)}
          >
            View All Trainers
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </Reveal>

      <Reveal variant="up">
        <StaggerContainer staggerDelay={0.1}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {featuredTrainers.map((trainer) => (
              <StaggerItem key={trainer.slug}>
                <Card className="h-full flex flex-col overflow-hidden">
                   <CardMedia aspectRatio="portrait" className="bg-muted">
                    <Image
                      src={trainer.image.src}
                      alt={trainer.image.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" aria-hidden="true" />
                  </CardMedia>
                  <CardContent className="flex-1 flex flex-col pt-6 text-center">
                    <Heading level={3} className="mb-1">
                      {trainer.name}
                    </Heading>
                    <Text variant="small" className="text-primary font-medium mb-2">
                      {trainer.role}
                    </Text>
                    <Text variant="caption" muted className="mb-4">
                      {trainer.experience} · {trainer.clients} clients coached
                    </Text>
                    <div className="flex flex-wrap justify-center gap-1.5 mb-4" role="list" aria-label="Specializations">
                      {trainer.specializations.slice(0, 3).map((spec, i) => (
                        <Badge key={i} variant="muted" size="sm">
                          {spec}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 mb-4" role="list" aria-label="Certifications">
                      {trainer.certifications.slice(0, 3).map((cert, i) => (
                        <Badge key={i} variant="outline" size="sm" className="text-[10px]">
                          {cert}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex justify-center gap-3">
                      {trainer.social?.instagram && (
                        <a
                          href={trainer.social.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary transition-colors focus-ring rounded-full p-2"
                          aria-label={`${trainer.name} on Instagram`}
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                          </svg>
                        </a>
                      )}
                    </div>
                    <div className="mt-auto pt-4 border-t border-border">
                      <Link
                        href={trainer.cta.href}
                        variant="primary"
                        underline="hover"
                        className="inline-flex items-center gap-2 font-medium text-sm"
                      >
                        {trainer.cta.label}
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>
      </Reveal>
    </Section>
  );
}