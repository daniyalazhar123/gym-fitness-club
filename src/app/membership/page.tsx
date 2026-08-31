import type { Metadata } from 'next';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { config } from '@/config/demo-data';
import { cn } from '@/lib/utils';

const buttonPrimary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)]';
const buttonPrimaryLg = 'h-14 px-8 py-3 text-base gap-2.5';
const buttonOutline = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground';
const buttonOutlineLg = 'h-14 px-8 py-3 text-base gap-2.5';
const buttonPrimaryDefault = 'h-12 px-6 py-2 gap-2';

export const metadata: Metadata = {
  title: 'Membership Plans',
  description: 'Choose from three transparent membership tiers. No hidden fees, no contracts, cancel anytime.',
};

export default function MembershipPage() {
  const { membership } = config;

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="membership-hero">
        <div className="max-w-3xl mx-auto text-center">
          <Heading id="membership-hero" level={1} className="mb-4">
            Choose Your Path
          </Heading>
          <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
            {membership.subheadline}
          </Text>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/join"
              className={cn(buttonPrimary, buttonPrimaryLg)}
            >
              Get Started
            </a>
            <a
              href="/contact"
              className={cn(buttonOutline, buttonOutlineLg)}
            >
              Schedule a Tour
            </a>
          </div>
        </div>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="membership-tiers">
        <Reveal variant="up">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Heading id="membership-tiers" level={2} className="mb-4">
              Membership Tiers
            </Heading>
            <Text variant="lead" muted>
              All tiers include facility access during staffed hours, member app, and 30-day guarantee.
            </Text>
          </div>
        </Reveal>

        <Reveal variant="up">
          <StaggerContainer staggerDelay={0.1}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {membership.tiers.map((tier) => (
                <StaggerItem key={tier.id}>
                  <Card className="h-full flex flex-col relative">
                    {tier.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                        <Badge variant="primary" size="sm">
                          {tier.highlight || 'Most Popular'}
                        </Badge>
                      </div>
                    )}
                    <CardHeader className="pb-4 border-b border-border">
                      <Heading level={3} className="mb-1">
                        {tier.name}
                      </Heading>
                      <Text variant="small" muted className="mb-4">
                        {tier.tagline}
                      </Text>
                      <div className="flex items-baseline gap-1 mb-2">
                        <span className="font-display font-bold text-4xl md:text-5xl text-foreground">
                          ${tier.price.monthly}
                        </span>
                        <span className="text-muted-foreground">/mo</span>
                      </div>
                      <Text variant="caption" muted>
                        {tier.price.annual > 0 && `Billed annually: $${tier.price.annual}/yr (Save 17%)`}
                      </Text>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col pt-6">
                      <ul className="space-y-3 mb-6 flex-1" role="list">
                        {tier.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-3 text-sm">
                            <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="text-foreground">{feature}</span>
                          </li>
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
                      <a
                        href={tier.cta.href}
                        className={cn(
                          tier.popular
                            ? cn(buttonPrimary, buttonPrimaryDefault)
                            : cn(buttonOutline, buttonPrimaryDefault)
                        )}
                      >
                        {tier.cta.label}
                      </a>
                    </CardContent>
                  </Card>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
        </Reveal>
      </Section>

      <Section variant="muted" padding="lg" aria-labelledby="comparison-heading">
        <Reveal variant="up">
          <div className="max-w-5xl mx-auto">
            <Heading id="comparison-heading" level={2} className="mb-8 text-center">
              Feature Comparison
            </Heading>
            <p className="sr-only">
              Membership Comparison —{' '}
              {membership.comparison.map((row) => {
                const parts = membership.tiers.map((tier) => {
                  const val = row.tiers[tier.id];
                  const label = val === true ? 'included' : val === false ? 'not included' : String(val);
                  return `${tier.name}: ${label}`;
                });
                return `${row.feature}: ${parts.join(', ')}`;
              }).join('. ') + '.'}
            </p>
            <div className="overflow-x-auto -mx-[var(--container-padding)] px-[var(--container-padding)]">
              <table className="w-full min-w-[640px]" role="table" aria-label="Feature comparison across membership tiers">
                <thead>
                  <tr className="border-b border-border text-left text-sm text-muted-foreground">
                    <th scope="col" className="p-4 font-medium w-48">Feature</th>
                    {membership.tiers.map((tier) => (
                      <th key={tier.id} scope="col" className="p-4 font-medium text-center">
                        {tier.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {membership.comparison.map((row) => (
                    <tr key={row.feature} className="border-b border-border/50">
                      <td className="p-4 font-medium">{row.feature}</td>
                      {membership.tiers.map((tier) => {
                        const val = row.tiers[tier.id];
                        const cellLabel = `${row.feature} for ${tier.name} tier: ${val === true ? 'included' : val === false ? 'not included' : String(val)}`;
                        return (
                          <td key={tier.id} className="p-4 text-center" aria-label={cellLabel}>
                            {typeof val === 'boolean' ? (
                              val ? (
                                <svg className="w-5 h-5 text-accent mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                <svg className="w-5 h-5 text-muted-foreground mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              )
                            ) : (
                              <span className="font-medium">{String(val)}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </Section>

      {membership.guarantee && (
        <Section variant="bordered" padding="lg" aria-labelledby="guarantee-heading">
          <Reveal variant="up">
            <div className="max-w-2xl mx-auto text-center">
              <div className="w-14 h-14 rounded-[var(--radius-button)] bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <Heading id="guarantee-heading" level={2} className="mb-2">
                {membership.guarantee.title}
              </Heading>
              <Text variant="lead" muted>
                {membership.guarantee.description}
              </Text>
            </div>
          </Reveal>
        </Section>
      )}

      <Section variant="bordered" padding="lg" aria-labelledby="faq-heading">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto">
            <Heading id="faq-heading" level={2} className="mb-8 text-center">
              Frequently Asked Questions
            </Heading>
            <div className="space-y-4" role="list">
              {membership.faq.map((faq, index) => (
                <details key={index} className="group bg-card border border-border rounded-[var(--radius-card)] p-6" role="listitem">
                  <summary className="flex items-center justify-between cursor-pointer list-none focus-ring">
                    <Heading level={4} className="font-medium">
                      {faq.question}
                    </Heading>
                    <svg className="w-5 h-5 text-muted-foreground group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="mt-4 pt-4 border-t border-border">
                    <Text variant="body" muted>{faq.answer}</Text>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </Reveal>
      </Section>

      <Section variant="bordered" padding="lg" aria-labelledby="cta-heading">
        <Reveal variant="up">
          <div className="text-center max-w-2xl mx-auto">
            <Heading id="cta-heading" level={2} className="mb-4">
              Ready to Join?
            </Heading>
            <Text variant="lead" muted className="mb-8">
              Start your 7-day trial today. No commitment. Experience the difference.
            </Text>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="/join"
                className={cn(buttonPrimary, buttonPrimaryLg)}
              >
                Start Free Trial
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
    </div>
  );
}