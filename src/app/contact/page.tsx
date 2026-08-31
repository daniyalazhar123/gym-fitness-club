import type { Metadata } from 'next';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card } from '@/components/ui/card';
import { StaggerContainer, StaggerItem, Reveal } from '@/components/ui/animated';
import { config } from '@/config/demo-data';
import ContactForm from './contact-form';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with Fitness Club. Questions about membership, training, or facilities? We\'d love to hear from you.',
};

export default function ContactPage() {
  const { contact } = config;

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="contact-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="contact-hero" level={1} className="mb-4">
              Get in Touch
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              {contact.subheadline}
            </Text>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="contact-form-heading">
        <Reveal variant="up">
          <div className="max-w-2xl mx-auto">
            <Heading id="contact-form-heading" level={2} className="mb-6">
              Send Us a Message
            </Heading>
          </div>
        </Reveal>

        <Reveal variant="up">
          <ContactForm />
        </Reveal>
      </Section>

      <Section variant="muted" padding="lg" aria-labelledby="contact-info-heading">
        <Reveal variant="up">
          <div className="max-w-5xl mx-auto">
            <Heading id="contact-info-heading" level={2} className="mb-10 text-center">
              Other Ways to Reach Us
            </Heading>
          </div>
        </Reveal>

        <Reveal variant="up">
          <StaggerContainer staggerDelay={0.08}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              <StaggerItem>
                <Card className="h-full p-6 text-center">
                  <div className="w-12 h-12 rounded-[var(--radius-button)] bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <Heading level={3} className="mb-2">Visit Us</Heading>
                  <Text variant="body" muted className="mb-1">
                    {contact.address.street}
                  </Text>
                  <Text variant="body" muted>
                    {contact.address.city}, {contact.address.state} {contact.address.zip}
                  </Text>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card className="h-full p-6 text-center">
                  <div className="w-12 h-12 rounded-[var(--radius-button)] bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.502L17.836 21a1 1 0 01-1.21.502l-4.493-1.498a1 1 0 01-.502-.502l-1.498-4.493a1 1 0 01-.684-.502z" />
                    </svg>
                  </div>
                  <Heading level={3} className="mb-2">Call Us</Heading>
                  <a href={`tel:${contact.phone}`} className="text-foreground hover:text-primary transition-colors">
                    {contact.phone}
                  </a>
                  <Text variant="small" muted className="mt-1 block">
                    Staffed hours: {contact.hours.weekday}
                  </Text>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card className="h-full p-6 text-center">
                  <div className="w-12 h-12 rounded-[var(--radius-button)] bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <Heading level={3} className="mb-2">Email Us</Heading>
                  <a href={`mailto:${contact.email}`} className="text-foreground hover:text-primary transition-colors">
                    {contact.email}
                  </a>
                  <Text variant="small" muted className="mt-1 block">
                    Response within 24 hours
                  </Text>
                </Card>
              </StaggerItem>
            </div>
          </StaggerContainer>
        </Reveal>

        <Reveal variant="up">
          <div className="mt-12 max-w-2xl mx-auto">
            <Heading level={3} className="mb-4 text-center">Hours</Heading>
            <div className="grid md:grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-card rounded-[var(--radius-card)] border border-border">
                <Text variant="label" className="mb-1">Weekdays</Text>
                <Text variant="body">{contact.hours.weekday}</Text>
              </div>
              <div className="p-4 bg-card rounded-[var(--radius-card)] border border-border">
                <Text variant="label" className="mb-1">Saturday</Text>
                <Text variant="body">{contact.hours.saturday}</Text>
              </div>
              <div className="p-4 bg-card rounded-[var(--radius-card)] border border-border">
                <Text variant="label" className="mb-1">Sunday</Text>
                <Text variant="body">{contact.hours.sunday}</Text>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal variant="up">
          <div className="mt-12 max-w-2xl mx-auto">
            <Heading level={3} className="mb-4 text-center">Follow Us</Heading>
            <div className="flex justify-center gap-4">
              {contact.social.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors focus-ring rounded-full p-3"
                  aria-label={item.name}
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    {item.name === 'Instagram' && (
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    )}
                    {item.name === 'Facebook' && (
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    )}
                    {item.name === 'Twitter' && (
                      <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
                    )}
                    {item.name === 'YouTube' && (
                      <path d="M23.498 6.186a3.166 3.166 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.17 3.17 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.166 3.166 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.152 3.152 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    )}
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </Reveal>
      </Section>

      <Section variant="bordered" padding="xl" aria-labelledby="faq-heading">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <Heading id="faq-heading" level={2} className="mb-4">
              Quick Answers
            </Heading>
            <Text variant="lead" muted>
              Common questions about visiting and contacting us.
            </Text>
          </div>

          <div className="max-w-2xl mx-auto space-y-4 text-left" role="list">
            {[
              { q: 'Do I need an appointment for a tour?', a: 'Walk-ins welcome during staffed hours. Appointments recommended for personalized tours.' },
              { q: 'Is there parking available?', a: 'Yes, free on-site parking for all members and visitors.' },
              { q: 'Can I bring a guest?', a: 'All memberships include guest passes. Essential: 2/mo, Performance: 4/mo, Elite: unlimited.' },
              { q: 'What should I bring for my first visit?', a: 'Government ID, workout clothes, water bottle. We provide towels for Elite members.' },
            ].map((faq, index) => (
              <details key={index} className="group bg-card border border-border rounded-[var(--radius-card)] p-6" role="listitem">
                <summary className="flex items-center justify-between cursor-pointer list-none focus-ring">
                  <Heading level={4} className="font-medium">
                    {faq.q}
                  </Heading>
                  <svg className="w-5 h-5 text-muted-foreground group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="mt-4 pt-4 border-t border-border">
                  <Text variant="body" muted>{faq.a}</Text>
                </div>
              </details>
            ))}
          </div>
        </Reveal>
      </Section>
    </div>
  );
}