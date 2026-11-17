'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { config } from '@/config/demo-data';
import { cn } from '@/lib/utils';

export default function JoinForm() {
  const searchParams = useSearchParams();
  const planParam = searchParams.get('plan');
  const validPlanIds = config.membership.tiers.map((t) => t.id);
  const initialPlan = planParam && validPlanIds.includes(planParam) ? planParam : undefined;

  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (initialPlan) initial.plan = initialPlan;
    return initial;
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const steps = config.join.steps;

  const handleInputChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Annual billing is not supported by checkout yet — the toggle is
    // disabled, but guard against stale/invalid values here too.
    if (formData.billing === 'annual') {
      setError('Annual billing is not available yet. Please choose monthly billing.');
      return;
    }

    if (currentStep === steps.length - 1) {
      setIsSubmitting(true);
      try {
        const response = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            plan: formData.plan,
            billing: 'monthly',
          }),
        });
        const data = await response.json();
        if (data.url) {
          // Redirect to real Stripe Checkout
          window.location.href = data.url;
        } else {
          // Keep the user's input — never wipe the form on failure.
          setError(data.error || 'Checkout failed. Please try again.');
          setIsSubmitting(false);
        }
      } catch {
        setError(
          'We could not start checkout. Check your connection and try again, or contact the front desk.'
        );
        setIsSubmitting(false);
      }
    } else {
      // Leaving the "Your Information" step: persist what the member typed
      // (name, email, phone, dob, emergency contact, goals) as a lead so the
      // data is never silently discarded. A transient lead-capture failure
      // does not block checkout; validation errors are shown inline.
      if (steps[currentStep].id === 'personal') {
        try {
          const leadResponse = await fetch('/api/membership', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              firstName: formData.firstName,
              lastName: formData.lastName,
              email: formData.email,
              phone: formData.phone,
              plan: formData.plan,
              billing: 'monthly',
              dob: formData.dob,
              emergencyContact: formData.emergencyContact,
              emergencyPhone: formData.emergencyPhone,
              experience: formData.experience,
              goals: formData.goals,
              injuries: formData.injuries,
              preferredTimes: formData.preferredTimes,
            }),
          });
          if (!leadResponse.ok) {
            const leadData = await leadResponse.json().catch(() => ({}));
            if (leadResponse.status === 400) {
              setError(leadData.error || 'Please review your information and try again.');
              return;
            }
            // 429/5xx: do not block checkout progress; the lead can be
            // re-captured after payment via the webhook data.
            console.error('[JOIN] Lead capture failed with status', leadResponse.status);
          }
        } catch {
          console.error('[JOIN] Lead capture network error — continuing');
        }
      }
      setCurrentStep(prev => prev + 1);
    }
  };

  const goBack = () => {
    setCurrentStep(prev => Math.max(0, prev - 1));
  };

  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;

  const selectedTier = config.membership.tiers.find(t => t.id === formData.plan);
  const billingCycle = formData.billing || 'monthly';
  const monthlyPrice = selectedTier ? (billingCycle === 'monthly' ? selectedTier.price.monthly : Math.round(selectedTier.price.annual / 12)) : 0;
  const totalPrice = selectedTier ? (billingCycle === 'monthly' ? selectedTier.price.monthly : selectedTier.price.annual) : 0;

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="join-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="join-hero" level={1} className="mb-4">
              Start Your Membership
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              {config.join.subheadline}
            </Text>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="progress-heading">
        <Reveal variant="up">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-start justify-between mb-10" role="progressbar" aria-valuenow={currentStep + 1} aria-valuemin={1} aria-valuemax={steps.length}>
              {steps.map((step, index) => (
                <div key={step.id} className="relative flex flex-col items-center flex-1 min-w-0">
                  {index < steps.length - 1 && (
                    <div
                      className={cn(
                        'absolute top-6 left-[calc(50%+28px)] w-[calc(100%-56px)] h-1 rounded-full transition-colors duration-300',
                        index < currentStep ? 'bg-primary' : 'bg-border'
                      )}
                      aria-hidden="true"
                    />
                  )}
                  <div
                    className={cn(
                      'relative z-10 w-12 h-12 rounded-full flex items-center justify-center font-display font-bold transition-all duration-300',
                      index < currentStep ? 'bg-primary text-primary-foreground' :
                      index === currentStep ? 'bg-primary text-primary-foreground ring-4 ring-primary/30' :
                      'bg-muted text-muted-foreground'
                    )}
                  >
                    {index < currentStep ? (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      index + 1
                    )}
                  </div>
                  <Text variant="caption" className="mt-2 text-center max-w-[80px]" muted>
                    {step.title}
                  </Text>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby={`step-${steps[currentStep].id}`}>
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
          {error && (
            <Reveal variant="up">
              <div
                className="mb-6 flex items-start gap-3 rounded-[var(--radius-card)] border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                role="alert"
                aria-live="assertive"
              >
                <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <p>{error}</p>
                  {error.includes('sign in') && (
                    <a href="/login?redirect=/join" className="mt-1 inline-block font-semibold underline hover:no-underline">
                      Sign in or create an account
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          )}
          <Reveal variant="up">
            <div className="mb-8">
              <Heading id={`step-${steps[currentStep].id}`} level={2} className="mb-2">
                {steps[currentStep].title}
              </Heading>
              <Text variant="lead" muted>
                {steps[currentStep].description}
              </Text>
            </div>
          </Reveal>

          <Reveal variant="up">
            <div className="space-y-6">
              {steps[currentStep].fields.map((field) => (
                <div key={field.name} className="space-y-1.5">
                  <label htmlFor={field.name} className="field-label">
                    {field.label} {field.required && <span className="text-primary ml-1" aria-hidden="true">*</span>}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      id={field.name}
                      name={field.name}
                      value={formData[field.name] || ''}
                      onChange={(e) => handleInputChange(field.name, e.target.value)}
                      placeholder={field.placeholder}
                      required={field.required}
                      className="field-input"
                    />
                  ) : field.type === 'select' ? (
                    <select
                      id={field.name}
                      name={field.name}
                      value={formData[field.name] || ''}
                      onChange={(e) => handleInputChange(field.name, e.target.value)}
                      required={field.required}
                      className="field-input"
                    >
                      <option value="" disabled>
                        Select an option
                      </option>
                      {field.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      id={field.name}
                      name={field.name}
                      value={formData[field.name] || ''}
                      onChange={(e) => handleInputChange(field.name, e.target.value)}
                      placeholder={field.placeholder}
                      required={field.required}
                      className="field-input"
                    />
                  )}
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal variant="up">
            <div className="mt-8 flex flex-col sm:flex-row justify-between gap-4">
              {!isFirstStep && (
                <Button type="button" variant="outline" onClick={goBack}>
                  Back
                </Button>
              )}
              {isLastStep ? (
                <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <svg className="mr-2 h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Processing...
                    </>
                  ) : (
                    'Complete Membership'
                  )}
                </Button>
              ) : (
                <Button type="submit" size="lg" className="w-full sm:w-auto">
                  Continue
                  <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Button>
              )}
            </div>
          </Reveal>
        </form>
      </Section>

      {currentStep === 0 && (
        <Section variant="muted" padding="lg" aria-labelledby="plans-heading">
          <Reveal variant="up">
            <div className="max-w-2xl mx-auto text-center mb-12">
              <Heading id="plans-heading" level={2} className="mb-2">
                Choose Your Plan
              </Heading>
              <Text variant="lead" muted>
                Select the membership tier that fits your goals. You can change later.
              </Text>
            </div>
          </Reveal>

          <Reveal variant="up">
            <div className="mb-8 max-w-2xl mx-auto">
              <div className="glass-card metallic-border-subtle rounded-[var(--radius-button)] p-1 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleInputChange('billing', 'monthly')}
                  className={cn(
                    'px-6 py-2 rounded-[var(--radius-badge)] text-sm font-medium transition-all duration-200 focus-ring',
                    billingCycle === 'monthly'
                      ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  aria-pressed={billingCycle === 'monthly'}
                >
                  Monthly
                </button>
                {/* Annual billing is not wired to Stripe yet (no annual price
                    configured). The toggle stays visible but disabled so the
                    UI never promises something checkout cannot deliver. */}
                <button
                  type="button"
                  disabled
                  title="Annual billing is coming soon — monthly billing is available now."
                  className="px-6 py-2 rounded-[var(--radius-badge)] text-sm font-medium text-muted-foreground/50 cursor-not-allowed"
                  aria-disabled="true"
                >
                  Annual
                  <span className="ml-2 text-xs font-bold">Coming soon</span>
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal variant="up">
            <StaggerContainer staggerDelay={0.1}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                {config.membership.tiers.map((tier) => (
                  <StaggerItem key={tier.id}>
                    <Card
                      className={cn(
                        'h-full relative cursor-pointer transition-all glass-card metallic-border-subtle',
                        formData.plan === tier.id ? 'border-2 border-primary ring-2 ring-primary/30 shadow-[var(--shadow-card-glow-primary)]' : ''
                      )}
                      onClick={() => handleInputChange('plan', tier.id)}
                    >
                      {tier.popular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                          <Badge variant="primary" size="sm" className="animate-pulse-glow-primary">
                            Most Popular
                          </Badge>
                        </div>
                      )}
                      <CardHeader className="pb-4 border-b border-border/50">
                        <Heading level={3} className="mb-1">{tier.name}</Heading>
                        <Text variant="small" muted className="mb-4">{tier.tagline}</Text>
                        <div className="flex items-baseline gap-1">
                          <span className="font-display font-bold text-4xl md:text-5xl text-foreground">${tier.price.monthly}</span>
                          <span className="text-muted-foreground">/mo</span>
                        </div>
                        <Text variant="caption" muted>{tier.price.annual > 0 && `Billed annually: $${tier.price.annual}/yr (Save 17%)`}</Text>
                      </CardHeader>
                      <CardContent className="flex-1 flex flex-col pt-6">
                        <ul className="space-y-3 mb-6 flex-1" role="list">
                          {tier.features.slice(0, 4).map((feature) => (
                            <li key={feature} className="flex items-start gap-3 text-sm">
                              <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                              <span className="text-foreground">{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <Button
                          type="button"
                          className="w-full mt-auto"
                          variant={formData.plan === tier.id ? 'primary' : 'outline'}
                          onClick={() => handleInputChange('plan', tier.id)}
                        >
                          {formData.plan === tier.id ? 'Selected' : tier.cta.label}
                        </Button>
                      </CardContent>
                    </Card>
                  </StaggerItem>
                ))}
              </div>
            </StaggerContainer>
          </Reveal>
        </Section>
      )}

      {currentStep === steps.length - 1 && selectedTier && (
        <Section variant="bordered" padding="lg" aria-labelledby="summary-heading">
          <Reveal variant="up">
            <div className="max-w-2xl mx-auto">
              <Heading id="summary-heading" level={2} className="mb-6 text-center">Order Summary</Heading>
              <Card className="glass-card metallic-border-subtle">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <Heading level={3} className="mb-1">{selectedTier.name}</Heading>
                      <Text variant="small" muted>{selectedTier.tagline}</Text>
                    </div>
                    <div className="text-right">
                      <div className="font-display font-bold text-2xl text-foreground">${monthlyPrice}</div>
                      <Text variant="caption" muted>{billingCycle === 'monthly' ? '/mo' : '/mo (billed annually)'}</Text>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm mb-4">
                    <span className="text-muted-foreground">Billing Cycle</span>
                    <span className="font-medium">{billingCycle === 'monthly' ? 'Monthly' : 'Annual (Save 17%)'}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-4">
                    <span className="text-muted-foreground">Total Today</span>
                    <span className="font-display font-bold text-lg text-foreground">${totalPrice}</span>
                  </div>
                  <div className="border-t border-border pt-4 flex justify-between font-medium">
                    <span>Total</span>
                    <span className="text-foreground">${totalPrice}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </Reveal>
        </Section>
      )}

      <Section variant="bordered" padding="lg" aria-labelledby="benefits-heading">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <Heading id="benefits-heading" level={2} className="mb-4">
              Why Join AURA FITNESS?
            </Heading>
            <Text variant="lead" muted>
              Every membership includes these benefits.
            </Text>
          </div>
        </Reveal>

        <Reveal variant="up">
          <StaggerContainer staggerDelay={0.08}>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {config.join.benefits.map((benefit, index) => (
                <StaggerItem key={index} variant="fade">
                  <div className="flex items-start gap-4 p-6 glass-card metallic-border-subtle rounded-[var(--radius-card)] hover:shadow-[var(--shadow-card-glow-primary)] transition-all duration-300">
                    <div className="w-10 h-10 rounded-[var(--radius-button)] bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <Text variant="body">{benefit}</Text>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
        </Reveal>
      </Section>

    </div>
  );
}