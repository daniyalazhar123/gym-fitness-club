import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { Pool } from 'pg';

// ─── Weak password blocklist (server-side) ───
const WEAK_PASSWORDS = new Set([
  'password', 'password1', 'password12', 'password123', 'password1234',
  '12345678', '123456789', '1234567890',
  'qwerty', 'qwerty123', 'qwertyuiop',
  'abc123', 'abcd1234',
  'letmein', 'welcome', 'admin', 'administrator',
  'passw0rd', 'p@ssword', 'p@ssw0rd',
  'changeme', 'temp', 'test',
  'sunshine', 'princess', 'football',
  'shadow', 'master', 'monkey',
  'dragon', 'login', 'hello',
  'iloveyou', 'trustno1', 'summer', 'winter',
  'password!', 'password!!', 'password1!',
  'Password1', 'Password12', 'Password123',
]);

function isWeakPassword(password: string): string | null {
  const lower = password.toLowerCase();
  if (WEAK_PASSWORDS.has(lower)) {
    return 'This password is too common. Please choose a stronger one.';
  }
  if (/^(.)\1+$/.test(password)) {
    return 'Password cannot be a single repeated character.';
  }
  if (/^[a-zA-Z]+$/.test(password)) {
    return 'Password must include at least one number or special character.';
  }
  if (/^[0-9]+$/.test(password)) {
    return 'Password must include at least one letter.';
  }
  return null;
}

// Lazy initialization — avoids crashing during build when env vars aren't available
let _pool: Pool | null = null;
let _auth: ReturnType<typeof betterAuth> | null = null;

function getPool(): Pool {
  if (!_pool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL environment variable is required');
    _pool = new Pool({
      connectionString: url,
      max: 20,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : false,
    });
  }
  return _pool;
}

function buildAuthConfig(): BetterAuthOptions {
  const hasResend = !!process.env.RESEND_API_KEY;

  const baseConfig: BetterAuthOptions = {
    database: getPool(),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: hasResend,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      autoSignIn: true,
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: 3600,
      password: {
        hash: async (password: string) => {
          const weak = isWeakPassword(password);
          if (weak) {
            throw new Error(weak);
          }
          const { hashPassword } = await import('better-auth/crypto');
          return hashPassword(password);
        },
        verify: async ({ hash, password }: { hash: string; password: string }) => {
          const { verifyPassword } = await import('better-auth/crypto');
          return verifyPassword({ hash, password });
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    advanced: {
      cookiePrefix: 'aura_fitness',
      defaultCookieAttributes: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      },
    },
    trustedOrigins: [
      'http://localhost:*',
      'https://localhost:*',
      ...(process.env.NEXT_PUBLIC_SITE_URL ? [process.env.NEXT_PUBLIC_SITE_URL] : []),
    ],
  };

  // Conditionally add email verification and reset password when Resend is configured
  if (hasResend) {
    baseConfig.emailVerification = {
      sendOnSignUp: true,
      expiresIn: 3600,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }: { user: { email: string }; url: string }) => {
        const { Resend } = await import('resend');
        const resend = new Resend(process.env.RESEND_API_KEY!);
        await resend.emails.send({
          from: process.env.EMAIL_FROM || 'noreply@aura-fitness.com',
          to: user.email,
          subject: 'Verify your AURA FITNESS account',
          text: `Welcome to AURA FITNESS! Click the link to verify your email: ${url}\n\nThis link expires in 1 hour.`,
        });
      },
    };
    baseConfig.emailAndPassword!.sendResetPassword = async ({ user, url }: { user: { email: string }; url: string }) => {
      const { Resend } = await import('resend');
      const resend = new Resend(process.env.RESEND_API_KEY!);
      await resend.emails.send({
        from: process.env.EMAIL_FROM || 'noreply@aura-fitness.com',
        to: user.email,
        subject: 'Reset your AURA FITNESS password',
        text: `You requested a password reset. Click the link to reset: ${url}\n\nThis link expires in 1 hour. If you didn't request this, ignore this email.`,
      });
    };
  }

  return baseConfig;
}

function getAuth() {
  if (!_auth) {
    _auth = betterAuth(buildAuthConfig());
  }
  return _auth;
}

// Lazy auth export — only initializes when first accessed at runtime
export const auth: any = new Proxy({} as any, {
  get(_, prop) {
    return (getAuth() as any)[prop as string];
  },
});

// Export password validation for use in client-side forms
export { isWeakPassword };

// Types inferred from better-auth at runtime
export interface Session {
  user: { id: string; name: string; email: string; emailVerified: boolean; image?: string; createdAt: string; updatedAt: string };
  session: { id: string; userId: string; expiresAt: string; token: string; ipAddress?: string; userAgent?: string };
}
export type User = Session['user'];
