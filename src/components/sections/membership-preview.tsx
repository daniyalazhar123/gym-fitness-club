'use client';

import * as React from 'react';
import { Section } from '@/components/ui/section';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { config } from '@/config/demo-data';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { motion } from 'framer-motion';

const MotionLink = motion.create(Link);

const buttonPrimary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)] hover-glow-primary';
const buttonPrimaryDefault = 'h-12 px-6 py-2 gap-2';
const buttonOutline = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground hover:border-primary/50';
const buttonOutlineLg = 'h-14 px-8 py-3 text-base gap-2.5';

export function MembershipPreview() {
  const { tiers } = config.membership;
  const [billingCycle, setBillingCycle] = React.useState<'monthly' | 'annual'>('monthly');

  return (
    <Section variant="bordered" padding="lg" aria-labelledby="membership-heading">
      <Reveal variant="up">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Heading id="membership-heading" level={2} className="mb-2">
            Simple, Transparent Pricing
          </Heading>
          <Text variant="lead" muted>
            No hidden fees. No contracts. Choose the experience that fits your goals.
          </Text>
        </div>
      </Reveal>

      <Reveal variant="up">
        <div className="flex justify-center mb-10">
          <div className="glass-card metallic-border-subtle rounded-[var(--radius-button)] p-1 flex items-center gap-1">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={cn(
                'px-6 py-2 rounded-[var(--radius-badge)] text-sm font-medium transition-all duration-200',
                billingCycle === 'monthly'
                  ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              aria-pressed={billingCycle === 'monthly'}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={cn(
                'px-6 py-2 rounded-[var(--radius-badge)] text-sm font-medium transition-all duration-200',
                billingCycle === 'annual'
                  ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              aria-pressed={billingCycle === 'annual'}
            >
              Annual
              <span className="ml-2 text-accent text-xs font-bold">Save 17%</span>
            </button>
          </div>
        </div>
      </Reveal>

      <Reveal variant="up">
        <StaggerContainer staggerDelay={0.1}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {tiers.map((tier) => (
              <StaggerItem key={tier.id}>
                <Card className={cn('h-full flex flex-col relative glass-card metallic-border-subtle', tier.popular && 'border-2 border-primary/50')}>
                  {tier.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                      <Badge variant="primary" size="sm" className="animate-pulse-glow-primary">
                        Most Popular
                      </Badge>
                    </div>
                  )}
                  <CardHeader className="pb-4 border-b border-border/50">
                    <Heading level={3} className="mb-1">
                      {tier.name}
                    </Heading>
                    <Text variant="small" muted className="mb-4">
                      {tier.tagline}
                    </Text>
                    <div className="flex items-baseline gap-1">
                      <span className="font-display font-bold text-4xl md:text-5xl text-foreground">
                        ${billingCycle === 'monthly' ? tier.price.monthly : Math.round(tier.price.annual / 12)}
                      </span>
                      <span className="text-muted-foreground">/mo</span>
                    </div>
                    {billingCycle === 'annual' && tier.price.annual > 0 && (
                      <Text variant="caption" muted className="mt-1">
                        Billed annually: ${tier.price.annual}/yr <span className="text-accent font-medium">(Save 17%)</span>
                      </Text>
                    )}
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col pt-6">
                    <ul className="space-y-3 mb-6 flex-1" role="list">
                      {tier.features.map((feature) => (
                        <motion.li
                          key={feature}
                          className="flex items-start gap-3 text-sm"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: 0.05 }}
                        >
                          <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-foreground">{feature}</span>
                        </motion.li>
                      ))}
                    </ul>
                    {tier.limitations && tier.limitations.length > 0 && (
                      <ul className="space-y-2 mb-4" role="list">
                        {tier.limitations.map((limitation) => (
                          <li key={limitation} className="flex items-start gap-3 text-sm text-muted-foreground">
                            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            <span>{limitation}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <MotionLink
                      href={tier.cta.href}
                      className={cn(
                        'w-full mt-auto',
                        tier.popular ? cn(buttonPrimary, buttonPrimaryDefault) : cn(buttonOutline, buttonPrimaryDefault)
                      )}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {tier.cta.label}
                    </MotionLink>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>
      </Reveal>

      <Reveal variant="up">
        <div className="mt-12 text-center">
          <MotionLink
            href="/membership"
            className={cn(buttonOutline, buttonOutlineLg)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Compare All Features
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2zm0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </MotionLink>
        </div>
      </Reveal>
    </Section>
  );
}