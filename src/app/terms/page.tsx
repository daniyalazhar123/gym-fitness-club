import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent } from '@/components/ui/card';
import { Reveal } from '@/components/ui/animated';

export const metadata = {
  title: 'Terms of Service',
  description: 'AURA FITNESS terms of service — the rules and guidelines for using our platform.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="terms-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="terms-hero" level={1} className="mb-4">
              Terms of Service
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              The rules and guidelines for using our platform.
            </Text>
            <Text variant="small" muted>
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </Text>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto space-y-8">
            <Card>
              <CardContent className="space-y-4">
                <Heading level={3}>Acceptance of Terms</Heading>
                <Text variant="body">
                  By accessing or using the AURA FITNESS website and services, you agree to be
                  bound by these Terms of Service. If you do not agree to these terms, please
                  do not use our services.
                </Text>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <Heading level={3}>Account Registration</Heading>
                <Text variant="body">
                  To access certain features, you must create an account. You agree to:
                </Text>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Provide accurate and complete information</li>
                  <li>Maintain the security of your password</li>
                  <li>Promptly update your account information if it changes</li>
                  <li>Accept responsibility for all activities that occur under your account</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <Heading level={3}>Membership Terms</Heading>
                <Text variant="body">
                  Membership subscriptions are subject to the terms outlined during signup, including:
                </Text>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Subscription pricing and billing cycles</li>
                  <li>Cancellation and refund policies</li>
                  <li>Access to facilities and services based on membership tier</li>
                  <li>Code of conduct at our facilities</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <Heading level={3}>Prohibited Conduct</Heading>
                <Text variant="body">
                  You agree not to:
                </Text>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Use the service for any unlawful purpose</li>
                  <li>Attempt to gain unauthorized access to any part of the service</li>
                  <li>Interfere with or disrupt the service or servers</li>
                  <li>Use automated systems to access the service without permission</li>
                  <li>Share your account credentials with others</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <Heading level={3}>Limitation of Liability</Heading>
                <Text variant="body">
                  AURA FITNESS shall not be liable for any indirect, incidental, special,
                  consequential, or punitive damages resulting from your use of or inability
                  to use the service.
                </Text>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <Heading level={3}>Changes to Terms</Heading>
                <Text variant="body">
                  We reserve the right to modify these terms at any time. We will notify you
                  of any material changes by posting the new terms on this page with an updated
                  effective date.
                </Text>
              </CardContent>
            </Card>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}
