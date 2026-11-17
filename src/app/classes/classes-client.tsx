'use client';

import * as React from 'react';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal } from '@/components/ui/animated';
import { Button } from '@/components/ui/button';
import { config } from '@/config/demo-data';
import { INTENSITY_LEVELS } from '@/config/types';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

interface BookingState {
  classId: string;
  step: 'confirm' | 'details' | 'success';
  name: string;
  email: string;
  phone: string;
}

export function ClassesPageClient() {
  const { schedule } = config;
  const [selectedDay, setSelectedDay] = React.useState(0);

  React.useEffect(() => {
    const today = new Date().getDay();
    setSelectedDay(today === 0 ? 6 : today - 1);
  }, []);
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');
  const [booking, setBooking] = React.useState<BookingState | null>(null);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [availability, setAvailability] = React.useState<Record<string, number> | null>(null);
  const autoCloseTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const modalCloseRef = React.useRef<HTMLButtonElement>(null);
  const modalRef = React.useRef<HTMLDivElement>(null);

  // Live availability: confirmed-booking counts per class/date from the API.
  // null means "unknown" — the UI then shows capacity without a fill claim.
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/bookings/availability');
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data?.availability) {
          setAvailability(data.availability as Record<string, number>);
        }
      } catch {
        // Availability is an enhancement; the page stays usable without it.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Next occurrence date for a weekly class slot (mirrors the API's logic:
  // config day is 1=Mon..7=Sun, JS getDay() is 0=Sun..6=Sat).
  const nextDateStr = (day: number): string => {
    const today = new Date();
    const date = new Date(today);
    const diff = (day - today.getDay() + 7) % 7 || 7;
    date.setDate(today.getDate() + diff);
    return date.toISOString().split('T')[0];
  };
  const bookedFor = (cls: { id: string; day: number }): number | null => {
    if (!availability) return null;
    const key = `${cls.id}:${nextDateStr(cls.day)}`;
    return key in availability ? availability[key] : 0;
  };

  const filteredClasses = schedule.classes
    .filter((c) => c.day === selectedDay + 1)
    .filter((c) => selectedCategory === 'all' || c.category === selectedCategory);

  const categories = ['all', ...Array.from(new Set(schedule.classes.map(c => c.category)))];

  const openBooking = (cls: typeof schedule.classes[0]) => {
    setBooking({
      classId: cls.id,
      step: 'confirm',
      name: '',
      email: '',
      phone: '',
    });
  };

  const closeBooking = () => setBooking(null);

  React.useEffect(() => {
    if (!booking) return;
    document.body.style.overflow = 'hidden';
    const raf = window.requestAnimationFrame(() => modalCloseRef.current?.focus());
    const getFocusable = (): HTMLElement[] => {
      if (!modalRef.current) return [];
      return Array.from(
        modalRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeBooking();
        return;
      }
      // Focus trap: keep Tab cycling inside the modal (WCAG 2.4.3 / 2.1.2).
      if (event.key === 'Tab') {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (event.shiftKey && (active === first || !modalRef.current?.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [booking]);

  React.useEffect(() => {
    return () => {
      if (autoCloseTimer.current) clearTimeout(autoCloseTimer.current);
    };
  }, []);

  const [bookingError, setBookingError] = React.useState<string | null>(null);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setBookingError(null);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classId: booking.classId,
          name: booking.name,
          email: booking.email,
          phone: booking.phone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setBookingError(data.error || 'Failed to book class. Please try again.');
        return;
      }

      setBooking(prev => prev ? { ...prev, step: 'success' } : null);
      if (autoCloseTimer.current) clearTimeout(autoCloseTimer.current);
      autoCloseTimer.current = setTimeout(() => {
        setBooking(null);
      }, 5000);
    } catch {
      setBookingError('Network error. Please check your connection and try again.');
    }
  };

  const renderClassCard = (cls: typeof filteredClasses[0], index: number) => (
    <motion.div
      key={cls.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.05 * index }}
    >
      <Card className="overflow-hidden hover-lift glass-card metallic-border-subtle">
        <CardContent className="pt-0">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] sm:grid-cols-[auto_minmax(0,1fr)_auto] gap-4 items-center p-4">
            <div className="text-center w-[70px] sm:w-20 flex-shrink-0 min-w-[70px] sm:min-w-0">
              <div className="font-display font-bold text-2xl text-foreground">
                {cls.time.slice(0, 5)}
              </div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">
                {cls.duration} min
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Heading level={4} className="text-base font-medium">
                  {cls.name}
                </Heading>
                <Badge
                  size="sm"
                  variant={INTENSITY_LEVELS[cls.intensity].color === 'var(--color-accent)' ? 'accent'
                    : INTENSITY_LEVELS[cls.intensity].color === 'var(--color-primary)' ? 'primary'
                    : INTENSITY_LEVELS[cls.intensity].color === 'var(--color-warning)' ? 'warning'
                    : 'destructive'}
                >
                  {INTENSITY_LEVELS[cls.intensity].label}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-2">
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857" />
                  </svg>
                  {cls.trainer}
                </span>
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857" />
                  </svg>
                  {cls.location}
                </span>
              </div>
              <div className="text-sm text-muted-foreground line-clamp-2">
                {cls.description}
              </div>
            </div>
            <div className="col-span-full sm:col-span-1 flex items-center justify-between gap-3 mt-1 sm:mt-0 sm:flex-col sm:items-end">
              <div className="flex items-center gap-2 mb-0 sm:mb-1">
                <div className="text-xs text-muted-foreground">
                  {(() => {
                    const booked = bookedFor(cls);
                    if (booked === null) return `Capacity: ${cls.capacity}`;
                    return `${booked}/${cls.capacity} booked`;
                  })()}
                </div>
                {bookedFor(cls) !== null && (
                  <div className="w-20 h-2 bg-muted rounded-full overflow-hidden hidden sm:block">
                    <motion.div
                      className="h-full bg-primary rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${((bookedFor(cls) ?? 0) / cls.capacity) * 100}%` }}
                      transition={{ duration: 0.5, delay: 0.1 * index, ease: 'easeOut' }}
                    />
                  </div>
                )}
              </div>
              <Button
                size="sm"
                variant={bookedFor(cls) !== null && (bookedFor(cls) ?? 0) >= cls.capacity ? 'outline' : 'primary'}
                disabled={bookedFor(cls) !== null && (bookedFor(cls) ?? 0) >= cls.capacity}
                title={bookedFor(cls) !== null && (bookedFor(cls) ?? 0) >= cls.capacity ? 'This session is full' : undefined}
                onClick={() => openBooking(cls)}
                className="w-full sm:w-auto min-h-[44px]"
              >
                {bookedFor(cls) !== null && (bookedFor(cls) ?? 0) >= cls.capacity ? 'Full' : 'Book'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  const renderClassRow = (cls: typeof filteredClasses[0], index: number) => (
    <motion.tr
      key={cls.id}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.05 * index }}
      className="border-b border-border/50 hover:bg-muted/30"
    >
      <td className="p-4 font-medium text-foreground whitespace-nowrap">{cls.time}</td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <Badge
            size="sm"
            variant={INTENSITY_LEVELS[cls.intensity].color === 'var(--color-accent)' ? 'accent'
              : INTENSITY_LEVELS[cls.intensity].color === 'var(--color-primary)' ? 'primary'
              : INTENSITY_LEVELS[cls.intensity].color === 'var(--color-warning)' ? 'warning'
              : 'destructive'}
          >
            {INTENSITY_LEVELS[cls.intensity].label}
          </Badge>
          <span className="font-medium">{cls.name}</span>
        </div>
      </td>
      <td className="p-4 text-sm text-muted-foreground">{cls.trainer}</td>
      <td className="p-4 text-sm text-muted-foreground">{cls.location}</td>
      <td className="p-4 text-sm text-muted-foreground">{cls.duration} min</td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          {bookedFor(cls) !== null && (
            <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${((bookedFor(cls) ?? 0) / cls.capacity) * 100}%` }}
                transition={{ duration: 0.5, delay: 0.1 * index }}
              />
            </div>
          )}
          <span className="text-xs text-muted-foreground">
            {bookedFor(cls) === null ? `Capacity: ${cls.capacity}` : `${bookedFor(cls)}/${cls.capacity}`}
          </span>
        </div>
      </td>
      <td className="p-4">
        <Button
          size="sm"
          variant={bookedFor(cls) !== null && (bookedFor(cls) ?? 0) >= cls.capacity ? 'outline' : 'primary'}
          disabled={bookedFor(cls) !== null && (bookedFor(cls) ?? 0) >= cls.capacity}
          title={bookedFor(cls) !== null && (bookedFor(cls) ?? 0) >= cls.capacity ? 'This session is full' : undefined}
          onClick={() => openBooking(cls)}
        >
          {bookedFor(cls) !== null && (bookedFor(cls) ?? 0) >= cls.capacity ? 'Full' : 'Book'}
        </Button>
      </td>
    </motion.tr>
  );

  const currentClass = booking ? schedule.classes.find(c => c.id === booking.classId) : null;

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="classes-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="classes-hero" level={1} className="mb-4">
              Class Schedule
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              200+ weekly classes across strength, conditioning, mobility, and functional training. Find your session.
            </Text>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/join"
                className={cn(
                  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)] hover-glow-primary',
                  'h-14 px-8 py-3 text-base gap-2.5'
                )}
              >
                Book a Class
              </Link>
              <Link
                href="/membership"
                className={cn(
                  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground hover:border-primary/50',
                  'h-14 px-8 py-3 text-base gap-2.5'
                )}
              >
                Membership Options
              </Link>
            </div>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="weekly-schedule">
        <Reveal variant="up">
          <div className="max-w-[var(--container-full)] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
              <Heading id="weekly-schedule" level={2} className="mb-2">
                {DAYS[selectedDay]} Schedule
              </Heading>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day, index) => (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(index)}
                    className={cn(
                      'px-4 py-2 rounded-[var(--radius-button)] text-sm font-medium transition-all focus-ring',
                      selectedDay === index
                        ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    )}
                    aria-pressed={selectedDay === index}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    'px-4 py-2 rounded-[var(--radius-button)] text-sm font-medium transition-all focus-ring',
                    selectedCategory === cat
                      ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  )}
                  aria-pressed={selectedCategory === cat}
                >
                  {cat === 'all' ? 'All Classes' : cat}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                  <span className="hidden sm:inline">Grid</span>
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                  <span className="hidden sm:inline">List</span>
                </Button>
              </div>
              <div className="text-sm text-muted-foreground">
                {filteredClasses.length} class{filteredClasses.length !== 1 ? 'es' : ''} found
              </div>
            </div>

            {viewMode === 'grid' ? (
              <div className="space-y-3 max-w-4xl mx-auto">
                {filteredClasses.length === 0 ? (
                  <Card className="text-center py-12">
                    <CardContent>
                      <Text variant="body" muted>
                        No classes scheduled for this day/filter.{' '}
                        <a href="/classes" className="text-primary hover:underline">
                          View full schedule
                        </a>
                      </Text>
                    </CardContent>
                  </Card>
                ) : (
                  filteredClasses.map((cls, index) => renderClassCard(cls, index))
                )}
              </div>
            ) : (
              <div className="overflow-x-auto -mx-[var(--container-padding)] px-[var(--container-padding)]">
                <table className="w-full min-w-[820px]" role="table">
                  <thead>
                    <tr className="border-b border-border text-left text-sm text-muted-foreground">
                      <th className="p-4 font-medium">Time</th>
                      <th className="p-4 font-medium">Class</th>
                      <th className="p-4 font-medium">Trainer</th>
                      <th className="p-4 font-medium">Location</th>
                      <th className="p-4 font-medium">Duration</th>
                      <th className="p-4 font-medium">Availability</th>
                      <th className="p-4 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredClasses.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-muted-foreground">
                          No classes scheduled for this day/filter.
                        </td>
                      </tr>
                    ) : (
                      filteredClasses.map((cls, index) => renderClassRow(cls, index))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Reveal>
      </Section>

      <Section variant="muted" padding="lg" aria-labelledby="class-categories">
        <Reveal variant="up">
          <Heading id="class-categories" level={2} className="mb-8 text-center">
            Class Categories
          </Heading>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
            {schedule.categories.map((category) => (
              <Card key={category.id} className="hover-lift p-6 text-center glass-card metallic-border-subtle" style={{ borderColor: category.color }}>
                <div className="w-12 h-12 rounded-[var(--radius-button)] mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: `${category.color}15` }}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: category.color }} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <Heading level={3} className="mb-2">{category.name}</Heading>
                <Text variant="small" muted>
                  {schedule.classes.filter(c => c.category === category.name).length} classes this week
                </Text>
              </Card>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section variant="bordered" padding="lg" aria-labelledby="booking-cta">
        <Reveal variant="up">
          <div className="text-center max-w-2xl mx-auto">
            <Heading id="booking-cta" level={2} className="mb-4">
              Ready to Book?
            </Heading>
            <Text variant="lead" muted className="mb-8">
              Performance and Elite members get priority booking. Essential members can upgrade anytime.
            </Text>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/join"
                className={cn(
                  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale bg-primary text-primary-foreground hover:bg-primary-hover shadow-[var(--shadow-card)] hover-glow-primary',
                  'h-14 px-8 py-3 text-base gap-2.5'
                )}
              >
                View Membership
              </Link>
              <Link
                href="/contact"
                className={cn(
                  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-medium transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover-lift press-scale border-2 border-border bg-transparent hover:bg-muted hover:text-foreground hover:border-primary/50',
                  'h-14 px-8 py-3 text-base gap-2.5'
                )}
              >
                Contact Front Desk
              </Link>
            </div>
          </div>
        </Reveal>
      </Section>

      <AnimatePresence>
        {booking && currentClass && (
          <motion.div
            ref={modalRef}
            className="fixed inset-0 z-[var(--z-modal-backdrop)] bg-black/60 backdrop-blur-sm overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeBooking}
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-title"
          >
            <motion.div
              className="relative mx-auto my-8 sm:my-20 max-w-md w-[calc(100%-2rem)]"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.3, ease: [0.34, 1.56, 0.64, 1.0] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="glass-strong rounded-[var(--radius-card)] overflow-hidden metallic-border-subtle shadow-[var(--shadow-overlay)] ring-1 ring-white/5">
                <div className="p-6 border-b border-border">
                  <div className="flex items-center justify-between">
                    <Heading id="booking-title" level={3} className="text-lg">
                      Book Class
                    </Heading>
                    <button
                      ref={modalCloseRef}
                      onClick={closeBooking}
                      className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-ring"
                      aria-label="Close booking modal"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {booking.step === 'confirm' && (
                  <div className="p-6 space-y-4">
                    <div className="text-center">
                      <p className="font-medium text-foreground mb-1">{currentClass.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {DAYS[currentClass.day - 1]} at {currentClass.time} · {currentClass.duration} min · {currentClass.trainer}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">{currentClass.location}</p>
                    </div>
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Badge
                        variant={INTENSITY_LEVELS[currentClass.intensity].color === 'var(--color-accent)' ? 'accent'
                          : INTENSITY_LEVELS[currentClass.intensity].color === 'var(--color-primary)' ? 'primary'
                          : INTENSITY_LEVELS[currentClass.intensity].color === 'var(--color-warning)' ? 'warning'
                          : 'destructive'}
                        size="sm"
                      >
                        {INTENSITY_LEVELS[currentClass.intensity].label}
                      </Badge>
                      <span>
                        {bookedFor(currentClass) === null
                          ? `Capacity: ${currentClass.capacity}`
                          : `${bookedFor(currentClass)}/${currentClass.capacity} booked`}
                      </span>
                    </div>
                    {bookedFor(currentClass) !== null && (
                      <div className="w-20 h-2 bg-muted rounded-full overflow-hidden mx-auto">
                        <motion.div
                          className="h-full bg-primary rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${((bookedFor(currentClass) ?? 0) / currentClass.capacity) * 100}%` }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                    )}
                    <div className="flex gap-3">
                      <Button variant="outline" className="flex-1" onClick={closeBooking}>
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        className="flex-1"
                        onClick={() => setBooking(prev => prev ? { ...prev, step: 'details' } : null)}
                        disabled={bookedFor(currentClass) !== null && (bookedFor(currentClass) ?? 0) >= currentClass.capacity}
                      >
                        {bookedFor(currentClass) !== null && (bookedFor(currentClass) ?? 0) >= currentClass.capacity ? 'Session Full' : 'Confirm Booking'}
                      </Button>
                    </div>
                  </div>
                )}

                {booking.step === 'details' && (
                  <form onSubmit={handleBookingSubmit} className="p-6 space-y-4">
                    <Text variant="small" muted className="text-center mb-2">
                      Enter your details to secure your spot
                    </Text>
                    <div className="space-y-3">
                      <div>
                        <label htmlFor="booking-name" className="block text-sm font-medium mb-1">Full Name</label>
                        <input
                          id="booking-name"
                          type="text"
                          value={booking.name}
                          onChange={(e) => setBooking(prev => prev ? { ...prev, name: e.target.value } : null)}
                          className="field-input"
                          required
                          placeholder="John Smith"
                        />
                      </div>
                      <div>
                        <label htmlFor="booking-email" className="block text-sm font-medium mb-1">Email</label>
                        <input
                          id="booking-email"
                          type="email"
                          value={booking.email}
                          onChange={(e) => setBooking(prev => prev ? { ...prev, email: e.target.value } : null)}
                          className="field-input"
                          required
                          placeholder="john@email.com"
                        />
                      </div>
                      <div>
                        <label htmlFor="booking-phone" className="block text-sm font-medium mb-1">Phone</label>
                        <input
                          id="booking-phone"
                          type="tel"
                          value={booking.phone}
                          onChange={(e) => setBooking(prev => prev ? { ...prev, phone: e.target.value } : null)}
                          className="field-input"
                          required
                          placeholder="+1 (555) 000-0000"
                        />
                      </div>
                      {bookingError && (
                        <p className="text-sm text-destructive" role="alert">
                          {bookingError}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-3 pt-2">
                      <Button variant="outline" className="flex-1" type="button" onClick={() => setBooking(prev => prev ? { ...prev, step: 'confirm' } : null)}>
                        Back
                      </Button>
                      <Button variant="primary" className="flex-1" type="submit">
                        Confirm Booking
                      </Button>
                    </div>
                  </form>
                )}

                {booking.step === 'success' && (
                  <div className="p-6 text-center space-y-4">
                    <motion.div
                      className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto"
                      animate={{ scale: [0, 1.2, 1] }}
                      transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1.0] }}
                    >
                      <svg className="w-8 h-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </motion.div>
                    <Heading level={3} className="text-accent">Booked!</Heading>
                    <Text variant="body" muted>
                      Your spot in {currentClass.name} is confirmed. Check your email for details.
                    </Text>
                    <Button
                      className="w-full"
                      onClick={closeBooking}
                    >
                      Done
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}