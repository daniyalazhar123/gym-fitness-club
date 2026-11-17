# Repair Plan — AURA FITNESS

Branch: `repair/baseline-20261117` (baseline commit `5d89cda` preserves ALL
pre-repair uncommitted work; nothing was deleted per Founder ruling
"nothing delete only found bugs" — every fix is in-place).

## Batches

| Batch | Scope | Commit |
|---|---|---|
| 1 | Button API restoration, hero honesty, Vapi route, lint autofix | `99ac689` |
| 2 | FastAPI API-key enforcement, rate-limit identity, Stripe success privacy, DB-only admin roles, CSP single-source | `a3995d7` |
| 3 | Contact message persistence, join funnel fixes, booking consistency | `f989af0` |
| 4 | Stripe webhook hardening (Python, in place) | `6a12441` |
| 5 | Schema reconciliation, real account deletion, newsletter double opt-in, env contract | `8e3d669` |
| 6 | RAG hardening, live availability, focus trap, content honesty, CI, tests | `244dd43` |

## Verification gates

Every batch: `npm run typecheck` (exit 0), `npm run lint` (exit 0),
`npm run build` (exit 0). Python: `py_compile` (exit 0) + unittest suite.

## Explicitly NOT done (requires Founder approval)

- Credential rotation (Neon password, BETTER_AUTH_SECRET, Stripe keys,
  RESEND key) — secrets were verified NOT in git history but are treated as
  burned; rotate from the respective dashboards. See SECURITY_REMEDIATION.md.
- Manual migration execution against Neon — schema changes are code-only
  (runtime `ensureSchema` / `init_db` / `scripts/setup-db.ts`).
- Production deployments, external email sends in production, live Stripe
  test runs.
