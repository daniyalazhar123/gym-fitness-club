'use client';

import React, { useState } from 'react';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/ui/animated';
import { config } from '@/config/demo-data';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('submitting');

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.status === 429) {
        setStatus('error');
        return;
      }

      if (!res.ok) {
        setStatus('error');
        return;
      }

      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  const { newsletter } = config;

  if (!newsletter) return null;

  return (
    <Section variant="bordered" padding="lg" aria-labelledby="newsletter-heading">
      <Reveal variant="up">
      <div className="max-w-2xl mx-auto text-center">
        <Heading id="newsletter-heading" level={2} className="mb-2">
          {newsletter.title}
        </Heading>
        <Text variant="body" muted className="mb-6">
          {newsletter.description}
        </Text>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" aria-label="Newsletter signup">
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={newsletter.placeholder}
            className="field-input flex-1"
            required
            disabled={status === 'submitting' || status === 'success'}
          />
          <Button
            type="submit"
            className="whitespace-nowrap"
            disabled={status === 'submitting' || status === 'success'}
          >
            {status === 'submitting' ? (
              <>
                <svg className="mr-2 h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Subscribing...
              </>
            ) : status === 'success' ? (
              'Subscribed!'
            ) : (
              newsletter.buttonText
            )}
          </Button>
        </form>
        {status === 'success' && (
          <Text variant="small" className="mt-4 text-accent" role="status" aria-live="polite">
            {newsletter.successMessage}
          </Text>
        )}
        {status === 'error' && (
          <Text variant="small" className="mt-4 text-destructive" role="alert">
            Something went wrong. Please try again.
          </Text>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          By subscribing, you agree to our Privacy Policy. Unsubscribe anytime.
        </p>
      </div>
      </Reveal>
    </Section>
  );
}