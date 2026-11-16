# AURA FITNESS — Agent Operating Instructions

## Mission
Build and maintain a production gym platform with strict security, real Better Auth sessions, a FastAPI RAG backend on Neon/Postgres + pgvector, Cohere embeddings, an OpenAI Agents SDK RAG agent using Groq, and a Twilio + open-source STT/TTS phone receptionist.

## Non-negotiable security invariants
- Never print, commit, or expose secret values. Use environment variable names only.
- Never log PII (name, email, phone, DOB, address, card data, tokens, passwords, transcripts).
- Never accept client-supplied redirect URLs, tenant IDs, user IDs, roles, or prices for privileged operations.
- Never activate a membership except from a verified Stripe webhook.
- Never trust `x-forwarded-for` unless `TRUST_PROXY=true` and the request came through the trusted proxy.
- Admin routes require a server-side admin role check on every request. Client-side checks are advisory only.
- Members may only read/write their own membership, bookings, and profile. Enforce with server-side ownership checks and database RLS.
- All mutating routes and AI endpoints require rate limiting backed by Postgres (no in-memory production limiter).
- All webhooks verify signatures using constant-time comparison and replay tolerance.
- AI and voice agents may only answer gym information. They must refuse account, admin, payment, and other-user data requests.
- No mock payment, email, or voice paths in production. If credentials are missing, fail clearly.

## Services
- Frontend: Next.js 16, React 19, Tailwind 4, Better Auth 1.7.x, deployed on Vercel.
- Backend: FastAPI, asyncpg, pgvector, deployed on Google Cloud Run.
- Database: Neon Postgres with pgvector.
- Payments: Stripe Checkout + Stripe webhooks only.
- Email: Resend.
- Voice: Twilio Programmable Voice + FastAPI media/recording callbacks + local faster-whisper STT + local Piper TTS. Vapi and OmniDimension must not be used.

## Required environment variable names
Frontend: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_SITE_URL`, `BACKEND_API_URL`, `BACKEND_API_KEY`, `NEXT_PUBLIC_VOICE_PHONE_NUMBER`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID_ESSENTIAL`, `STRIPE_PRICE_ID_PERFORMANCE`, `STRIPE_PRICE_ID_ELITE`, `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAILS`, `TRUST_PROXY`.

Backend: `DATABASE_URL`, `COHERE_API_KEY`, `GROQ_API_KEY`, `GROQ_MODEL`, `API_KEY`, `FRONTEND_URL`, `CORS_EXTRA_ORIGINS`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`, `BACKEND_PUBLIC_URL`, `WHISPER_MODEL`, `PIPER_VOICE`, `PIPER_MODEL_PATH`.

## Commands
- `npm run typecheck`
- `npm run lint`
- `npm run build`
- Backend: `python -m pytest` from `backend/`

## Deployment assumption
No localhost assumptions in production configuration. Frontend origins, backend public URL, CORS, Stripe redirects, Vercel and Cloud Run URLs must all be environment-driven.

## Change discipline
- Read the relevant Next.js 16 guides in `node_modules/next/dist/docs/` before changing Next.js conventions.
- Keep changes scoped and run typecheck, lint, and backend tests after each phase.
- Do not weaken CSP, auth, RLS, webhook, or rate-limit controls to make a test pass.
