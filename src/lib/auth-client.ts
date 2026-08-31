'use client';

import { createAuthClient } from 'better-auth/react';

// SECURITY: Use empty string for baseURL = same-origin requests.
// This avoids CSP violations when the dev server runs on a non-standard port.
// In production, the app is always served from the same origin.
export const authClient = createAuthClient({
  baseURL: '',
});

export const { signIn, signUp, signOut, useSession } = authClient;
