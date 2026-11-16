'use client';

import { useEffect, useState } from 'react';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Subscriber {
  id: string;
  email: string;
  source: string;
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

export default function AdminSubscribersPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/subscribers')
      .then(r => r.json())
      .then(data => {
        if (data.subscribers) setSubscribers(data.subscribers);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Heading level={1} className="mb-2">Newsletter Subscribers</Heading>
          <Text muted>All email subscribers who opted in for updates</Text>
        </div>
        <Badge variant="secondary">{subscribers.length} total</Badge>
      </div>

      <Card>
        <CardHeader>
          <Heading level={3}>Email List</Heading>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-12 animate-pulse bg-muted/30 rounded-lg" />
              ))}
            </div>
          ) : subscribers.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
              <Text muted>No subscribers yet</Text>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Email</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Source</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Subscribed</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map(sub => (
                    <tr key={sub.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-3 px-4">
                        <a href={`mailto:${sub.email}`} className="text-primary hover:underline">
                          {sub.email}
                        </a>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="secondary" size="sm">{sub.source}</Badge>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground text-sm">
                        {formatDate(sub.created_at)}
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
