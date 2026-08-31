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
import { signUp } from '@/lib/auth-client';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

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

    // Client-side weak password check (mirrors server-side blocklist)
    const weakPasswords = ['password', 'password1', 'password12', 'password123', '12345678', '123456789', 'qwerty', 'qwerty123', 'abc123', 'letmein', 'welcome', 'admin', 'changeme', 'passw0rd', 'iloveyou', 'trustno1', 'sunshine', 'princess', 'shadow', 'master', 'monkey', 'dragon', 'login', 'hello', 'football', 'Password1', 'Password12', 'Password123', 'password!', 'password1!'];
    if (weakPasswords.includes(password.toLowerCase())) {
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
      const { error: signUpError } = await signUp.email({
        name,
        email,
        password,
        callbackURL: '/dashboard',
      });

      if (signUpError) {
        setError(signUpError.message || 'Failed to create account');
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
      <Section variant="gradient" padding="xl" aria-labelledby="signup-hero">
        <Reveal variant="up">
          <div className="max-w-3xl mx-auto text-center">
            <Heading id="signup-hero" level={1} className="mb-4">
              Join AURA FITNESS
            </Heading>
            <Text variant="lead" muted className="mb-10 max-w-2xl mx-auto">
              Create your account and start your fitness journey today.
            </Text>
          </div>
        </Reveal>
      </Section>

      <Section variant="default" padding="lg" aria-labelledby="signup-form-heading">
        <Reveal variant="up">
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <Heading id="signup-form-heading" level={3} align="center">
                Create Account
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
                  <label htmlFor="name" className="field-label">
                    Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Smith"
                    required
                    className="field-input"
                    autoComplete="name"
                  />
                </div>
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
                    placeholder="At least 12 characters"
                    required
                    minLength={12}
                    maxLength={128}
                    className="field-input"
                    autoComplete="new-password"
                  />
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
                  {isSubmitting ? (
                    <>
                      <svg className="mr-2 h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Creating account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link href="/login" variant="primary" underline="hover">
                  Sign in
                </Link>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </Section>
    </div>
  );
}
