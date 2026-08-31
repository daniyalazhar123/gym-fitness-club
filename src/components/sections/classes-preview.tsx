'use client';

import * as React from 'react';
import { Section } from '@/components/ui/section';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { config } from '@/config/demo-data';
import { INTENSITY_LEVELS } from '@/config/types';
import Link from 'next/link';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function ClassesPreview() {
  const [dayIndex, setDayIndex] = React.useState(0);

  React.useEffect(() => {
    const today = new Date().getDay();
    setDayIndex(today === 0 ? 6 : today - 1);
  }, []);

  const todaysClasses = config.schedule.classes
    .filter((c) => c.day === dayIndex + 1)
    .slice(0, 5);

  const renderClassCard = (cls: typeof todaysClasses[0]) => (
    <StaggerItem key={cls.id} variant="fade">
      <Card className="overflow-hidden hover-lift">
        <CardContent className="pt-0">
          <div className="grid grid-cols-[auto_1fr_auto] gap-3 sm:gap-4 items-center p-4">
            <div className="text-center w-[70px] sm:w-20 flex-shrink-0 min-w-[70px]">
              <div className="font-display font-bold text-2xl text-foreground">
                {cls.time.slice(0, 5)}
              </div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">
                {cls.duration} min
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Heading level={4} className="text-base font-medium">
                  {cls.name}
                </Heading>
                <Badge
                  size="sm"
                  variant={INTENSITY_LEVELS[cls.intensity]?.color === 'var(--color-accent)' ? 'accent'
                    : INTENSITY_LEVELS[cls.intensity]?.color === 'var(--color-primary)' ? 'primary'
                    : INTENSITY_LEVELS[cls.intensity]?.color === 'var(--color-warning)' ? 'warning'
                    : 'destructive'}
                >
                  {INTENSITY_LEVELS[cls.intensity]?.label}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-2">
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857" />
                  </svg>
                  {cls.trainer}
                </span>
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {cls.location}
                </span>
              </div>
              <div className="text-sm text-muted-foreground line-clamp-2">
                {cls.description}
              </div>
            </div>
            <div className="flex items-center justify-end">
              <div className="text-right">
                <div className="text-xs text-muted-foreground mb-1">
                  {cls.booked}/{cls.capacity} booked
                </div>
                <div className="w-20 h-2 bg-muted rounded-full overflow-hidden" role="progressbar" aria-valuenow={cls.booked} aria-valuemin={0} aria-valuemax={cls.capacity} aria-label={`${cls.booked} of ${cls.capacity} spots booked`}>
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-300"
                    style={{ width: `${cls.capacity > 0 ? (cls.booked / cls.capacity) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </StaggerItem>
  );

  return (
    <Section variant="muted" padding="lg" aria-labelledby="classes-heading">
      <Reveal variant="up">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <Heading id="classes-heading" level={2} className="mb-2">
              Today's Classes
            </Heading>
            <Text variant="lead" muted>
              {DAYS[dayIndex]} · All times shown in local gym time
            </Text>
          </div>
          <Button variant="outline" size="lg" asChild>
            <Link href="/classes">
              Full Schedule
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </Link>
          </Button>
        </div>
      </Reveal>

      <Reveal variant="up">
        <StaggerContainer staggerDelay={0.06}>
          <div className="space-y-3 max-w-2xl mx-auto">
            {todaysClasses.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Text variant="body" muted>
                    No classes scheduled for today.{' '}
                    <Link href="/classes" className="text-primary hover:underline">
                      View full schedule
                    </Link>
                  </Text>
                </CardContent>
              </Card>
            ) : (
              todaysClasses.map((cls, _index) => renderClassCard(cls))
            )}
          </div>
        </StaggerContainer>
      </Reveal>

      <Reveal variant="up">
        <div className="mt-8 text-center">
          <Button variant="outline" size="lg" asChild>
            <Link href="/classes">
              View Full Weekly Schedule
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </Link>
          </Button>
        </div>
      </Reveal>
    </Section>
  );
}