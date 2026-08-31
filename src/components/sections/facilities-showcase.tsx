'use client';

import * as React from 'react';
import Link from 'next/link';
import { Section } from '@/components/ui/section';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardMedia } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Image } from '@/components/ui/image';
import { config } from '@/config/demo-data';
import { FACILITY_CATEGORIES } from '@/config/types';
import { cn } from '@/lib/utils';

const buttonOutline = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground';
const buttonOutlineLg = 'h-14 px-8 py-3 text-base gap-2.5';

export function FacilitiesShowcase() {
  const featuredFacilities = config.facilities.slice(0, 3);

  return (
    <Section variant="muted" padding="lg" aria-labelledby="facilities-heading">
      <Reveal variant="up">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <Heading id="facilities-heading" level={2} className="mb-2">
              Premium Facilities
            </Heading>
            <Text variant="lead" muted>
              Purpose-built spaces for every training modality.
            </Text>
          </div>
          <Link
            href="/facilities"
            className={cn(buttonOutline, buttonOutlineLg)}
          >
            View All Facilities
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </Reveal>

      <Reveal variant="up">
        <StaggerContainer staggerDelay={0.1}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {featuredFacilities.map((facility) => (
              <StaggerItem key={facility.id}>
                <Card className="h-full flex flex-col overflow-hidden group">
                  <CardMedia aspectRatio="video" className="relative overflow-hidden">
                    <Image
                      src={facility.images[0]?.src}
                      alt={facility.images[0]?.alt}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" aria-hidden="true" />
                    <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between">
                      <Badge variant="secondary" size="sm">
                        {FACILITY_CATEGORIES[facility.category].label}
                      </Badge>
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857" />
                        </svg>
                        {facility.capacity}
                      </span>
                    </div>
                  </CardMedia>
                  <CardContent className="flex-1 flex flex-col pt-6">
                    <Heading level={3} className="mb-2">
                      {facility.name}
                    </Heading>
                    <Text variant="small" muted className="mb-4 flex-1">
                      {facility.description}
                    </Text>
                    <div className="flex flex-wrap gap-1.5 mb-4" role="list" aria-label="Features">
                      {facility.features.slice(0, 4).map((feature, i) => (
                        <Badge key={i} variant="muted" size="sm" className="text-[10px]">
                          {feature}
                        </Badge>
                      ))}
                      {facility.features.length > 4 && (
                        <Badge variant="muted" size="sm" className="text-[10px]">
                          +{facility.features.length - 4} more
                        </Badge>
                      )}
                    </div>
                    <div className="mt-auto">
                      <Link
                        href={`/facilities#${facility.id}`}
                        className="inline-flex items-center gap-2 font-medium text-sm text-primary hover:underline transition-colors focus-ring"
                      >
                        Explore Facility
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