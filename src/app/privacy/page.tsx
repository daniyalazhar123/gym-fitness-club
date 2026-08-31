import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent } from '@/components/ui/card';
import { Reveal } from '@/components/ui/animated';

export const metadata = {
  title: 'Privacy Policy',
  description: 'AURA FITNESS privacy policy — how we collect, use, and protect your personal data.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="privacy-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="privacy-hero" level={1} className="mb-4">
              Privacy Policy
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              How we collect, use, and protect your personal data.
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
                <Heading level={3}>Information We Collect</Heading>
                <Text variant="body">
                  We collect information you provide directly to us, such as when you create an account,
                  fill out a form, or contact us. This may include:
                </Text>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Name and email address (account creation)</li>
                  <li>Phone number (optional, for contact purposes)</li>
                  <li>Membership preferences and interests</li>
                  <li>Communication preferences</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <Heading level={3}>How We Use Your Information</Heading>
                <Text variant="body">
                  We use the information we collect to:
                </Text>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Provide, maintain, and improve our services</li>
                  <li>Process membership applications and manage your account</li>
                  <li>Send you technical notices, updates, and support messages</li>
                  <li>Respond to your comments, questions, and customer service requests</li>
                  <li>Monitor and analyze trends, usage, and activities</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <Heading level={3}>Data Protection</Heading>
                <Text variant="body">
                  We implement appropriate technical and organizational measures to protect your personal
                  data against unauthorized access, alteration, disclosure, or destruction. These measures include:
                </Text>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Encrypted data transmission (TLS/HTTPS)</li>
                  <li>Secure session management with HttpOnly cookies</li>
                  <li>Password hashing using industry-standard algorithms</li>
                  <li>Regular security assessments</li>
                  <li>Rate limiting on authentication endpoints</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <Heading level={3}>Data Retention</Heading>
                <Text variant="body">
                  We retain your personal data only for as long as necessary to provide you with our
                  services and as described in this Privacy Policy. You may request deletion of your
                  account and associated data at any time.
                </Text>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <Heading level={3}>Your Rights</Heading>
                <Text variant="body">
                  Depending on your location, you may have the right to:
                </Text>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Access the personal data we hold about you</li>
                  <li>Request correction of inaccurate data</li>
                  <li>Request deletion of your personal data</li>
                  <li>Object to processing of your personal data</li>
                  <li>Request data portability</li>
                </ul>
                <Text variant="body">
                  To exercise any of these rights, contact us at the email address provided on our
                  contact page.
                </Text>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <Heading level={3}>Contact Us</Heading>
                <Text variant="body">
                  If you have questions about this Privacy Policy or our data practices, please
                  contact us through our contact page or email us directly.
                </Text>
              </CardContent>
            </Card>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}
