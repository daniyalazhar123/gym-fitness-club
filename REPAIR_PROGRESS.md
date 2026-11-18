# Repair Progress — AURA FITNESS

Working tree at start: 62 dirty/untracked entries, typecheck exit 2,
lint exit 1, build exit 1 (27 TS errors). All pre-repair work preserved in
baseline commit `5d89cda` on branch `repair/baseline-20261117`.

## Batch 1 — `99ac689`
- `src/components/ui/button.tsx`: restored shadcn-style API (variants
  default/primary/outline/secondary/ghost/destructive/link, sizes
  sm/default/lg/xl/icon*, `asChild` via `@radix-ui/react-slot`, `fullWidth`).
  Root cause of the 27-error build failure.
- `hero.tsx`: fixed framer props (`easing`→`ease`, `rotation`→`rotate`),
  deterministic meteor positioning (no `Math.random()` hydration mismatch),
  removed `@ts-ignore`, unused imports/state; slides + stats now come from
  `heroConfig` with honest values (24 classes, 7 zones, 4 coaches,
  5 AM–11 PM); marquee copy corrected ("Open 24/7" removed).
- `src/app/api/vapi/session/route.ts`: fixed missing `await checkRateLimit`
  (always-429 bug), shared `getClientIp`, removed unused var, honest docs.
- `voice-agent.tsx` comment now describes reality (public key, no gate call).
- eslint `--fix` applied (consistent-type-definitions, array-type, etc.).
- Gates: typecheck 0, lint 0, build 0.

## Batch 2 — `a3995d7`
- FastAPI `/api/v1/agent/chat` now requires the shared API key
  (`Depends(verify_api_key)` from `backend/security.py`, constant-time).
  Ingest switched to the same shared dependency (single implementation).
- `src/lib/request-ip.ts`: TRUST_PROXY-aware identity. Untrusted mode never
  collapses to one global bucket — session-cookie identity, else
  UA+language anon hash. Vercel `x-real-ip` trusted in prod; Cloud Run uses
  LAST `x-forwarded-for` entry.
- `src/app/join/success/page.tsx`: checkout data shown only when
  `client_reference_id` matches the authenticated viewer; generic page
  otherwise; lazy Stripe init (module-load crash removed).
- `src/lib/admin.ts`: runtime auto-promotion via ADMIN_EMAILS REMOVED.
  Roles are DB-only. New `scripts/bootstrap-admin.ts` promotes explicitly
  with audit events.
- `src/proxy.ts`: CSP/security headers now single-sourced in next.config.ts
  (duplicates stripped); auth guard checks the `aura_fitness.session_token`
  cookie prefix.
- Env: `BACKEND_API_KEY` synced from backend `API_KEY` (value never
  printed); `TRUST_PROXY=false` explicit for local dev.
- Gates: typecheck 0, lint 0, build 0.

## Batch 3 — `f989af0`
- Contact `message` is now PERSISTED (`leads.message` column via runtime
  `ADD COLUMN IF NOT EXISTS`; insertLead/getLeads updated).
- Join funnel personal data (dob, emergency contacts, experience, goals,
  injuries, preferred times) now captured as `leads.metadata` JSONB on the
  "Your Information" step — no longer silently discarded.
- Checkout errors are displayed inline (alert role) and form state is
  preserved; 401 shows a sign-in link; state no longer wiped on failure.
- Annual billing toggle disabled with "Coming soon" (no annual Stripe price
  configured; API contract and UI now agree).
- Bookings: `guest_email` forced to the authenticated session email
  (mismatch → 400); duplicate confirmed booking per user/class/date blocked
  in-transaction + partial unique index `bookings_user_class_date_uniq`.
- Gates: typecheck 0, lint 0 (0 warnings), build 0.

## Batch 4 — `6a12441` (Python, in place — nothing deleted)
- Stripe webhook verification via official SDK
  (`stripe.Webhook.construct_event`) — SDK path verified by code review;
  the retained manual verifier is covered by unit tests
  (`backend/tests/test_signatures.py`: valid accepted, invalid + wrong
  secret + replay rejected).
- Processing failures now return 500 → Stripe retries (previously returned
  200 and events were lost forever).
- Event-id idempotency via new `stripe_webhook_events` table.
- Shared `database.get_pool()` instead of a new asyncpg pool per event.
- Sync `stripe.Subscription.retrieve` moved off the event loop
  (`asyncio.to_thread`).
- Manual verifier retained in security.py as documented fallback.

## Batch 5 — `8e3d669`
- Schema reconciliation: `scripts/setup-db.ts` now mirrors every table/index
  from `src/lib/db.ts` ensureSchema + backend `database.py`
  (rate_limits, booking_events, stripe_webhook_events, memberships; leads
  message/metadata; newsletter opt-in columns; bookings unique index).
  Index name aligned: `memberships_stripe_sub_id_idx`.
  (This claim later proved incomplete — the bookings table was lost in this
  batch and restored in the post-audit remediation below.)
