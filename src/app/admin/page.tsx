'use client';

import { useEffect, useState, type ReactElement } from 'react';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface Stats {
  leadsCount: number;
  subscribersCount: number;
  totalMemberships: number;
  activeMemberships: number;
  inactiveMemberships: number;
}

const statCards = [
  { key: 'leadsCount', label: 'Contact Leads', href: '/admin/leads', icon: 'mail' },
  { key: 'subscribersCount', label: 'Newsletter Subscribers', href: '/admin/subscribers', icon: 'newsletter' },
  { key: 'totalMemberships', label: 'Total Memberships', href: '/admin/memberships', icon: 'memberships' },
  { key: 'activeMemberships', label: 'Active Memberships', href: '/admin/memberships', icon: 'active' },
];

function StatIcon({ name }: { name: string }) {
  const icons: Record<string, ReactElement> = {
    mail: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    ),
    newsletter: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
    ),
    memberships: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    ),
    active: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    ),
  };

  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      {icons[name] || icons.memberships}
    </svg>
  );
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [healthStatus, setHealthStatus] = useState<'checking' | 'ok' | 'degraded' | 'unreachable'>('checking');
  const [healthCheckedAt, setHealthCheckedAt] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(r => r.json())
      .then(data => {
        setStats(data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    fetch('/api/health')
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (r.ok && data?.status === 'ok') {
          setHealthStatus('ok');
        } else {
          setHealthStatus('degraded');
        }
        if (typeof data?.timestamp === 'string') {
          setHealthCheckedAt(data.timestamp);
        }
      })
      .catch(() => {
        setHealthStatus('unreachable');
      });
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <Heading level={1} className="mb-2">Admin Dashboard</Heading>
        <Text muted>Overview of AURA FITNESS operations</Text>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="h-20 animate-pulse bg-muted/30 rounded" />
              </CardContent>
            </Card>
          ))
        ) : stats ? (
          statCards.map((card) => (
            <Link key={card.key} href={card.href}>
              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <Text variant="small" muted>{card.label}</Text>
                      <p className="text-3xl font-bold text-foreground mt-1">
                        {stats[card.key as keyof Stats] ?? 0}
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <StatIcon name={card.icon} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        ) : (
          <Card className="col-span-full">
            <CardContent className="pt-6 text-center text-muted-foreground">
              Failed to load statistics
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Links */}
      <div>
        <Heading level={2} className="mb-4">Quick Actions</Heading>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/admin/leads">
            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <StatIcon name="mail" />
                  </div>
                  <div>
                    <Text variant="body" className="font-medium">View Leads</Text>
                    <Text variant="small" muted>Contact form submissions</Text>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/bookings">
            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent/10 text-accent">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <Text variant="body" className="font-medium">View Bookings</Text>
                    <Text variant="small" muted>Class reservations</Text>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/memberships">
            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-secondary/10 text-secondary">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div>
                    <Text variant="body" className="font-medium">Manage Members</Text>
                    <Text variant="small" muted>Active & pending members</Text>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/subscribers">
            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent/10 text-accent">
                    <StatIcon name="newsletter" />
                  </div>
                  <div>
                    <Text variant="body" className="font-medium">Newsletter List</Text>
                    <Text variant="small" muted>Email subscribers</Text>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      {/* System Info (Live Health Check) */}
      <Card>
        <CardHeader>
          <Heading level={3}>System Status</Heading>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Text variant="body" muted>Application &amp; Database (`/api/health`)</Text>
              {healthStatus === 'checking' && <Badge variant="muted">Checking...</Badge>}
              {healthStatus === 'ok' && <Badge variant="accent">Healthy</Badge>}
              {healthStatus === 'degraded' && <Badge variant="warning">Degraded</Badge>}
              {healthStatus === 'unreachable' && <Badge variant="destructive">Unreachable</Badge>}
            </div>
            {healthCheckedAt && (
              <div className="flex items-center justify-between">
                <Text variant="body" muted>Last Verified</Text>
                <Text variant="small" muted>{new Date(healthCheckedAt).toLocaleTimeString()}</Text>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
