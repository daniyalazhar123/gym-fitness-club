'use client';

import { useState } from 'react';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/typography/link';
import { Reveal } from '@/components/ui/animated';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      await fetch('/api/auth/request-password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          redirectTo: '/reset-password',
        }),
      });

      // Always show success to prevent email enumeration
      setSubmitted(true);
      setError('');
    } catch {
      // Still show success — don't reveal whether email exists
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="forgot-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="forgot-hero" level={1} className="mb-4">
              Reset Password
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              Enter your email and we&apos;ll send you a link to reset your password.
            </Text>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="forgot-form-heading">
        <Reveal variant="up">
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <Heading id="forgot-form-heading" level={3} align="center">
                {submitted ? 'Check Your Email' : 'Forgot Password'}
              </Heading>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="space-y-4 text-center">
                  <div className="p-4 rounded-[var(--radius-badge)] bg-accent/10 border border-accent/20 text-accent text-sm">
                    If an account exists with that email, you&apos;ll receive a password reset link shortly.
                  </div>
                  <Text variant="small" muted>
                    The link expires in 1 hour. Check your spam folder if you don&apos;t see it.
                  </Text>
                  <div className="pt-4">
                    <Link href="/login" variant="primary" underline="hover">
                      Return to Sign In
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  {error && (
                    <div className="mb-4 p-3 rounded-[var(--radius-badge)] bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center">
                      {error}
                    </div>
                  )}
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                      <label htmlFor="email" className="field-label">
                        Email Address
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
                        autoFocus
                      />
                    </div>
                    <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
                      {isSubmitting ? 'Sending...' : 'Send Reset Link'}
                    </Button>
                  </form>

                  <div className="mt-6 text-center text-sm text-muted-foreground">
                    Remember your password?{' '}
                    <Link href="/login" variant="primary" underline="hover">
                      Sign in
                    </Link>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </Reveal>
      </Section>
    </div>
  );
}
