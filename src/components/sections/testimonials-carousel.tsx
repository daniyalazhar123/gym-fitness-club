'use client';

import * as React from 'react';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent } from '@/components/ui/card';
import { Image } from '@/components/ui/image';
import { Reveal } from '@/components/ui/animated';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const MotionLink = motion.create(Link);

interface Testimonial {
  id: string;
  name: string;
  role: string;
  image: string;
  content: string;
  result: string;
  beforeAfter?: { before: string; after: string };
}

const testimonials: Testimonial[] = [
  {
    id: '1',
    name: 'Marcus Chen',
    role: 'Software Engineer → Powerlifter',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400',
    content: 'I went from never touching a barbell to a 1400lb total in 18 months. The coaching here doesn\'t just give you a program — they teach you how to train for life.',
    result: '+85lb squat • +65lb bench • +100lb deadlift in 12 months',
    beforeAfter: { before: '165lb Squat', after: '405lb Squat' },
  },
  {
    id: '2',
    name: 'Sarah Williams',
    role: 'Marathon Runner → Hybrid Athlete',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400',
    content: 'After years of just running, I needed strength. The Functional Performance program transformed my durability. I ran my fastest marathon ever while being stronger than ever.',
    result: 'PR marathon • 2x bodyweight deadlift • Zero injuries',
    beforeAfter: { before: '3:45 Marathon', after: '3:12 Marathon' },
  },
  {
    id: '3',
    name: 'James Rodriguez',
    role: 'Desk Worker → Movement Enthusiast',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400',
    content: '15 years of desk work destroyed my mobility. The Mobility Restoration program and Sarah\'s coaching gave me my movement back. No more back pain, no more stiffness.',
    result: 'Pain-free • Full overhead ROM • Touch toes cold',
    beforeAfter: { before: 'Chronic back pain', after: 'Zero pain daily' },
  },
  {
    id: '4',
    name: 'Elena Park',
    role: 'New Mom → Strongest Shape Ever',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=400',
    content: 'Postpartum, I didn\'t know where to start. The Group Strength program met me exactly where I was. 8 months later, I\'m stronger than pre-pregnancy and have my energy back.',
    result: 'Pre-pregnancy weight • 135lb squat • Energy restored',
    beforeAfter: { before: 'Postpartum deconditioned', after: 'Strongest ever' },
  },
  {
    id: '5',
    name: 'David Okonkwo',
    role: 'Tactical Athlete → Career Best',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400',
    content: 'As a firefighter, my fitness is job-critical. The conditioning work here translated directly to the fireground. Better work capacity, faster recovery, sharper under stress.',
    result: 'VO2 max +15% • 50lb weighted pull-up • Sub-10min 1.5mi',
    beforeAfter: { before: 'Standard fitness', after: 'Tactical elite' },
  },
  {
    id: '6',
    name: 'Amanda Foster',
    role: 'Yoga Teacher → Strength Convert',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400',
    content: 'I thought strength training would make me bulky and stiff. Instead, Powerbuilding made my yoga practice deeper and my joints bulletproof. Best decision I ever made.',
    result: 'Body recomposition • 225lb deadlift • Deeper practice',
    beforeAfter: { before: 'Yoga only', after: 'Strength + mobility' },
  },
];

