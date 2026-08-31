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
import { PROGRAM_CATEGORIES, DIFFICULTY_LEVELS } from '@/config/types';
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
  const program = config.programs.find(p => p.slug === slug);
  if (!program) return { title: 'Program Not Found' };
  return {
    title: program.title,
    description: program.shortDescription,
    openGraph: {
      title: program.title,
      description: program.shortDescription,
      images: [{ url: program.image.src, alt: program.image.alt }],
    },
  };
}

export async function generateStaticParams() {
  return config.programs.map(program => ({ slug: program.slug }));
}

export default async function ProgramDetailPage({ params }: Props) {
  const { slug } = await params;
  const program = config.programs.find(p => p.slug === slug);
  
  if (!program) {
    notFound();
  }

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="program-title">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
            <div className="min-w-0">
              <Reveal variant="up">
                <div className="inline-flex items-center gap-2 bg-primary-muted border border-primary/30 rounded-[var(--radius-badge)] px-3 py-1.5 mb-4 max-w-fit">
                  <Badge variant="secondary" size="sm">
                    {PROGRAM_CATEGORIES[program.category].label}
                  </Badge>
                  <Badge
                    size="sm"
                    variant={DIFFICULTY_LEVELS[program.difficulty].color === 'var(--color-accent)' ? 'accent'
                      : DIFFICULTY_LEVELS[program.difficulty].color === 'var(--color-primary)' ? 'primary'
                      : DIFFICULTY_LEVELS[program.difficulty].color === 'var(--color-warning)' ? 'warning'
                      : 'destructive'}
                  >
                    {DIFFICULTY_LEVELS[program.difficulty].label}
                  </Badge>
                </div>
              </Reveal>
              
              <Reveal variant="up">
                <Heading id="program-title" level={1} className="mb-4">
                  {program.title}
                </Heading>
              </Reveal>
              
              <Reveal variant="up">
                <Text variant="lead" muted className="mb-8 max-w-xl">
                  {program.shortDescription}
                </Text>
              </Reveal>

              <Reveal variant="up">
                <div className="flex flex-wrap gap-4 mb-8" role="list" aria-label="Program details">
                  <div className="flex items-center gap-2 bg-muted/50 rounded-[var(--radius-button)] px-4 py-2">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">{program.duration}</span>
                    <span className="text-muted-foreground text-sm">Duration</span>
                  </div>
                  <div className="flex items-center gap-2 bg-muted/50 rounded-[var(--radius-button)] px-4 py-2">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857" />
                    </svg>
                    <span className="font-medium">{program.frequency}</span>
                    <span className="text-muted-foreground text-sm">Frequency</span>
                  </div>
                  <div className="flex items-center gap-2 bg-muted/50 rounded-[var(--radius-button)] px-4 py-2">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857" />
                    </svg>
                    <span className="font-medium">{program.suitableFor[0]}</span>
                    <span className="text-muted-foreground text-sm">Best For</span>
                  </div>
                </div>
              </Reveal>

              <Reveal variant="up">
                <div className="flex flex-col sm:flex-row gap-4">
                  <a
                    href={program.cta.href}
                    className={cn(buttonPrimary, buttonPrimaryLg)}
                  >
                    {program.cta.label}
                  </a>
                  <a
                    href="/contact"
                    className={cn(buttonOutline, buttonOutlineLg)}
                  >
                    Ask a Coach
                  </a>
                </div>
              </Reveal>
            </div>

            <Reveal variant="up">
              <CardMedia aspectRatio="video" className="rounded-[var(--radius-card)] overflow-hidden shadow-[var(--shadow-elevated)]">
                <Image
                  src={program.image.src}
                  alt={program.image.alt}
                  fill
                  className="object-cover"
                  priority
                />
              </CardMedia>
            </Reveal>
          </div>
        </div>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="program-description">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto">
            <Heading id="program-description" level={2} className="mb-6">
              Program Overview
            </Heading>
            <Text variant="body" muted className="mb-6">
              {program.description}
            </Text>
          </div>
        </Reveal>

        <Reveal variant="up">
          <div className="max-w-3xl mx-auto space-y-8">
            <div>
              <Heading level={3} className="mb-4">What's Included</Heading>
              <ul className="space-y-3" role="list">
                {program.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <Text variant="body">{feature}</Text>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <Heading level={3} className="mb-4">Best Suited For</Heading>
              <ul className="space-y-2" role="list">
                {program.suitableFor.map((item, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4 text-accent flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {program.gallery && program.gallery.length > 0 && (
              <div>
                <Heading level={3} className="mb-4">Program Gallery</Heading>
                <div className="grid gap-4 md:grid-cols-2">
                  {program.gallery.map((img, index) => (
                    <div key={index} className="aspect-video rounded-[var(--radius-image)] overflow-hidden relative">
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </Section>

      <Section variant="bordered" padding="lg" aria-labelledby="cta-heading">
        <div className="text-center max-w-2xl mx-auto">
          <Reveal variant="up">
            <Heading id="cta-heading" level={2} className="mb-4">
              Ready to Start?
            </Heading>
          </Reveal>
          <Reveal variant="up">
            <Text variant="lead" muted className="mb-8">
              Join hundreds of members who've transformed their training with this program.
            </Text>
          </Reveal>
          <Reveal variant="up">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href={program.cta.href}
                className={cn(buttonPrimary, buttonPrimaryLg)}
              >
                {program.cta.label}
              </a>
              <a
                href="/contact"
                className={cn(buttonOutline, buttonOutlineLg)}
              >
                Questions? Ask a Coach
              </a>
            </div>
          </Reveal>
        </div>
      </Section>
    </div>
  );
}