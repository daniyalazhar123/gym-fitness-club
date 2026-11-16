'use client';

import { useEffect, useState } from 'react';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Booking {
  id: string;
  user_id?: string;
  guest_email: string;
  class_id: string;
  class_name: string;
  class_date: string;
  class_time: string;
  trainer: string;
  location: string;
  status: string;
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

const statusColors: Record<string, string> = {
  confirmed: 'bg-green-500/20 text-green-400 border-green-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/bookings')
      .then(r => r.json())
      .then(data => {
        if (data.bookings) setBookings(data.bookings);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Heading level={1} className="mb-2">Class Bookings</Heading>
          <Text muted>All class reservations and bookings</Text>
        </div>
        <Badge variant="secondary">{bookings.length} total</Badge>
      </div>

      <Card>
        <CardHeader>
          <Heading level={3}>All Bookings</Heading>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-16 animate-pulse bg-muted/30 rounded-lg" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <Text muted>No bookings yet</Text>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Class</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date & Time</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Trainer</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Location</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Booked By</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(booking => (
                    <tr key={booking.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-3 px-4">
                        <Text variant="body" className="font-medium">{booking.class_name}</Text>
                      </td>
                      <td className="py-3 px-4">
                        <Text variant="body">{formatDate(booking.class_date)}</Text>
                        <Text variant="small" muted>{booking.class_time}</Text>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {booking.trainer}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {booking.location}
                      </td>
                      <td className="py-3 px-4">
                        <a href={`mailto:${booking.guest_email}`} className="text-primary hover:underline text-sm">
                          {booking.guest_email}
                        </a>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={statusColors[booking.status] || 'bg-muted'}>
                          {booking.status}
                        </Badge>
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
