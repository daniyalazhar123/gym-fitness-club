# Security Remediation — AURA FITNESS

Status legend: FIXED AND VERIFIED / FIXED IN CODE (runtime verify pending) / FOUNDER ACTION REQUIRED.

## Identity & access
| Finding | Status |
|---|---|
| Unauthenticated FastAPI `/chat` endpoint | FIXED AND VERIFIED — `Depends(verify_api_key)`; fails closed (503) when API_KEY unset |
| Runtime admin auto-promotion via ADMIN_EMAILS (anyone could sign up with an allowlisted email) | FIXED IN CODE — roles DB-only; explicit `scripts/bootstrap-admin.ts` with audit rows |
| Proxy auth guard checked wrong cookie name (`better-auth.session_token` while prefix is `aura_fitness`) | FIXED IN CODE — checks prefixed name first |
| Stripe success page leaked customer email/subscription to anyone with the session_id | FIXED IN CODE — ownership check via `client_reference_id` |

## Rate limiting & input integrity
| Finding | Status |
|---|---|
| All anonymous users shared one `'untrusted'` bucket (1 attacker = DoS for everyone) | FIXED AND VERIFIED (7 unit tests) — per-session identity, UA/lang hash fallback |
| Vapi route: missing `await` on checkRateLimit → every request 429 | FIXED AND VERIFIED (build passes; runtime path exercised) |
| Vapi route duplicate `getClientIp` trusting headers unconditionally | FIXED IN CODE — uses shared lib |
| Contact form validated `message` then discarded it | FIXED IN CODE — persisted |

## Payments
| Finding | Status |
|---|---|
| Python webhook returned 200 on processing failure → events lost permanently | FIXED IN CODE — 500 → Stripe retry; unit-tested signature helpers |
| Manual HMAC verification | FIXED IN CODE — official `stripe.Webhook.construct_event`; SDK path code-verified (not unit-tested); the retained manual verifier IS unit-tested in `backend/tests/test_signatures.py` |
| Webhook replay risk (no timestamp handling in manual path) | FIXED IN CODE — SDK enforces tolerance |
| Duplicate processing on Stripe retries | FIXED IN CODE — `stripe_webhook_events` idempotency table |
| New asyncpg pool per event | FIXED IN CODE — shared `database.get_pool()` |
| Sync `Subscription.retrieve` blocked the event loop | FIXED IN CODE — `asyncio.to_thread` |
| Membership row could diverge (client_reference_id unused) | FIXED IN CODE — success page + checkout both use it |

## Data lifecycle
| Finding | Status |
|---|---|
| "Deleted within 30 days" but nothing ever deleted | FIXED IN CODE — real transactional deletion; Stripe sub cancelled first; audited |
| Newsletter had no consent flow | FIXED IN CODE — double opt-in + one-click unsubscribe |
| Booking duplicates (same user/class/date) | FIXED IN CODE — in-transaction check + partial unique index |
| Client-supplied booking email vs session | FIXED IN CODE — session email enforced |

## AI/RAG
| Finding | Status |
|---|---|
| Fabricated confidence (0.8/0.3) | FIXED IN CODE — derived from retrieval similarities |
| No retrieval quality gate | FIXED IN CODE — MIN_SIMILARITY 0.55 |
| User text positioned as instructions (no system role) | FIXED IN CODE — system role message |
| Hardcoded prices/trainers/fake phone in prompt | FIXED IN CODE — prompt is context-only |
| Sync Cohere calls blocked the loop | FIXED IN CODE — AsyncClientV2 + to_thread for ingest |

## Secrets (FOUNDER ACTION REQUIRED)
- Verified NOT present in git history. Re-confirmed Nov 18 2026 with pickaxe
  scans (`git log --all -S`) across all commits for `sk_live`, `whsec_`,
  `rk_live_`, `postgresql://`, `postgres://`, `BEGIN PRIVATE KEY`,
  `sk-proj-`: the only matches are documentation prose and unittest
  constants (including a deliberate 5-character forged-secret test token);
  filename scans show no `.env`/`.pem`/key file was ever added to any
  commit — only the `.env.example` templates.
- Treat all `.env` values as burned anyway (they existed on disk):
  - Rotate Neon DB password (Neon dashboard → Roles → Reset password; update `DATABASE_URL` in root .env AND backend/.env).
  - Rotate `BETTER_AUTH_SECRET` (regenerate 32+ random chars; invalidates sessions).
  - Rotate Stripe secret key + webhook secret (Stripe dashboard → API keys / Webhook signing secret).
  - Rotate RESEND_API_KEY + verify sending domain.
  - Rotate VAPI_API_KEY + OMNIDIM_WEBHOOK_SECRET.
- Set `TRUST_PROXY=true` in production (Vercel/Cloud Run) — required for real per-IP rate limiting.
- Never commit real `.env` files; `.env.example` files document the contract.

## Data retention policy

- `deletion_requests`: the plaintext email is scrubbed to `NULL` the moment a
  deletion completes (`completeAccountDeletion` and `deleteAccountData`).
  Historical rows that completed before this change are scrubbed on the next
  application boot by `ensureSchema` (and by `scripts/setup-db.ts`).
- `leads`: deleted on account deletion using a case-insensitive email match
  (`lower(email) = lower($1)`, indexed by `leads_email_lower_idx`). Leads may
  contain sensitive `metadata` (date of birth, emergency contacts, injuries).
  No time-based purge exists yet — set a retention window (e.g., delete leads
  older than 12 months via a scheduled job) before production launch.
- `audit_log`: retained indefinitely by design. Rows record opaque actor ids
  and event names only; the actor id survives deletion intentionally so
  security events remain attributable.
- `newsletter_subscribers.confirm_token`: single-use 256-bit random token
  stored in plaintext. Acceptable for a single-use token; hashing at rest is
  a further hardening option. Confirm/unsubscribe links carry the token in a
  GET query string, so server access logs may contain one-time links.
