import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import Stripe from 'stripe';
import { auth } from '@/lib/auth';
import { formatSafeError } from '@/lib/pii';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal } from '@/components/ui/animated';

export const metadata: Metadata = {
  title: 'Membership Confirmed | AURA FITNESS',
  description: 'Your AURA FITNESS membership has been confirmed.',
};

const PLAN_LABELS: Record<string, string> = {
  essential: 'Essential',
  performance: 'Performance',
  elite: 'Elite',
};

interface Props {
  searchParams: Promise<{ session_id?: string }>;
}

export default async function JoinSuccessPage({ searchParams }: Props) {
  const params = await searchParams;
  const sessionId = params.session_id;

  if (!sessionId) {
    redirect('/join');
  }

  /*
   * PRIVACY + INTEGRITY:
   * Checkout session details (customer email, subscription id, plan) are only
   * shown to the user who created the session. `client_reference_id` is set to
   * the authenticated user id at checkout time (see /api/checkout). Anyone
   * guessing or sharing a session_id gets a generic confirmation page.
   */
  const authSession = await auth.api.getSession({ headers: await headers() });
  const viewerId = authSession?.user?.id ?? null;

  let checkout: Stripe.Checkout.Session | null = null;
  let plan = 'essential';
  let billingCycle = 'monthly';

  if (viewerId) {
    try {
      // Instantiate Stripe lazily so a missing key never crashes the module
      // load; an unconfigured Stripe still renders the generic page.
      const secretKey = process.env.STRIPE_SECRET_KEY;
      if (secretKey) {
        const stripe = new Stripe(secretKey, {
          apiVersion: '2026-08-26.dahlia',
        });
        checkout = await stripe.checkout.sessions.retrieve(sessionId, {
          expand: ['subscription', 'customer'],
        });

        if (checkout.metadata?.plan) {
          plan = checkout.metadata.plan;
        }
        if (checkout.metadata?.billing_cycle) {
          billingCycle = checkout.metadata.billing_cycle;
        }
      }
    } catch (error) {
      console.error('[SUCCESS] Failed to verify session:', formatSafeError(error));
    }
  }

  // Ownership check: the session must have been created by this viewer.
  const isOwner =
    !!checkout && !!viewerId && checkout.client_reference_id === viewerId;
  const isPaid =
    isOwner &&
    (checkout?.payment_status === 'paid' || checkout?.status === 'complete');

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="success-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="success-hero" level={1} className="mb-4">
              Welcome to AURA FITNESS!
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              Your membership has been confirmed. Let the transformation begin.
            </Text>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="success-details">
        <Reveal variant="up">
          <div className="max-w-2xl mx-auto">
            <Card className="glass-card metallic-border-subtle">
              <CardHeader className="flex flex-row items-center justify-between">
                <Heading level={3}>Membership Confirmed</Heading>
                {isPaid ? (
                  <Badge variant="accent">Active</Badge>
                ) : (
                  <Badge variant="secondary">Pending</Badge>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Text variant="body" className="font-semibold text-primary">
                    {PLAN_LABELS[plan] || plan} Plan
                  </Text>
                  <Text variant="body" className="font-semibold">
                    {billingCycle === 'monthly' ? '/mo' : '/yr'}
                  </Text>
                </div>

                {isOwner && checkout?.subscription && (
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
                    <div>
                      <Text variant="small" muted>Subscription ID</Text>
                      <Text variant="body" className="text-sm font-mono">
                        {(checkout.subscription as Stripe.Subscription)?.id?.slice(0, 12)}...
                      </Text>
                    </div>
                    <div>
                      <Text variant="small" muted>Customer Email</Text>
                      <Text variant="body" className="text-sm">
                        {(checkout.customer as Stripe.Customer)?.email || checkout.customer_email || '—'}
                      </Text>
                    </div>
                  </div>
                )}

                <div className="pt-4 flex gap-3">
                  <a href="/dashboard" className="flex-1 inline-flex items-center justify-center rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background h-12 px-6 py-2 gap-2 bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18),var(--shadow-card)] hover:bg-primary-hover cursor-pointer text-center">
                    Go to Dashboard
                  </a>
                  <a href="/join" className="flex-1 inline-flex items-center justify-center rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background h-12 px-6 py-2 gap-2 border-2 border-border bg-transparent hover:border-border-strong hover:bg-muted hover:text-foreground cursor-pointer text-center">
                    Continue Browsing
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}
