'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Section } from '@/components/ui/section';
import { Heading } from '@/components/ui/typography/heading';
import { Text } from '@/components/ui/typography/text';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/typography/link';
import { Reveal } from '@/components/ui/animated';

// Weak password blocklist (mirrors server-side check)
const WEAK_PASSWORDS = ['password', 'password1', 'password12', 'password123', '12345678', '123456789', 'qwerty', 'qwerty123', 'abc123', 'letmein', 'welcome', 'admin', 'changeme', 'passw0rd', 'iloveyou', 'trustno1', 'sunshine', 'princess', 'shadow', 'master', 'monkey', 'dragon', 'login', 'hello', 'football', 'Password1', 'Password12', 'Password123', 'password!', 'password1!'];

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!token) {
    return (
      <div className="min-h-screen">
        <Section variant="gradient" padding="xl">
          <Reveal variant="up">
            <div className="max-w-3xl mx-auto text-center">
              <Heading level={1} className="mb-4">
                Invalid Reset Link
              </Heading>
              <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
                This password reset link is invalid or missing a token.
              </Text>
              <Link href="/forgot-password" variant="primary" underline="hover">
                Request a new reset link
              </Link>
            </div>
          </Reveal>
        </Section>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setIsSubmitting(false);
      return;
    }

    if (password.length < 12) {
      setError('Password must be at least 12 characters');
      setIsSubmitting(false);
      return;
    }

    if (password.length > 128) {
      setError('Password must be 128 characters or fewer');
      setIsSubmitting(false);
      return;
    }

    if (WEAK_PASSWORDS.includes(password.toLowerCase())) {
      setError('This password is too common. Please choose a stronger one.');
      setIsSubmitting(false);
      return;
    }

    if (/^(.)\1+$/.test(password)) {
      setError('Password cannot be a single repeated character.');
      setIsSubmitting(false);
      return;
    }

    if (/^[a-zA-Z]+$/.test(password)) {
      setError('Password must include at least one number or special character.');
      setIsSubmitting(false);
      return;
    }

    if (/^[0-9]+$/.test(password)) {
      setError('Password must include at least one letter.');
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          newPassword: password,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error || 'Failed to reset password. The link may have expired.');
      } else {
        setSuccess(true);
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Section variant="gradient" padding="xl" aria-labelledby="reset-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="reset-hero" level={1} className="mb-4">
              Set New Password
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              Choose a strong password for your account.
            </Text>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="reset-form-heading">
        <Reveal variant="up">
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <Heading id="reset-form-heading" level={3} align="center">
                {success ? 'Password Reset' : 'New Password'}
              </Heading>
            </CardHeader>
            <CardContent>
              {success ? (
                <div className="space-y-4 text-center">
                  <div className="p-4 rounded-[var(--radius-badge)] bg-accent/10 border border-accent/20 text-accent text-sm">
                    Your password has been reset successfully.
                  </div>
                  <div className="pt-4">
                    <Link href="/login" variant="primary" underline="hover">
                      Sign in with your new password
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
                      <label htmlFor="password" className="field-label">
                        New Password
                      </label>
                      <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 12 characters"
                        required
                        minLength={12}
                        maxLength={128}
                        className="field-input"
                        autoComplete="new-password"
                        autoFocus
                      />
                      <Text variant="small" muted>
                        Minimum 12 characters. Avoid common passwords.
                      </Text>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="confirmPassword" className="field-label">
                        Confirm Password
                      </label>
                      <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat your password"
                        required
                        minLength={12}
                        maxLength={128}
                        className="field-input"
                        autoComplete="new-password"
                      />
                    </div>
                    <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
                      {isSubmitting ? 'Resetting...' : 'Reset Password'}
                    </Button>
                  </form>
                </>
              )}
            </CardContent>
          </Card>
        </Reveal>
      </Section>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
