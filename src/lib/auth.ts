import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { Pool } from 'pg';
import { maskPii } from '@/lib/pii';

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
  if (!hasResend) {
    console.warn(
      '[AUTH] RESEND_API_KEY is missing — keeping requireEmailVerification: true. Verification and password-reset emails will not be delivered until RESEND_API_KEY is configured.',
    );
  }

  const baseConfig: BetterAuthOptions = {
    database: getPool(),
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          defaultValue: 'member',
          input: false,
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      autoSignIn: false,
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
      sendResetPassword: async ({ user, url }: { user: { email: string }; url: string }) => {
        if (!process.env.RESEND_API_KEY) {
          console.warn(
            `[AUTH] Password reset email skipped for ${maskPii(user.email)} — RESEND_API_KEY not configured`,
          );
          return;
        }
        const { Resend } = await import('resend');
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.EMAIL_FROM || 'noreply@aura-fitness.com',
          to: user.email,
          subject: 'Reset your AURA FITNESS password',
          text: `You requested a password reset. Click the link to reset: ${url}\n\nThis link expires in 1 hour. If you didn't request this, ignore this email.`,
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      expiresIn: 3600,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }: { user: { email: string }; url: string }) => {
        if (!process.env.RESEND_API_KEY) {
          console.warn(
            `[AUTH] Verification email skipped for ${maskPii(user.email)} — RESEND_API_KEY not configured`,
          );
          return;
        }
        const { Resend } = await import('resend');
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.EMAIL_FROM || 'noreply@aura-fitness.com',
          to: user.email,
          subject: 'Verify your AURA FITNESS account',
          text: `Welcome to AURA FITNESS! Click the link to verify your email: ${url}\n\nThis link expires in 1 hour.`,
        });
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
      // SECURITY: trust localhost only in development — never in production
      ...(process.env.NODE_ENV !== 'production'
        ? ['http://localhost:*', 'https://localhost:*']
        : []),
      ...(process.env.NEXT_PUBLIC_SITE_URL ? [process.env.NEXT_PUBLIC_SITE_URL] : []),
    ],
  };

  return baseConfig;
}

function getAuth() {
  if (!_auth) {
    _auth = betterAuth(buildAuthConfig());
  }
  return _auth;
}

// Lazy auth export — only initializes when first accessed at runtime.
// We expose a function that returns the better-auth instance, and copy
// all instance properties onto the function so callers can use either:
//   const a = auth();              // call style
//   const session = await auth.api.getSession(...)  // property style
// Using a real function (instead of a Proxy) prevents "auth is not a function"
// errors from Next.js's module loader when the Proxy's apply trap fires before
// env vars (DATABASE_URL, BETTER_AUTH_SECRET) are available at build time.
function authFn(..._args: unknown[]): ReturnType<typeof betterAuth> {
  return getAuth();
}

// Re-export everything from the better-auth instance for ergonomic use:
//   auth.api.getSession(...)
//   auth.handler.GET(req)
const authProxy: any = authFn;
authProxy.api = new Proxy({} as any, {
  get(_t, prop) {
    return (getAuth() as any).api[prop as string];
  },
});
// FIX: handler must be a CALLABLE function, not a plain object.
// toNextJsHandler() calls auth.handler(request) internally.
const handlerFn = (...args: any[]) => {
  return (getAuth() as any).handler(...args);
};
authProxy.handler = new Proxy(handlerFn, {
  get(_t, prop) {
    return (getAuth() as any).handler[prop as string];
  },
  apply(_t, _thisArg, args) {
    return (getAuth() as any).handler(...args);
  },
});
// Surface any other top-level properties better-auth exposes (e.g. $Infer, options).
authProxy.__resolve = getAuth;
authProxy.__raw = getAuth;

export const auth = authProxy as unknown as ReturnType<typeof betterAuth> & (() => ReturnType<typeof betterAuth>);

// Export password validation for use in client-side forms
export { isWeakPassword };

// Types inferred from better-auth at runtime
export interface Session {
  user: { id: string; name: string; email: string; emailVerified: boolean; image?: string; createdAt: string; updatedAt: string };
  session: { id: string; userId: string; expiresAt: string; token: string; ipAddress?: string; userAgent?: string };
}
export type User = Session['user'];
