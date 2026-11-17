# Deployment Plan — AURA FITNESS

## Prerequisites
- All `.env` values rotated (see SECURITY_REMEDIATION.md) — never reuse
  anything that existed before this repair.
- `TRUST_PROXY=true` set at the edge platform.
- Neon schema initialized once: `npx tsx scripts/setup-db.ts`.

## Next.js (Vercel)
1. Import repo, framework auto-detect (Next.js 16, Turbopack build).
2. Set env vars from `.env.example` contract — real values, `TRUST_PROXY=true`,
   `NEXT_PUBLIC_SITE_URL=https://<your-domain>`.
3. Build command: `npm run build` (no secrets required at build time — all
   server code initializes lazily; verified by CI).
4. Custom domains: ensure the platform sets `x-real-ip` (Vercel does) so
   rate limiting gets real client IPs.

## FastAPI (Google Cloud Run)
1. Build from `backend/` (Dockerfile NOT included — add one before first
   deploy; base `python:3.12-slim`, install requirements, run uvicorn).
2. Set backend env vars; `FRONTEND_URL=https://<your-domain>`.
3. Set `STRIPE_WEBHOOK_SECRET` + `STRIPE_SECRET_KEY` (webhook needs both).
4. Cloud Run appends the real client IP to `x-forwarded-for`; the Next.js
   rate limiter reads the LAST entry when TRUST_PROXY=true.

## Stripe webhooks
1. Add endpoint `https://<cloud-run-url>/webhooks/stripe` in Stripe.
2. Enable events: `checkout.session.completed`,
   `customer.subscription.updated`, `customer.subscription.deleted`,
   `invoice.payment_failed`.
3. Copy the signing secret to backend `STRIPE_WEBHOOK_SECRET`.
4. Fail-closed semantics: processing errors return 500 → Stripe retries;
   the `stripe_webhook_events` table makes retries idempotent.

## Post-deploy checklist
- [ ] Sign up an account; run `npx tsx scripts/bootstrap-admin.ts` for admin.
- [ ] Submit contact form → verify `leads.message` persisted.
- [ ] Complete the join funnel → verify `leads.metadata` captured and
      Stripe checkout redirects back to /join/success with ownership badge.
- [ ] Book a class → verify availability endpoint counts increase.
- [ ] Newsletter → confirmation email arrives; confirm link flips status.
- [ ] Ask the chatbot a question (needs BACKEND_API_KEY set on both sides).
- [ ] Delete account → Stripe subscription cancelled + rows erased + audit
      events written.
- [ ] CI green on first push (typecheck, lint, tests, build, Python).
