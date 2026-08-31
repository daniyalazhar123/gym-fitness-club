'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/typography/link';
import { Reveal } from '@/components/ui/animated';
import { signIn } from '@/lib/auth-client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const { error: signInError } = await signIn.email({
        email,
        password,
        callbackURL: '/dashboard',
      });

      if (signInError) {
        setError(signInError.message || 'Invalid email or password');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="login-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="login-hero" level={1} className="mb-4">
              Welcome Back
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              Sign in to manage your membership, book classes, and track your progress.
            </Text>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="login-form-heading">
        <Reveal variant="up">
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <Heading id="login-form-heading" level={3} align="center">
                Sign In
              </Heading>
            </CardHeader>
            <CardContent>
              {error && (
                <div className="mb-4 p-3 rounded-[var(--radius-badge)] bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center">
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="email" className="field-label">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="field-input"
                    autoComplete="email"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="password" className="field-label">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="field-input"
                    autoComplete="current-password"
                  />
                </div>
                <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <svg className="mr-2 h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Signing in...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </form>

              <div className="mt-4 text-center text-sm">
                <Link href="/forgot-password" variant="primary" underline="hover">
                  Forgot your password?
                </Link>
              </div>

              <div className="mt-4 text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{' '}
                <Link href="/signup" variant="primary" underline="hover">
                  Create one
                </Link>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </Section>
    </div>
  );
}
