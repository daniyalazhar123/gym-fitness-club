import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { CardMedia } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal } from '@/components/ui/animated';
import { Image } from '@/components/ui/image';
import { config } from '@/config/demo-data';
import { cn } from '@/lib/utils';

const buttonPrimary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)]';
const buttonPrimaryLg = 'h-14 px-8 py-3 text-base gap-2.5';
const buttonOutline = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground';
const buttonOutlineLg = 'h-14 px-8 py-3 text-base gap-2.5';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const trainer = config.trainers.find(t => t.slug === slug);
  if (!trainer) return { title: 'Trainer Not Found' };
  return {
    title: `${trainer.name} \u2014 ${trainer.role}`,
    description: trainer.bio,
    openGraph: {
      title: trainer.name,
      description: trainer.bio,
      images: [{ url: trainer.image.src, alt: trainer.image.alt }],
    },
  };
}

export async function generateStaticParams() {
  return config.trainers.map(trainer => ({ slug: trainer.slug }));
}

export default async function TrainerDetailPage({ params }: Props) {
  const { slug } = await params;
  const trainer = config.trainers.find(t => t.slug === slug);

  if (!trainer) {
    notFound();
  }

  const InstagramIcon = () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );

  const TwitterIcon = () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
    </svg>
  );

  const LinkedInIcon = () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="trainer-name">
        <Reveal variant="up">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
              <div className="min-w-0">
                <Reveal variant="up">
                  <Heading id="trainer-name" level={1} className="mb-2">
                    {trainer.name}
                  </Heading>
                </Reveal>
                <Reveal variant="up">
                  <Text variant="lead" className="text-primary font-medium mb-6">
                    {trainer.role}
                  </Text>
                </Reveal>
                <Reveal variant="up">
                  <Text variant="caption" muted className="mb-6">
                    {trainer.experience} \u00b7 {trainer.clients} clients coached
                  </Text>
                </Reveal>

                <Reveal variant="up">
                  <div className="flex flex-wrap gap-2 mb-6" role="list" aria-label="Specializations">
                    {trainer.specializations.map((spec, i) => (
                      <Badge key={i} variant="secondary" size="sm">
                        {spec}
                      </Badge>
                    ))}
                  </div>
                </Reveal>

                <Reveal variant="up">
                  <div className="flex flex-wrap gap-2 mb-8" role="list" aria-label="Certifications">
                    {trainer.certifications.map((cert, i) => (
                      <Badge key={i} variant="outline" size="sm" className="text-[10px]">
                        {cert}
                      </Badge>
                    ))}
                  </div>
                </Reveal>

                <Reveal variant="up">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <a
                      href={trainer.cta.href}
                      className={cn(buttonPrimary, buttonPrimaryLg)}
                    >
                      {trainer.cta.label}
                    </a>
                    <a
                      href="/contact"
                      className={cn(buttonOutline, buttonOutlineLg)}
                    >
                      Questions First
                    </a>
                  </div>
                </Reveal>
              </div>

              <Reveal variant="up">
                <CardMedia aspectRatio="portrait" className="bg-muted rounded-[var(--radius-card)] overflow-hidden shadow-[var(--shadow-elevated)]">
                  <Image
                    src={trainer.image.src}
                    alt={trainer.image.alt}
                    fill
                    className="object-cover"
                    priority
                  />
                </CardMedia>
              </Reveal>
            </div>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="trainer-bio">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto">
            <Heading id="trainer-bio" level={2} className="mb-6">
              About {trainer.name}
            </Heading>
            <Text variant="body" muted className="mb-6">
              {trainer.bio}
            </Text>
          </div>
        </Reveal>

        <Reveal variant="up">
          <div className="max-w-3xl mx-auto space-y-8">
            <div>
              <Heading level={3} className="mb-4">Certifications & Education</Heading>
              <div className="flex flex-wrap gap-2" role="list">
                {trainer.certifications.map((cert, index) => (
                  <Badge key={index} variant="secondary" size="default">
                    {cert}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Heading level={3} className="mb-4">Coaching Specializations</Heading>
              <div className="flex flex-wrap gap-2" role="list">
                {trainer.specializations.map((spec, index) => (
                  <Badge key={index} variant="accent" size="default">
                    {spec}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Heading level={3} className="mb-4">Programs Coached</Heading>
              <div className="flex flex-wrap gap-2" role="list">
                {trainer.programs.map((programSlug, index) => {
                  const program = config.programs.find(p => p.slug === programSlug);
                  return (
                    <Badge key={index} variant="muted" size="default">
                      {program?.title || programSlug}
                    </Badge>
                  );
                })}
              </div>
            </div>

{trainer.social && (trainer.social.instagram || trainer.social.twitter || trainer.social.linkedin) && (
              <div>
                <Heading level={3} className="mb-4">Connect</Heading>
                <div className="flex gap-4">
                  {trainer.social.instagram && (
                    <a href={trainer.social.instagram} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors focus-ring rounded-full p-2" aria-label="Instagram">
                      <InstagramIcon />
                    </a>
                  )}
                  {trainer.social.twitter && (
                    <a href={trainer.social.twitter} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors focus-ring rounded-full p-2" aria-label="Twitter">
                      <TwitterIcon />
                    </a>
                  )}
                  {trainer.social.linkedin && (
                    <a href={trainer.social.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors focus-ring rounded-full p-2" aria-label="LinkedIn">
                      <LinkedInIcon />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </Section>

      <Section variant="bordered" padding="lg" aria-labelledby="book-heading">
        <Reveal variant="up">
          <div className="text-center max-w-2xl mx-auto">
            <Heading id="book-heading" level={2} className="mb-4">
              Work with {trainer.name}
            </Heading>
          </div>
        </Reveal>
        <Reveal variant="up">
          <div className="text-center max-w-2xl mx-auto">
            <Text variant="lead" muted className="mb-8">
              Book a consultation to discuss your goals and see if we're the right fit.
            </Text>
          </div>
        </Reveal>
        <Reveal variant="up">
          <div className="text-center max-w-2xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href={trainer.cta.href}
                className={cn(buttonPrimary, buttonPrimaryLg)}
              >
                {trainer.cta.label}
              </a>
              <a
                href="/contact"
                className={cn(buttonOutline, buttonOutlineLg)}
              >
                Questions First
              </a>
            </div>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}