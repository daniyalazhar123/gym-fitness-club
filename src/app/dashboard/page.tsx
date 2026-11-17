'use client';

import { useRouter } from 'next/navigation';
import { useSession, signOut } from '@/lib/auth-client';
import { useEffect, useState } from 'react';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/ui/animated';
import { Badge } from '@/components/ui/badge';
import type { Booking } from '@/lib/db';
import type { Membership } from '@/lib/db';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const PLAN_LABELS: Record<string, string> = {
  essential: 'Essential',
  performance: 'Performance',
  elite: 'Elite',
};

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-500/20 text-green-400 border-green-500/30',
  past_due: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  unpaid: 'bg-red-500/20 text-red-400 border-red-500/30',
  inactive: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  expired: 'bg-red-500/20 text-red-400 border-red-500/30',
  cancelled: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

function formatDate(dateStr: string, timeStr: string): string {
  try {
    const [year, month, day] = dateStr.split('T')[0].split('-').map(Number);
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date(year, month - 1, day, hours, minutes);
    const dayName = DAYS[date.getDay()];
    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return `${dayName} at ${time}`;
  } catch {
    return `${dateStr} at ${timeStr}`;
  }
}

function formatRelativeDate(dateStr: string): string {
  try {
    const [year, month, day] = dateStr.split('T')[0].split('-').map(Number);
    const bookingDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.round((bookingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return 'Past';
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    return `In ${diff} days`;
  } catch {
    return '';
  }
}

function formatCurrency(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function formatDateShort(dateStr: string | null): string {
  if (!dateStr) return '—';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [loadingMembership, setLoadingMembership] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push('/login');
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session?.user) return;
    setLoadingBookings(true);
    fetch('/api/bookings')
      .then(r => r.json())
      .then(data => {
        if (data.bookings) setBookings(data.bookings);
      })
      .catch(() => { /* silently fail */ })
      .finally(() => setLoadingBookings(false));
  }, [session?.user]);

  useEffect(() => {
    if (!session?.user) return;
    setLoadingMembership(true);
    fetch('/api/membership')
      .then(r => r.json())
      .then(data => {
        if (data.membership) setMembership(data.membership);
      })
      .catch(() => { /* silently fail */ })
      .finally(() => setLoadingMembership(false));
  }, [session?.user]);

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Text variant="lead" muted>Redirecting...</Text>
      </div>
    );
  }

  const { user } = session;

  // Get upcoming bookings (today or future)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingBookings = bookings.filter(b => {
    try {
      const bookingDate = new Date(b.class_date);
      return bookingDate >= today;
    } catch {
      return false;
    }
  }).slice(0, 5);

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="dashboard-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="dashboard-hero" level={1} className="mb-4">
              Welcome, {user.name}
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              Your member dashboard — manage your membership, track progress, and book classes.
            </Text>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="dashboard-content">
        <Reveal variant="up">
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Profile Card */}
            <Card>
              <CardHeader>
                <Heading level={3}>Profile</Heading>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Text variant="small" muted>Name</Text>
                  <Text variant="body">{user.name}</Text>
                </div>
                <div>
                  <Text variant="small" muted>Email</Text>
                  <Text variant="body">{user.email}</Text>
                </div>
                <div className="pt-4 flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => signOut({ fetchOptions: { onSuccess: () => router.push('/') } })}
                  >
                    Sign Out
                  </Button>
                  <Button
                    variant="outline"
                    className="text-destructive border-destructive/30 hover:bg-destructive/10"
                    onClick={async () => {
                      if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
                        try {
                          const res = await fetch('/api/account/delete', { method: 'POST' });
                          if (!res.ok) {
                            const data = await res.json().catch(() => ({}));
                            alert(data.error || 'Failed to delete account. Please try again.');
                            return;
                          }
                          signOut({ fetchOptions: { onSuccess: () => router.push('/') } });
                        } catch {
                          alert('Failed to delete account. Please try again.');
                        }
                      }
                    }}
                  >
                    Delete Account
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Membership Status Card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <Heading level={3}>Membership</Heading>
                {loadingMembership ? (
                  <div className="h-6 w-6 animate-spin border-2 border-primary border-t-transparent rounded-full" />
                ) : membership ? (
                  <Badge className={STATUS_COLORS[membership.status] || STATUS_COLORS.inactive}>
                    {membership.status.charAt(0).toUpperCase() + membership.status.slice(1)}
                  </Badge>
                ) : null}
              </CardHeader>
              <CardContent>
                {loadingMembership ? (
                  <div className="space-y-3">
                    <div className="h-8 rounded-lg bg-muted/30 animate-pulse" />
                    <div className="h-6 rounded-lg bg-muted/30 animate-pulse" />
                    <div className="h-6 rounded-lg bg-muted/30 animate-pulse" />
                  </div>
                ) : membership ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Text variant="body" className="font-semibold text-primary">
                        {PLAN_LABELS[membership.plan] || membership.plan} Plan
                      </Text>
                      <Text variant="body" className="font-semibold">
                        {formatCurrency(membership.price_cents)}
                        {membership.billing_cycle === 'monthly' ? '/mo' : '/yr'}
                      </Text>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
                      <div>
                        <Text variant="small" muted>Start Date</Text>
                        <Text variant="body" className="text-sm">{formatDateShort(membership.start_date)}</Text>
                      </div>
                      <div>
                        <Text variant="small" muted>End Date</Text>
                        <Text variant="body" className="text-sm">{formatDateShort(membership.end_date)}</Text>
                      </div>
                    </div>

                    {membership.next_billing_date && (
                      <div>
                        <Text variant="small" muted>Next Billing</Text>
                        <Text variant="body" className="text-sm">{formatDateShort(membership.next_billing_date)}</Text>
                      </div>
                    )}

                    {membership.payment_last_four && (
                      <div>
                        <Text variant="small" muted>Payment Method</Text>
                        <Text variant="body" className="text-sm">
                          Card ending in {membership.payment_last_four}
                        </Text>
                      </div>
                    )}

                    <div className="pt-3 flex gap-2">
                      <Button variant="outline" className="flex-1" onClick={() => router.push('/membership')}>
                        Manage Plan
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border">
                      <svg className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <p className="text-sm text-muted-foreground">No active membership</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">
                          Join AURA FITNESS to access our premium facilities, expert trainers, and group classes.
                        </p>
                      </div>
                    </div>
                    <Button variant="primary" className="w-full" onClick={() => router.push('/join')}>
                      Start Membership
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upcoming Classes Card */}
            <Card className="md:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <Heading level={3}>Upcoming Classes</Heading>
                <Button variant="ghost" size="sm" onClick={() => router.push('/classes')}>
                  Book More
                </Button>
              </CardHeader>
              <CardContent>
                {loadingBookings ? (
                  <div className="space-y-3">
                    {[1, 2].map(i => (
                      <div key={i} className="h-20 rounded-lg bg-muted/30 animate-pulse" />
                    ))}
                  </div>
                ) : upcomingBookings.length === 0 ? (
                  <div className="text-center py-8">
                    <svg className="w-10 h-10 mx-auto mb-3 text-muted-foreground/30" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm text-muted-foreground">No upcoming classes booked.</p>
                    <Button variant="outline" className="mt-3" onClick={() => router.push('/classes')}>
                      Browse Class Schedule
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingBookings.map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border">
                        <div className="flex items-center gap-3">
                          <div className="w-16 text-center flex-shrink-0">
                            <div className="text-xs font-medium text-accent">
                              {formatRelativeDate(booking.class_date)}
                            </div>
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{booking.class_name}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatDate(booking.class_date, booking.class_time)} · {booking.trainer} · {booking.location}
                            </p>
                          </div>
                        </div>
                        <Badge variant="accent" size="sm">{booking.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions Card */}
            <Card>
              <CardHeader>
                <Heading level={3}>Quick Actions</Heading>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" fullWidth onClick={() => router.push('/programs')}>
                  Browse Programs
                </Button>
                <Button variant="outline" fullWidth onClick={() => router.push('/classes')}>
                  View Class Schedule
                </Button>
                <Button variant="outline" fullWidth onClick={() => router.push('/trainers')}>
                  Meet Our Trainers
                </Button>
                <Button variant="outline" fullWidth onClick={() => router.push('/facilities')}>
                  Explore Facilities
                </Button>
              </CardContent>
            </Card>

            {/* Account Stats Card */}
            <Card>
              <CardHeader>
                <Heading level={3}>Account</Heading>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <Text variant="body" muted>Member Since</Text>
                    <Text variant="body">{user.createdAt ? formatDateShort(String(user.createdAt)) : 'N/A'}</Text>
                  </div>
                  <div className="flex justify-between items-center">
                    <Text variant="body" muted>Email Verified</Text>
                    <Badge variant={user.emailVerified ? 'accent' : 'secondary'}>
                      {user.emailVerified ? 'Verified' : 'Pending'}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <Text variant="body" muted>Total Bookings</Text>
                    <Text variant="body">{bookings.length}</Text>
                  </div>
                  {membership && (
                    <div className="flex justify-between items-center">
                      <Text variant="body" muted>Membership</Text>
                      <Text variant="body" className="text-primary font-medium">
                        {PLAN_LABELS[membership.plan]}
                      </Text>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}
