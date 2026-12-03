'use client';

import { useEffect, useState } from 'react';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Membership {
  id: string;
  user_id: string | null;
  email?: string | null;
  plan: string;
  status: string;
  billing_cycle: string;
  price_cents: number;
  start_date: string;
  end_date: string | null;
  next_billing_date: string | null;
  payment_method: string | null;
  payment_last_four: string | null;
  created_at: string;
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function formatCurrency(cents: number): string {
  return `$${(cents / 100).toFixed(0)}`;
}

const planColors: Record<string, string> = {
  essential: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  performance: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  elite: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

const statusColors: Record<string, string> = {
  active: 'bg-green-500/20 text-green-400 border-green-500/30',
  past_due: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  unpaid: 'bg-red-500/20 text-red-400 border-red-500/30',
  inactive: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  expired: 'bg-red-500/20 text-red-400 border-red-500/30',
  cancelled: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

export default function AdminMembershipsPage() {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/memberships')
      .then(r => r.json())
      .then(data => {
        if (data.memberships) setMemberships(data.memberships);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: memberships.length,
    active: memberships.filter(m => m.status === 'active').length,
    totalRevenue: memberships
      .filter(m => m.status === 'active')
      .reduce((sum, m) => sum + m.price_cents, 0),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Heading level={1} className="mb-2">Memberships</Heading>
          <Text muted>Manage member subscriptions and billing</Text>
        </div>
        <div className="flex gap-2">
          <Badge variant="secondary">{stats.total} total</Badge>
          <Badge variant="accent">{stats.active} active</Badge>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <Text variant="small" muted>Total Members</Text>
            <p className="text-3xl font-bold mt-1">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <Text variant="small" muted>Active Members</Text>
            <p className="text-3xl font-bold mt-1 text-green-400">{stats.active}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <Text variant="small" muted>Monthly Recurring Revenue</Text>
            <p className="text-3xl font-bold mt-1 text-primary">
              {formatCurrency(stats.totalRevenue)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Members Table */}
      <Card>
        <CardHeader>
          <Heading level={3}>All Members</Heading>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-16 animate-pulse bg-muted/30 rounded-lg" />
              ))}
            </div>
          ) : memberships.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <Text muted>No memberships yet</Text>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">User ID</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Plan</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Price</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Started</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Next Billing</th>
                  </tr>
                </thead>
                <tbody>
                  {memberships.map(m => (
                    <tr key={m.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-3 px-4">
                        <Text variant="body" className="font-mono text-xs">
                          {m.user_id
                            ? m.user_id.length > 16
                              ? `${m.user_id.slice(0, 16)}...`
                              : m.user_id
                            : m.email || 'Unlinked'}
                        </Text>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={planColors[m.plan] || 'bg-muted'}>
                          {m.plan}
                        </Badge>
                        <Text variant="small" muted className="block mt-1">
                          {m.billing_cycle}
                        </Text>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={statusColors[m.status] || 'bg-muted'}>
                          {m.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Text variant="body" className="font-medium">
                          {formatCurrency(m.price_cents)}
                        </Text>
                        <Text variant="small" muted>
                          {m.billing_cycle === 'monthly' ? '/mo' : '/yr'}
                        </Text>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground text-sm">
                        {formatDate(m.start_date)}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground text-sm">
                        {m.next_billing_date ? formatDate(m.next_billing_date) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
