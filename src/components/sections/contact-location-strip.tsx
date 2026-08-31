'use client';

import * as React from 'react';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Reveal, StaggerContainer, StaggerItem } from '@/components/ui/animated';
import { config } from '@/config/demo-data';

export function ContactLocationStrip() {
  const { contact } = config;

  return (
    <Section variant="bordered" padding="lg" aria-labelledby="contact-location-heading">
      <Reveal variant="up">
        <div className="max-w-[var(--container-full)] mx-auto">
          <StaggerContainer staggerDelay={0.1}>
            <div className="grid lg:grid-cols-3 gap-8">
            <StaggerItem>
            <div className="lg:col-span-2">
              <div className="glass-card metallic-border-subtle rounded-[var(--radius-card)] overflow-hidden">
                <div className="relative aspect-video">
                  <iframe
                    title="AURA FITNESS Location"
                    src={`https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || ''}&q=${encodeURIComponent(`${contact.address.street}, ${contact.address.city}, ${contact.address.state} ${contact.address.zip}`)}`}
                    className="absolute inset-0 w-full h-full border-0"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>

            </StaggerItem>
            <StaggerItem>
            <div className="space-y-6">
              <div className="glass-card metallic-border-subtle rounded-[var(--radius-card)] p-6 md:p-8">
                <Heading level={3} className="mb-2">Visit Us</Heading>
                <Text variant="body" muted className="mb-4">
                  {contact.address.street}<br />
                  {contact.address.city}, {contact.address.state} {contact.address.zip}
                </Text>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(`${contact.address.street}, ${contact.address.city}, ${contact.address.state} ${contact.address.zip}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-[var(--radius-button)] text-sm font-medium hover:bg-primary-hover transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Get Directions
                  </a>
                  <a
                    href={`tel:${contact.phone}`}
                    className="inline-flex items-center gap-2 px-4 py-2 border-2 border-border bg-transparent hover:bg-muted hover:text-foreground rounded-[var(--radius-button)] text-sm font-medium transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.502L17.836 21a1 1 0 01-1.21.502l-4.493-1.498a1 1 0 01-.502-.502l-1.498-4.493a1 1 0 01-.684-.502z" />
                    </svg>
                    {contact.phone}
                  </a>
                </div>
              </div>

              <div className="glass-card metallic-border-subtle rounded-[var(--radius-card)] p-6 md:p-8">
                <Heading level={3} className="mb-4">Hours</Heading>
                <dl className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-border/50">
                    <dt className="text-sm text-muted-foreground">Weekdays</dt>
                    <dd className="font-medium text-foreground whitespace-nowrap">{contact.hours.weekday}</dd>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/50">
                    <dt className="text-sm text-muted-foreground">Saturday</dt>
                    <dd className="font-medium text-foreground whitespace-nowrap">{contact.hours.saturday}</dd>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <dt className="text-sm text-muted-foreground">Sunday</dt>
                    <dd className="font-medium text-foreground whitespace-nowrap">{contact.hours.sunday}</dd>
                  </div>
                </dl>
              </div>
            </div>
            </StaggerItem>
            </div>
          </StaggerContainer>

          <div className="mt-8 glass-card metallic-border-subtle rounded-[var(--radius-card)] overflow-hidden">
            <div className="p-6 md:p-8 lg:p-12">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="max-w-xl">
                  <Heading level={3} className="mb-2">Stay in the Loop</Heading>
                  <Text variant="body" muted>
                    Get fitness tips, program updates, and exclusive offers delivered to your inbox.
                  </Text>
                </div>
                <form className="flex flex-col sm:flex-row gap-3 w-full max-w-md" aria-label="Newsletter signup" onSubmit={(e) => { e.preventDefault(); const input = e.currentTarget.querySelector('input') as HTMLInputElement; if (input) input.value = ''; }}>
                  <label htmlFor="contact-newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="contact-newsletter-email"
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 h-12 px-4 rounded-[var(--radius-input)] border border-border bg-background/50 text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
                    required
                  />
                  <button
                    type="submit"
                    className="whitespace-nowrap bg-primary text-primary-foreground px-8 py-3 rounded-[var(--radius-button)] font-medium hover:bg-primary-hover transition-colors focus-ring"
                  >
                    Subscribe
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}