- Account deletion is REAL: active Stripe subscription cancelled first
  (409 with guidance if cancellation fails), then transactional erasure of
  bookings, booking_events, memberships, newsletter, leads, better-auth
  session/account/user rows; request + completion audited. Dashboard client
  now checks the API response before signing out.
- Newsletter double opt-in: `pending` → confirmation email (Resend REST,
  optional in dev) → `/api/newsletter/confirm?token=` flips to `confirmed`;
  one-click `/api/newsletter/unsubscribe?token=`; UI shows honest
  "check your inbox" copy.
- Env contract: `.env.example` + `backend/.env.example` rewritten
  (`LLM_MODEL` fix — GROQ_MODEL was never read; VAPI/OMNIDIM/ADMIN_EMAILS
  documented; API_KEY generation instructions).
- Gates: typecheck 0, lint 0, build 0.

## Batch 6 — `244dd43`
- RAG: instructions moved to a real `system` role message; hardcoded prices/
  trainer names/fake phone removed from the prompt; similarity gate
  (MIN_SIMILARITY = 0.55) treats weak matches as noise; confidence derived
  from actual retrieval similarities (min of used docs); async Cohere
  embedding (`AsyncClientV2`) in the chat path; ingest embeds in a worker
  thread.
- Classes page: LIVE availability from new `GET /api/bookings/availability`
  (aggregate counts only); static fake `booked` numbers ignored; fake
  "Waitlist" button replaced by honest "Full" (server still enforces).
- Booking modal: Tab focus trap (WCAG 2.4.3/2.1.2) + Escape retained.
- Contact data: standard placeholders (555 number, example.com) + explicit
  replace-before-launch comment; "24/7" contradictions fixed to extended
  hours; "200+ partner locations" claim removed.
- `image.tsx`: forced `unoptimized` for external images removed — Unsplash
  already allowlisted in next.config; optimization now actually happens.
- CI: `.github/workflows/ci.yml` — typecheck, lint, unit tests, build
  (no secrets required), Python compile + unittest.
- Tests: `tests/request-ip.test.ts` (7 passing, node:test + strip-types),
  `backend/tests/test_signatures.py` (5 passing).

## Final state
- typecheck exit 0, lint exit 0 (0 warnings), build exit 0
- Python py_compile exit 0, unittest 12/12, FastAPI app imports with routes
- 7/7 node:test passing

## Post-audit remediation (independent verification, Nov 18 2026)

An independent read-only audit of the nine repair commits verified the
security claims and found one repair-introduced regression plus several
gaps. All findings were fixed in place (no deletions):

- [HIGH] `scripts/setup-db.ts` had lost the `bookings` table and its four
  indexes in Batch 5 — restored verbatim from `src/lib/db.ts` so the
  documented first-run sequence provisions a complete schema again.
- [MED] `deletion_requests.email` is now nullable and scrubbed to NULL when
  a deletion completes; `ensureSchema` relaxes the old NOT NULL constraint
  and scrubs already-completed rows on next boot.
- [MED] Account deletion now matches `leads`/`newsletter_subscribers` emails
  case-insensitively; the contact form lowercases emails at insert (matching
  the membership/newsletter routes).
- [MED] `ensureSchema` failures are no longer fire-and-forget swallowed:
  schema init is memoized and every query (incl. `db.transaction`) waits on
  it, closing the cold-start race where requests ran before DDL completed.
- [MED] Startup validation added for `LLM_MODEL` (`backend/llm_check.py`):
  a model absent from the provider catalog aborts the boot with a clear
  message; transient catalog/network problems warn only (fail-soft).
- [MED] `backend/ingest_gym_data.py` seed no longer carries the retired fake
  contact data or "annual auto-renews" claims; it now mirrors the site's
  placeholder contact set and the annual-billing "coming soon" state.
  NOTE: re-run `backend/ingest_gym_data.py` (or `/ingest`) to refresh the
  live vector store — this touches the production documents table and is
  left to the operator.
- [LOW] New indexes: `leads_email_lower_idx`, `audit_log_created_at_idx`
  (both schema sources).
- [LOW] Committed verification artifacts (`build-*.txt`, `tc-*.txt`,
  `lint-*.txt`, `eslint-fix.txt`) untracked; `.gitignore` now covers the
  glob patterns. Files remain on disk.
- [MED] Test suite extended: `backend/tests/test_api_key_auth.py` (4 tests,
  API-key fail-closed/403 behavior) and `backend/tests/test_model_validation.py`
  (3 tests) — 12/12 backend tests passing.
