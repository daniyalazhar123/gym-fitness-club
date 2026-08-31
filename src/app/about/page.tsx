import type { Metadata } from 'next';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent } from '@/components/ui/card';
import { config } from '@/config/demo-data';
import { cn } from '@/lib/utils';

const buttonPrimary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)]';
const buttonPrimaryLg = 'h-14 px-8 py-3 text-base gap-2.5';
const buttonOutline = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground';
const buttonOutlineLg = 'h-14 px-8 py-3 text-base gap-2.5';
const buttonPrimaryXl = 'h-16 px-10 py-4 text-lg gap-3';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about our training philosophy, approach, and the team behind Fitness Club.',
};

export default function AboutPage() {
  const { brand, trust } = config;

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="about-hero">
        <div className="max-w-4xl mx-auto text-center">
          <Heading id="about-hero" level={1} className="mb-6">
            About {brand.name}
          </Heading>
          <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
            {brand.description}
          </Text>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/join"
              className={cn(buttonPrimary, buttonPrimaryLg)}
            >
              Start Your Journey
            </a>
            <a
              href="/contact"
              className={cn(buttonOutline, buttonOutlineLg)}
            >
              Contact Us
            </a>
          </div>
        </div>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="philosophy-heading">
        <div className="max-w-4xl mx-auto">
          <Heading id="philosophy-heading" level={2} className="mb-6 text-center">
            Our Philosophy
          </Heading>
          <div className="max-w-none [&_p]:max-w-prose [&_p]:mx-auto">
            <Text variant="body" muted className="mb-6">
              We believe fitness should be purposeful, progressive, and personal. Every program we design, every class we coach, and every piece of equipment we select serves one goal: helping you build a stronger, more capable version of yourself.
            </Text>
            <Text variant="body" muted className="mb-6">
              Our approach is rooted in exercise science — not trends. We use periodized programming, movement quality assessment, and progressive overload to deliver consistent, measurable results. Whether you're training for competition, longevity, or daily capability, the principles remain the same.
            </Text>
            <Text variant="body" muted className="mb-6">
              We don't believe in quick fixes or one-size-fits-all templates. We believe in coaching — the kind that adapts to your life, respects your history, and pushes you toward your potential.
            </Text>
          </div>
        </div>
      </Section>

      <Section variant="muted" padding="lg" aria-labelledby="approach-heading">
        <div className="max-w-6xl mx-auto">
          <Heading id="approach-heading" level={2} className="mb-10 text-center">
            Our Training Approach
          </Heading>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                title: 'Assess First',
                description: 'Comprehensive movement screening, strength baselines, and goal clarification before any prescription.',
              },
              {
                title: 'Program with Purpose',
                description: 'Periodized, individualized plans built on your assessment — not templates downloaded from the internet.',
              },
              {
                title: 'Coach the Person',
                description: 'Weekly check-ins, technique refinement, and real-time adjustments. Your coach knows your history.',
              },
            ].map((item, index) => (
              <Card key={index} className="h-full">
                <CardContent className="pt-6">
                  <Heading level={3} className="mb-2">{item.title}</Heading>
                  <Text variant="body" muted>{item.description}</Text>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </Section>

      <Section variant="bordered" padding="lg" aria-labelledby="values-heading">
        <div className="max-w-4xl mx-auto">
          <Heading id="values-heading" level={2} className="mb-10 text-center">
            Core Values
          </Heading>
          <div className="space-y-6">
            {trust.values.map((value, index) => (
              <div key={index} className="flex gap-4 p-6 bg-card rounded-[var(--radius-card)] border border-border">
                <div className="flex-shrink-0 w-12 h-12 rounded-[var(--radius-button)] bg-primary/10 flex items-center justify-center text-primary">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <Heading level={3} className="mb-1">{value.title}</Heading>
                  <Text variant="body" muted>{value.description}</Text>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section variant="gradient" padding="xl" aria-labelledby="cta-heading">
        <div className="text-center max-w-3xl mx-auto">
          <Heading id="cta-heading" level={2} className="mb-4">
            Experience the Difference
            <br />
            <span className="text-primary">Book Your Free Assessment</span>
          </Heading>
          <Text variant="lead" muted className="mb-10">
            No obligation. No pressure. Just a clear picture of where you are and a plan for where you want to go.
          </Text>
          <a
            href="/join"
            className={cn(buttonPrimary, buttonPrimaryXl)}
          >
            Start Free Trial
          </a>
        </div>
      </Section>
    </div>
  );
}