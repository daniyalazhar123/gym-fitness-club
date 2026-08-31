import type { Metadata } from 'next';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardMedia } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { Image } from '@/components/ui/image';
import { config } from '@/config/demo-data';
import { FACILITY_CATEGORIES } from '@/config/types';
import { cn } from '@/lib/utils';

const buttonPrimary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)]';
const buttonPrimaryLg = 'h-14 px-8 py-3 text-base gap-2.5';
const buttonOutline = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground';
const buttonOutlineLg = 'h-14 px-8 py-3 text-base gap-2.5';

export const metadata: Metadata = {
  title: 'Facilities',
  description: 'Explore our premium training facilities — Olympic platforms, functional zones, recovery suites, and studios.',
};

export default function FacilitiesPage() {
  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="facilities-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="facilities-hero" level={1} className="mb-4">
              Premium Facilities
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              Purpose-built spaces for every training modality. 30,000+ sq ft of world-class equipment and amenities.
            </Text>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="/join"
                className={cn(buttonPrimary, buttonPrimaryLg)}
              >
                Start Training
              </a>
              <a
                href="/contact"
                className={cn(buttonOutline, buttonOutlineLg)}
              >
                Schedule a Tour
              </a>
            </div>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="all-facilities">
        <Reveal variant="up">
          <Heading id="all-facilities" level={2} className="mb-10 text-center">
            Our Facilities
          </Heading>
        </Reveal>

        <Reveal variant="up">
          <StaggerContainer staggerDelay={0.08}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {config.facilities.map((facility) => (
                <StaggerItem key={facility.id}>
                  <Card className="h-full flex flex-col overflow-hidden group">
                    <CardMedia aspectRatio="video" className="relative overflow-hidden">
                      <Image
                        src={facility.images[0]?.src}
                        alt={facility.images[0]?.alt}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        priority={false}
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
                      <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{facility.hours}</span>
                      </div>
                      <div className="mt-auto">
                        <a
                          href="/contact"
                          className="inline-flex items-center gap-2 font-medium text-primary hover:underline transition-colors focus-ring"
                        >
                          Schedule a Tour
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                        </a>
                      </div>
                    </CardContent>
                  </Card>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
        </Reveal>
      </Section>

      <Section variant="muted" padding="lg" aria-labelledby="categories-heading">
        <Reveal variant="up">
          <Heading id="categories-heading" level={2} className="mb-8 text-center">
            Facility Categories
          </Heading>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
            {Object.entries(FACILITY_CATEGORIES).map(([key, category]) => (
              <Card key={key} className="hover-lift p-6 text-center">
                <div className="w-12 h-12 rounded-[var(--radius-button)] mx-auto mb-4 flex items-center justify-center bg-primary/10 text-primary">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <Heading level={3} className="mb-2">{category.label}</Heading>
                <Text variant="small" muted>
                  {config.facilities.filter(f => f.category === key).length} areas
                </Text>
              </Card>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section variant="gradient" padding="xl" aria-labelledby="amenities-heading">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="amenities-heading" level={2} className="mb-4">
              Member Amenities
            </Heading>
            <Text variant="lead" muted className="mb-10">
              Premium amenities that make daily training seamless.
            </Text>
          </div>
        </Reveal>

        <Reveal variant="up">
          <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
            {[
              'Luxury locker rooms (keyless entry)',
              'Rainfall showers, premium toiletries',
              'Towel service (Elite tier)',
              'Steam rooms (M/W)',
              'Hydration stations (filtered, chilled)',
              'Co-working lounge with WiFi',
              'Healthy café (protein, smoothies, bowls)',
              'Member app with workout tracking',
              'InBody scans (Performance & Elite)',
            ].map((amenity, index) => (
              <div key={index} className="flex items-center gap-3 p-4 bg-card rounded-[var(--radius-card)] border border-border text-left">
                <div className="w-10 h-10 rounded-[var(--radius-button)] bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <Text variant="small">{amenity}</Text>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section variant="bordered" padding="xl" aria-labelledby="tour-cta">
        <Reveal variant="up">
          <div className="text-center max-w-2xl mx-auto">
            <Heading id="tour-cta" level={2} className="mb-4">
              Want to See It in Person?
            </Heading>
            <Text variant="lead" muted className="mb-8">
              Schedule a guided tour with our team. No pressure — just a walkthrough of everything we offer.
            </Text>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="/contact"
                className={cn(buttonPrimary, buttonPrimaryLg)}
              >
                Schedule a Tour
              </a>
              <a
                href="/join"
                className={cn(buttonOutline, buttonOutlineLg)}
              >
                View Membership
              </a>
            </div>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}