export function TestimonialsCarousel() {
  const [page, setPage] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [itemsPerView, setItemsPerView] = React.useState(3);
  const resumeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedMotion = useReducedMotion();

  const totalItems = testimonials.length;
  const totalPages = Math.ceil(totalItems / itemsPerView);

  React.useEffect(() => {
    const getItemsPerView = () => {
      if (typeof window === 'undefined') return 3;
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 768) return 2;
      return 1;
    };
    const handleResize = () => {
      const next = getItemsPerView();
      setItemsPerView(next);
      setPage((prev) => Math.min(prev, Math.ceil(totalItems / next) - 1));
    };
    setItemsPerView(getItemsPerView());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [totalItems]);

  React.useEffect(() => {
    return () => {
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
    };
  }, []);

  React.useEffect(() => {
    if (!isPlaying || reducedMotion || totalPages <= 1) return;
    const interval = setInterval(() => {
      setPage((prev) => (prev + 1) % totalPages);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPlaying, reducedMotion, totalPages]);

  const pauseAndResume = () => {
    setIsPlaying(false);
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setIsPlaying(true), 10000);
  };

  const goToPage = (target: number) => {
    setPage(Math.max(0, Math.min(target, totalPages - 1)));
    pauseAndResume();
  };

  return (
    <Section variant="muted" padding="lg" aria-labelledby="testimonials-heading">
      <Reveal variant="up">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Heading id="testimonials-heading" level={2} className="mb-4">
            Real Members. Real Results.
          </Heading>
          <Text variant="lead" muted>
            Transformations powered by expert coaching and consistent effort.
          </Text>
        </div>
      </Reveal>

      <Reveal variant="up">
        <div className="relative max-w-[var(--container-full)] mx-auto">
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: `translateX(-${page * 100}%)` }}
            >
              {testimonials.map((testimonial) => (
                <div
                  key={testimonial.id}
                  className="flex-none min-w-0 px-3"
                  style={{ width: `${100 / itemsPerView}%` }}
                >
                  <Card className="h-full glass-card metallic-border-subtle hover:shadow-[var(--shadow-card-glow-primary)] transition-all duration-500">
                    <CardContent className="p-8">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="relative w-14 h-14 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-primary/30">
                          <Image
                            src={testimonial.image}
                            alt={testimonial.name}
                            fill
                            className="object-cover"
                            sizes="56px"
                          />
                        </div>
                        <div>
                          <p className="font-display font-semibold text-foreground">{testimonial.name}</p>
                          <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                        </div>
                      </div>

                      <div className="mb-6">
                        <Text variant="body" muted className="leading-relaxed">
                          "{testimonial.content}"
                        </Text>
                      </div>

                      {testimonial.beforeAfter && (
                        <div className="mb-4 p-4 bg-muted/30 rounded-[var(--radius-button)] border border-border/50">
                          <div className="grid grid-cols-2 gap-4 text-center">
                            <div className="p-2 bg-background/50 rounded-[var(--radius-badge)]">
                              <p className="text-xs text-muted-foreground uppercase tracking-wider">Before</p>
                              <p className="font-display font-bold text-muted-foreground text-sm">{testimonial.beforeAfter.before}</p>
                            </div>
                            <div className="p-2 bg-primary/10 rounded-[var(--radius-badge)] border border-primary/20">
                              <p className="text-xs text-primary uppercase tracking-wider">After</p>
                              <p className="font-display font-bold text-primary text-sm">{testimonial.beforeAfter.after}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="pt-4 border-t border-border/50">
                        <div className="flex items-center gap-2 text-accent font-medium text-sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>{testimonial.result}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between mt-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => goToPage(page - 1)}
                disabled={page === 0}
                className="p-3 rounded-full bg-card border border-border hover:border-primary/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-all disabled:opacity-30 disabled:cursor-not-allowed focus-ring"
                aria-label="Previous testimonials"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <div className="flex items-center gap-2" role="tablist" aria-label="Testimonial pages">
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goToPage(i)}
                    className={cn(
                      'w-2.5 h-2.5 rounded-full transition-all duration-300 focus-ring',
                      i === page
                        ? 'bg-primary w-8 scale-110'
                        : 'bg-muted-foreground/30 hover:bg-muted-foreground/60'
                    )}
                    aria-label={`Go to page ${i + 1}`}
                    aria-selected={i === page}
                    role="tab"
                  />
                ))}
              </div>

              <button
                onClick={() => goToPage(page + 1)}
                disabled={page >= totalPages - 1}
                className="p-3 rounded-full bg-card border border-border hover:border-primary/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-all disabled:opacity-30 disabled:cursor-not-allowed focus-ring"
                aria-label="Next testimonials"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <div className="text-sm text-muted-foreground" aria-live="polite">
              {page * itemsPerView + 1}–{Math.min((page + 1) * itemsPerView, totalItems)} of {totalItems}
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal variant="up">
        <div className="mt-16 text-center">
          <MotionLink
            href="/contact"
            className={cn(
              'inline-flex items-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground hover:border-primary/50',
              'h-14 px-8 py-3 text-base gap-2.5'
            )}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Read All Stories
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </MotionLink>
        </div>
      </Reveal>
    </Section>
  );
}