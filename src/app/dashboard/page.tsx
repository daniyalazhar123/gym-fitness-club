'use client';

import { useRouter } from 'next/navigation';
import { useSession, signOut } from '@/lib/auth-client';
import { useEffect } from 'react';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/ui/animated';

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push('/login');
    }
  }, [isPending, session, router]);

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
                          await fetch('/api/account/delete', { method: 'POST' });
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
              </CardContent>
            </Card>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}
